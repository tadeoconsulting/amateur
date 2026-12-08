"use client";

import { tituloPaginaDelegado } from "@/_components/type-styles";
import { ChampionBanner } from "@/_components/champion-banner";
import { MATCH_TONE, matchTone } from "@/_lib/match-tone";
import { TournamentLogo } from "@/_components/tournament-logo";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { getTournament, getMatches, getStandings, getScorers } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { useTournamentRealtime } from "@/_lib/use-tournament-realtime";
import { useMyClub } from "@/_lib/use-my-club";
import { formatLabel } from "@/_lib/tournament-labels";
import { formatWhen } from "@/_lib/match-format";
import { ShareViewButton } from "@/_components/share-view-button";
import { clubView } from "@/_lib/share-view";
import { TournamentMatches } from "@/_components/tournament-matches";
import { isKnockoutOnly } from "@/_lib/knockout";
import { MatchesViewToggle } from "@/_components/matches-view-switch";
import { Tabs } from "@/_components/tabs";
import { StandingsTable, ScorersList } from "@/_components/tournament-results";
import { SeasonScorersTabs, SeasonTables } from "@/_components/season-results";
import { clubPublicPath, tournamentPublicPath } from "@/_lib/slug";
import { displayShortName } from "@/_lib/short-name";
import { TeamsList } from "@/_components/teams-list";

type DetailTab = "torneo" | "fixture" | "resultados";
type TorneoSubTab = "partidos" | "amonestados" | "inscritos";
type ResultadosSubTab = "tabla" | "goleadores";

