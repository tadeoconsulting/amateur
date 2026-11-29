"use client";

import { MATCH_TONE, matchTone } from "@/_lib/match-tone";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMatches, type MatchEventItem, type MatchListItem } from "@/_lib/api";
import { withPublicRead } from "@/_lib/public-cache";
import { getLiveVersion } from "@/_lib/live-version";
import { roundLabel } from "@/_lib/fixture";
import { clubPublicPath } from "@/_lib/slug";
import { formatWhen, formatWhenSentence } from "@/_lib/match-format";
import { matchClock, penalTitle } from "@/_lib/match-live";
import { walkoverNote } from "@/_lib/walkover";
import { useApi } from "@/_lib/use-api";
import { useMatchRealtime } from "@/_lib/use-match-realtime";
import { ClubCrest } from "@/_components/club-crest";
import { MatchSheet, useWideSheet } from "@/_components/match-sheet";

/** Lo que trae `GET /api/matches/:id`: el partido y, de su torneo, lo justo para mostrarlo. */
type MatchDetailData = MatchListItem & { tournament?: MatchListItem["tournament"] & { format?: string } };

/**
 * La ficha de un partido para quien lo mira: el marcador y el estado, la cronología con los nombres de
 * quienes anotaron o vieron tarjeta y, en escritorio, la forma de los equipos, la tabla y los datos
 * (ver `MatchSheet`). Se actualiza sola mientras el partido se juega.
 *
 * Es la única ficha de lectura: el fan (ruta pública del torneo), el jugador y el club la usan, para
 * que un partido se vea igual en todas las pantallas. Lo propio de cada rol entra por `extra`
 * (el club, por ejemplo, define sus titulares desde acá).
 */