export default function ClubTorneoDetallePage() {
  const { id } = useParams<{ id: string }>();
  const [detailTab, setDetailTab] = useState<DetailTab>("torneo");
  const [torneoSubTab, setTorneoSubTab] = useState<TorneoSubTab>("partidos");
  const [resultadosSubTab, setResultadosSubTab] = useState<ResultadosSubTab>("tabla");

  const { club } = useMyClub();
  const { data: tournament, loading: loadingTournament } = useApi(() => getTournament(id));
  const { data: allMatches, loading: loadingMatches, refetchSilently: refetchMatches } = useApi(() => getMatches({ tournamentId: id }));
  const { data: standingsData, loading: loadingStandings, refetchSilently: refetchStandings } = useApi(() => getStandings(id));
  const { data: scorersData, loading: loadingScorers, refetchSilently: refetchScorers } = useApi(() => getScorers(id));

  // Antes esta pantalla nunca se enteraba de un gol, ni de que un partido arrancara, salvo que
  // se recargara a mano: no tenía ninguna suscripción en vivo. Se suscribe a los partidos que
  // todavía pueden tener novedades — programados o en curso, no finalizados — porque hay que
  // estar escuchando el canal de un partido programado desde ANTES de que arranque para
  // enterarse de que arrancó (ver el comentario en useTournamentRealtime).
  const watchMatchIds = (allMatches ?? []).filter((m) => m.status !== "finalizado").map((m) => m.id);
  // Las tablas de temporada (otras etapas y la General) se piden aparte: este número les avisa que hay novedades.
  const [liveVersion, setLiveVersion] = useState(0);
  useTournamentRealtime(watchMatchIds, () => {
    refetchMatches();
    refetchStandings();
    refetchScorers();
    setLiveVersion((v) => v + 1);
  });

  if (loadingTournament || !tournament) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const tournamentMatches = allMatches ?? [];
  const standings = standingsData ?? [];
  // Cuántos de la tabla pasan a llaves; solo una liga puede tenerlas.
  const llaves = tournament.format === "liga" ? (tournament.playoffTeams ?? null) : null;
  // Eliminación y relámpago (especificación 029): sin tabla; Partidos y Llaves van juntos.
  const knockoutOnly = isKnockoutOnly(tournament.format);
  const topScorers = scorersData ?? [];
  // Cada equipo de las tablas lleva a su página dentro de este torneo.
  const clubHref = (clubId: string) => clubPublicPath({ id, slug: tournament.slug, organizerSlug: tournament.organizer.organizerSlug }, clubId);
  const finishedMatches = tournamentMatches.filter((m) => m.status === "finalizado");
  // "Próximos partidos" es del club logueado, no de todo el torneo — antes mostraba los
  // próximos partidos de CUALQUIER equipo. Incluye el que esté en vivo ahora mismo (si no,
  // un partido del club desaparecía de acá justo al empezar, en vez de marcarse "En vivo").
  const myUpcomingMatches = tournamentMatches
    .filter((m) => m.status === "programado" || m.status === "en_curso")
    .filter((m) => club && (m.homeTeam?.id === club.id || m.awayTeam?.id === club.id))
    .sort((a, b) => (a.status === "en_curso" ? -1 : b.status === "en_curso" ? 1 : 0));

  const detailTabs: { key: DetailTab; label: string }[] = [
    { key: "torneo", label: "Torneo" },
    { key: "fixture", label: "Fixture" },
    { key: "resultados", label: "Resultados" },
  ];

  return (
    // `@container`: lo de adentro se adapta al ancho de la pantalla (una columna en el celular; el fixture con la tabla al lado en escritorio).
    <div className="@container flex min-h-dvh flex-col pb-4">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <Link href="/club/torneos" className="shrink-0 p-1 text-text-primary">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className={`${tituloPaginaDelegado} text-text-primary`}>{tournament.name}</h1>
      </div>

      {/* Tournament card */}
      <div className="mx-4 mt-2 rounded-xl border border-border-primary p-4">
        <div className="flex items-start gap-3">
          {tournament.logoUrl ? (
            <TournamentLogo logoUrl={tournament.logoUrl} />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-300">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 2h8v4a4 4 0 01-8 0V2z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="font-heading text-xl font-bold leading-snug text-text-primary">{tournament.name}</h3>
            <p className="mt-0.5 font-body text-xs text-text-secondary">
              {tournament.category || "Libre"} | {new Date(tournament.startDate).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
            </p>
            <div className="mt-2 flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 text-text-secondary">
                  <path d="M7 1.75a4.375 4.375 0 00-4.375 4.375C2.625 9.5 7 12.25 7 12.25s4.375-2.75 4.375-6.125A4.375 4.375 0 007 1.75z" stroke="currentColor" strokeWidth="1" />
                </svg>
                <span className="font-body text-xs text-text-secondary">{tournament.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 text-text-secondary">
                  <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1" />
                </svg>
                <span className="font-body text-xs text-text-secondary">
                  {formatLabel(tournament.format)} | {tournament._count.teams} equipos
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Campeón (especificación 027). */}
      {tournament.champion && (
        <ChampionBanner club={tournament.champion} contexto={tournament.name} href={clubHref(tournament.champion.id)} className="mx-4 mt-3" />
      )}

      {/* Detail tabs. "Compartir" lleva el enlace público a la vista que se está mirando. */}
      <div className="mt-4 flex items-center gap-1.5 px-4">
        <div className="flex gap-2">
          {detailTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setDetailTab(tab.key)}
              className={`cursor-pointer rounded-lg px-5 py-2.5 font-body text-sm font-semibold transition-colors ${
                detailTab === tab.key
                  ? "bg-surface-secondary text-text-invert"
                  : "border border-border-primary text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <ShareViewButton
          title={tournament.name}
          publicPath={tournamentPublicPath({ id, slug: tournament.slug, organizerSlug: tournament.organizer.organizerSlug })}
          view={clubView(detailTab, torneoSubTab, resultadosSubTab)}
        />
      </div>

      {/* Torneo tab content */}
      {detailTab === "torneo" && (
        <>
          {/* Sub-tabs */}
          <Tabs
            label="Torneo"
            className="mt-4 px-4 pb-1"
            value={torneoSubTab}
            onChange={setTorneoSubTab}
            // Eliminación, pestaña Partidos: el par Cuadro / Lista va a la derecha de las pestañas.
            trailing={knockoutOnly && torneoSubTab === "partidos" ? <MatchesViewToggle /> : undefined}
            tabs={[
              { key: "partidos", label: "Partidos" },
              { key: "amonestados", label: "Amonestados" },
              { key: "inscritos", label: "Inscritos" },
            ]}
          />

          {torneoSubTab === "partidos" && (
            <div className="mt-4">
              <TournamentMatches
                format={tournament.format}
                syncUrl
                viewToggle="external"
                matches={tournamentMatches}
                standings={standings}
                qualifyCount={llaves}
                hrefFor={(m) => `/club/torneos/${id}/partido/${m.id}`}
                clubHref={clubHref}
                highlightClubId={club?.id}
                onViewFullTable={() => {
                  setDetailTab("resultados");
                  setResultadosSubTab("tabla");
                }}
                stickyTop="@4xl:top-20"
              />
            </div>
          )}

          {torneoSubTab === "amonestados" && (
            <div className="mt-4 px-4">
              <p className="font-body text-sm text-text-secondary">
                No hay jugadores amonestados en este torneo.
              </p>
            </div>
          )}

          {torneoSubTab === "inscritos" && (
            <>
              <p className="mt-4 px-4 font-body text-sm text-text-secondary">
                {tournament._count.teams} equipos inscritos de {tournament.maxTeams} cupos.
              </p>
              <TeamsList teams={tournament.teams} standings={knockoutOnly ? [] : standings} clubHref={clubHref} />
            </>
          )}
        </>
      )}

      {/* Fixture tab content */}
      {detailTab === "fixture" && (
        <>
          {/* Próximos partidos: del club logueado, no de todo el torneo (ver myUpcomingMatches) */}
          {myUpcomingMatches.length > 0 && (
            <div className="mt-4">
              <h3 className="px-4 font-heading text-xl font-bold leading-snug text-text-primary">Próximos partidos</h3>
              <div className="mt-2 flex gap-3 overflow-x-auto px-4 pb-2">
                {myUpcomingMatches.slice(0, 3).map((m) => (
                  <Link
                    key={m.id}
                    href={`/club/torneos/${id}/partido/${m.id}`}
                    className="flex w-56 shrink-0 flex-col rounded-xl border border-border-primary p-3"
                  >
                    {m.status === "en_curso" ? (
                      <span className={`inline-flex items-center gap-1 font-body text-xs font-semibold  ${MATCH_TONE[matchTone(m.status, m.period)].text}`}>
                        <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${MATCH_TONE[matchTone(m.status, m.period)].dot}`} />
                        {m.period === "descanso" ? "Descanso" : "En vivo"}
                      </span>
                    ) : (
                      <span className="font-body text-xs text-text-secondary">{formatWhen(m)}</span>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-body text-xs text-text-primary">{m.homeTeam ? displayShortName(m.homeTeam.shortName) : "?"}</span>
                      <span className="font-body text-xs font-semibold text-text-secondary">vs</span>
                      <span className="font-body text-xs text-text-primary">{m.awayTeam ? displayShortName(m.awayTeam.shortName) : "?"}</span>
                    </div>
                    <span className="mt-1 font-body text-xs text-text-secondary">{m.location}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Todos los partidos del torneo, con los del club destacados */}
          <div className="mt-4">
            <div className="flex items-center justify-between gap-3 px-4">
              <h3 className="font-heading text-xl font-bold leading-snug text-text-primary">Todos los partidos</h3>
              {knockoutOnly && <MatchesViewToggle />}
            </div>
            <div className="mt-2">
              <TournamentMatches
                format={tournament.format}
                syncUrl
                viewToggle="external"
                matches={tournamentMatches}
                standings={standings}
                qualifyCount={llaves}
                hrefFor={(m) => `/club/torneos/${id}/partido/${m.id}`}
                clubHref={clubHref}
                highlightClubId={club?.id}
                onViewFullTable={() => {
                  setDetailTab("resultados");
                  setResultadosSubTab("tabla");
                }}
                stickyTop="@4xl:top-20"
              />
            </div>
          </div>
        </>
      )}

      {/* Resultados tab content */}
      {detailTab === "resultados" && (
        <>
          {/* Sub-tabs */}
          {/* Eliminación (especificación 029): no hay tabla, solo goleadores. */}
          {!knockoutOnly && (
            <Tabs
              label="Resultados"
              className="mt-4 px-4 pb-1"
              value={resultadosSubTab}
              onChange={setResultadosSubTab}
              tabs={[
                { key: "tabla", label: "Tabla" },
                { key: "goleadores", label: "Goleadores" },
              ]}
            />
          )}

          {/* En un torneo de temporada (especificación 012), pestañas de cada etapa y de la General. */}
          {!knockoutOnly && resultadosSubTab === "tabla" && (
            <div className="mt-4 px-4 @4xl:mx-auto @4xl:max-w-4xl">
              <SeasonTables tournament={tournament} clubHref={clubHref} version={liveVersion} className="pb-3">
                <StandingsTable standings={standings} qualifyCount={llaves} clubHref={clubHref} />
              </SeasonTables>
            </div>
          )}

          {(knockoutOnly || resultadosSubTab === "goleadores") && (
            <div className="mt-4 px-4 @4xl:mx-auto @4xl:max-w-3xl">
              <SeasonScorersTabs tournament={tournament} clubHref={clubHref} version={liveVersion} className="pb-3">
                <ScorersList scorers={topScorers} clubHref={clubHref} />
              </SeasonScorersTabs>
            </div>
          )}
        </>
      )}
    </div>
  );
}