export function MatchDetail({
  matchId,
  tournamentId,
  backHref,
  backLabel = "Volver al torneo",
  extra,
  pub = false,
}: {
  matchId: string;
  tournamentId: string;
  /** La ficha pública (la del fan): sus lecturas pueden guardarse unos segundos en la caché de borde (ver `public-cache.ts`). */
  pub?: boolean;
  /** A dónde vuelve la flecha. Con una función, se arma con el partido (por ejemplo, para caer en su fecha). */
  backHref: string | ((match: MatchListItem) => string);
  backLabel?: string;
  /** Lo propio del rol: va arriba de la cronología. */
  extra?: (match: MatchListItem) => React.ReactNode;
}) {
  const wide = useWideSheet();
  // En la ficha pública, cada lectura lleva `pub=1` y la versión del último aviso en vivo (se arma al pedir, no al montar).
  const read = (path: string) => (pub ? withPublicRead(path, getLiveVersion()) : path);
  const { data: match, loading, error, refetchSilently: refetchMatch } = useApi<MatchDetailData>(async () => {
    const res = await fetch(read(`/api/matches/${matchId}`));
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  });
  const { data: events, refetchSilently: refetchEvents } = useApi<MatchEventItem[]>(async () => {
    const res = await fetch(read(`/api/matches/${matchId}/events`));
    return res.ok ? res.json() : [];
  });
  // Cada vez que llega una novedad, la tabla y la forma de los equipos de la ficha de escritorio también se vuelven a pedir.
  const [liveVersion, setLiveVersion] = useState(0);
  useMatchRealtime(matchId, () => {
    refetchMatch();
    refetchEvents();
    setLiveVersion((v) => v + 1);
  });

  // El cronómetro corre solo mientras se juega (un partido terminado no necesita el reloj).
  const live = match?.status === "en_curso";
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [live]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" role="status" aria-label="Cargando el partido" />
      </div>
    );
  }
  // Un partido de otro torneo se trata igual que uno que no existe: la ficha siempre cuelga de su torneo.
  if (error || !match || match.tournamentId !== tournamentId) {
    const href = typeof backHref === "string" ? backHref : null;
    return (
      <div className="flex flex-col items-center px-6 py-20 text-center">
        <h1 className="font-heading text-2xl md:text-[32px] font-bold leading-tight text-text-primary">Este partido no existe</h1>
        <p className="mt-2 font-body text-sm text-text-secondary">El link puede estar incompleto o el partido ya no está en el torneo.</p>
        {href && (
          <Link href={href} className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-border-primary px-4 font-heading text-sm md:text-base font-bold text-text-primary">
            {backLabel}
          </Link>
        )}
      </div>
    );
  }

  const back = typeof backHref === "string" ? backHref : backHref(match);
  const finished = match.status === "finalizado";
  const scheduled = match.status === "programado";
  // Cada equipo lleva a su página en este torneo (si el partido trae los datos del torneo para armar el enlace).
  const clubLink = (clubId: string | undefined) =>
    clubId && match.tournament?.organizer ? clubPublicPath({ id: match.tournamentId, slug: match.tournament.slug, organizerSlug: match.tournament.organizer.organizerSlug }, clubId) : undefined;
  const clock = matchClock(match, now, match.tournament?.minutesPerHalf);
  const stale = live && clock.stale;
  const onBreak = live && clock.period === "descanso";
  // La tanda de penales no es una jugada de un jugador: se resume aparte, junto al marcador.
  const plays = (events ?? []).filter((e) => e.type === "gol" || e.type === "tarjeta_amarilla" || e.type === "tarjeta_roja" || e.type === "sustitucion" || (e.type === "penal" && e.scored != null));
  const byPenalties = match.decisive && finished && match.winnerTeamId !== null && match.homeScore === match.awayScore && match.penaltyHomeScore !== null;

  // Lo de adentro es lo mismo en celular y en escritorio; solo cambia el marco (ver abajo).
  const body = (
    <>
      {extra?.(match)}

      {plays.length > 0 && <Timeline plays={plays} match={match} />}

      {!scheduled && plays.length === 0 && (
        <p className="mt-8 px-4 text-center font-body text-sm text-text-secondary">{live ? "Todavía no hay jugadas." : "No se registraron jugadas en este partido."}</p>
      )}

      {scheduled && (
        <div className="mt-8 flex flex-col items-center gap-3 px-4">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="text-text-secondary" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="text-center font-body text-sm text-text-secondary">El partido aún no ha comenzado</p>
          <p className="text-center font-body text-xs text-text-secondary">
            {formatWhenSentence(match)}
            {match.location ? ` en ${match.location}` : ""}
          </p>
        </div>
      )}
    </>
  );

  // Pantalla ancha: la ficha con la cabecera por colores de los clubes y el contexto al lado.
  if (wide) {
    return (
      <MatchSheet match={match} tournamentId={tournamentId} backHref={back} backLabel={backLabel} liveVersion={liveVersion} pub={pub}>
        <div className="-mx-4">{body}</div>
      </MatchSheet>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col pb-4">
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <Link href={back} aria-label={backLabel} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="font-heading text-2xl md:text-[32px] font-bold leading-tight text-text-primary">{live ? "En vivo" : finished ? "Resultado" : "Partido"}</h1>
      </div>

      <div className="mx-4 mt-2 rounded-xl border border-border-primary p-4">
        <div className="flex justify-center">
          {live && (
            <span className={`rounded-full px-3 py-1 font-heading text-xs font-semibold ${MATCH_TONE[matchTone(match.status, match.period)].chip}`}>
              {onBreak ? "Descanso" : stale ? "En juego" : `${clock.minute}' En vivo`}
            </span>
          )}
          {finished && <span className={`rounded-full px-3 py-1 font-heading text-xs font-semibold ${MATCH_TONE.finished.chip}`}>{match.walkover ? "FT · W.O." : "FT · Finalizado"}</span>}
          {scheduled && <span className="rounded-full bg-surface-alt px-3 py-1 font-heading text-xs font-semibold text-text-secondary">{formatWhen(match)}</span>}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <TeamCard team={match.homeTeam} href={clubLink(match.homeTeam?.id)} />

          <div className="flex items-center gap-3 font-heading tabular-nums">
            {scheduled ? (
              <span className="text-lg text-text-secondary">vs</span>
            ) : (
              <>
                <span className="text-3xl font-bold text-text-primary">{match.homeScore ?? 0}</span>
                <span className="text-lg text-text-secondary">-</span>
                <span className="text-3xl font-bold text-text-primary">{match.awayScore ?? 0}</span>
              </>
            )}
          </div>

          <TeamCard team={match.awayTeam} href={clubLink(match.awayTeam?.id)} />
        </div>

        {finished && match.walkover && match.homeTeam && match.awayTeam && (
          <p className="mt-3 text-center font-body text-xs text-text-secondary">{walkoverNote(match.walkover, match.homeTeam.name, match.awayTeam.name)}</p>
        )}
        {byPenalties && (
          <p className="mt-3 text-center font-body text-xs text-text-secondary">
            Se definió por penales: {match.penaltyHomeScore ?? 0}-{match.penaltyAwayScore ?? 0}
          </p>
        )}
        <p className="mt-3 text-center font-body text-xs text-text-secondary">
          <PhaseName match={match} pub={pub} />
          {[match.groupName, match.location].filter(Boolean).map((part) => ` · ${part}`)}
        </p>
      </div>

      {body}
    </div>
  );
}

type Play = MatchEventItem & { type: "gol" | "tarjeta_amarilla" | "tarjeta_roja" | "sustitucion" | "penal" };

const PLAY_LABEL: Record<Play["type"], string> = { gol: "Gol", tarjeta_amarilla: "Tarjeta amarilla", tarjeta_roja: "Tarjeta roja", sustitucion: "Cambio", penal: "Penal" };

/** El ícono de una jugada: pelota para el gol, cartulina para las tarjetas. */
function PlayIcon({ type, scored }: { type: Play["type"]; scored?: boolean | null }) {
  if (type === "gol" || (type === "penal" && scored === true)) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1" className="text-text-primary" />
        <path d="M7 1.75l1 2h-2l1-2zM3.5 5l2 1-1 2-2-1 1-2zM10.5 5l-2 1 1 2 2-1-1-2zM5 10.5l2-1 2 1-1 2H6l-1-2z" fill="currentColor" opacity="0.5" className="text-text-primary" />
      </svg>
    );
  }
  if (type === "sustitucion") {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3.5 4.5h6L7.5 2.5M10.5 9.5h-6l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-text-primary" />
      </svg>
    );
  }
  if (type === "penal") {
    // Atajado o errado: el arco con una cruz, para no confundirlo con un gol.
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className="text-text-secondary" />
      </svg>
    );
  }
  return <div aria-hidden="true" className={`h-3.5 w-2.5 rounded-sm ${type === "tarjeta_amarilla" ? "bg-yellow" : "bg-error"}`} />;
}

/** Cronología: una línea al centro con el minuto, lo del local a la izquierda y lo del visitante a la derecha. */
function Timeline({ plays, match }: { plays: MatchEventItem[]; match: MatchListItem }) {
  const list = plays as Play[];
  const minutes = [...new Set(list.map((e) => e.minute))].sort((a, b) => a - b);
  return (
    <div className="mt-6 px-4">
      <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">Cronología</h2>
      <ol className="relative mt-3">
        <div aria-hidden="true" className="absolute bottom-0 left-1/2 top-0 w-px bg-border-primary" />
        {minutes.map((minute) => {
          const at = list.filter((e) => e.minute === minute);
          const side = (teamId: string | null | undefined, align: "home" | "away") =>
            at
              .filter((e) => e.teamId === teamId)
              .map((e) => (
                <div
                  key={e.id}
                  aria-label={e.type === "sustitucion" ? `Cambio: sale ${e.playerName ?? "un jugador"}${e.playerInName ? `, entra ${e.playerInName}` : ""}` : `${e.type === "penal" ? penalTitle(e.scored, e.detail) : PLAY_LABEL[e.type]} de ${e.playerName ?? "un jugador"}`}
                  className="flex items-center gap-1.5"
                >
                  {align === "away" && <PlayIcon type={e.type} scored={e.scored} />}
                  {e.type === "sustitucion" && !e.playerName && !e.playerInName ? (
                    <span className="font-body text-xs text-text-primary">Cambio</span>
                  ) : e.type === "sustitucion" ? (
                    <span className={`flex flex-col font-body text-xs text-text-primary ${align === "home" ? "items-end" : "items-start"}`}>
                      <span>Entra {e.playerInName ?? "Jugador"}</span>
                      <span className="text-text-secondary">Sale {e.playerName ?? "Jugador"}</span>
                    </span>
                  ) : (
                    <span className="font-body text-xs text-text-primary">{e.playerName ?? "Jugador"}</span>
                  )}
                  {align === "home" && <PlayIcon type={e.type} scored={e.scored} />}
                </div>
              ));
          return (
            <li key={minute} className="relative mb-4 flex items-center">
              <div className="flex w-[calc(50%-16px)] flex-col items-end gap-1 pr-3">{side(match.homeTeam?.id, "home")}</div>
              <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border-primary bg-surface-primary">
                <span className="font-heading text-xs font-semibold text-text-primary">{minute}&apos;</span>
              </div>
              <div className="flex w-[calc(50%-16px)] flex-col items-start gap-1 pl-3">{side(match.awayTeam?.id, "away")}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * "Fecha 3", o el nombre de la ronda de un cuadro ("Semifinal", "Final"), que depende de cuántas
 * rondas tiene: por eso, y solo en un partido de eliminación, se piden los demás partidos del torneo.
 */
function PhaseName({ match, pub }: { match: MatchListItem; pub: boolean }) {
  if (!match.decisive) return <>{`Fecha ${match.matchday}`}</>;
  return <BracketRound match={match} pub={pub} />;
}

function BracketRound({ match, pub }: { match: MatchListItem; pub: boolean }) {
  const { data: matches } = useApi(() => getMatches({ tournamentId: match.tournamentId }, { pub }));
  const rounds = (matches ?? []).filter((m) => m.decisive).map((m) => m.matchday);
  return <>{roundLabel(match.matchday, rounds.length ? Math.max(...rounds) : match.matchday)}</>;
}

/** El escudo y el nombre de un equipo en la tarjeta del partido (celular): un enlace a su página si se conoce. */
function TeamCard({ team, href }: { team: MatchListItem["homeTeam"]; href?: string }) {
  const inner = (
    <>
      <ClubCrest club={team} size="h-12 w-12" textSize="text-xs" />
      <span className="max-w-[80px] text-center font-body text-xs text-text-primary">{team?.name ?? "Por definir"}</span>
    </>
  );
  return href ? (
    <Link href={href} aria-label={`Ver a ${team?.name}`} className="flex min-h-11 flex-col items-center gap-2 rounded-lg p-1 transition-colors hover:bg-btn-regular focus-visible:outline-2 focus-visible:outline-text-primary">
      {inner}
    </Link>
  ) : (
    <div className="flex flex-col items-center gap-2 p-1">{inner}</div>
  );
}
