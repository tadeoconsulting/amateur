"use client";

import { TournamentLogo } from "@/_components/tournament-logo";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMatches, getUser, type MatchListItem } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { useTournamentRealtime } from "@/_lib/use-tournament-realtime";
import { isStale, liveMinute } from "@/_lib/match-live";
import { formatWhenDate } from "@/_lib/match-format";
import { useAuth } from "@/lib/auth-context";
import { ClubCrest } from "@/_components/club-crest";
import { ClubSwitcher, type PlayerClub } from "../../_components/club-switcher";
import { MyClubCard } from "../../_components/my-club-card";
import { useClubProgress } from "@/_lib/club-progress-client";
import { clickeable14, clickeable16, etiqueta12, etiqueta16, metadato, parrafoSecundario, titulo2, titulo4, tituloPaginaDelegado } from "@/_components/type-styles";
import { PageSpinner } from "@/_components/spinner";

type TournamentActivity = {
  id: string;
  name: string;
  logoUrl: string | null;
  /** El partido que mejor cuenta cómo va el torneo para este jugador. */
  match: MatchListItem;
};

const byDateTime = (a: MatchListItem, b: MatchListItem) =>
  a.date.localeCompare(b.date) || a.time.localeCompare(b.time);

/**
 * Un partido por torneo, el más relevante: el que se está jugando, si no el próximo, si no el
 * último que se jugó. Los torneos con algo en vivo van primero, luego los que tienen un partido
 * por venir y al final los que ya no tienen nada pendiente.
 */
function activityByTournament(matches: MatchListItem[]): TournamentActivity[] {
  const byTournament = new Map<string, MatchListItem[]>();
  for (const m of matches) {
    if (!m.tournament) continue;
    byTournament.set(m.tournament.id, [...(byTournament.get(m.tournament.id) ?? []), m]);
  }

  const rank = (m: MatchListItem) => (m.status === "en_curso" ? 0 : m.status === "programado" ? 1 : 2);

  return [...byTournament.values()]
    .map((list) => {
      const live = list.filter((m) => m.status === "en_curso");
      const upcoming = list.filter((m) => m.status === "programado").sort(byDateTime);
      const finished = list.filter((m) => m.status === "finalizado").sort(byDateTime);
      const match = live[0] ?? upcoming[0] ?? finished[finished.length - 1];
      return { id: match.tournament!.id, name: match.tournament!.name, logoUrl: match.tournament!.logoUrl ?? null, match };
    })
    .sort((a, b) => rank(a.match) - rank(b.match) || byDateTime(a.match, b.match));
}

function TeamRow({ team, score }: { team: MatchListItem["homeTeam"]; score: number | null }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <ClubCrest club={team} size="h-6 w-6" textSize="text-[10px]" />
        <span className={`truncate ${parrafoSecundario} text-text-primary`}>{team?.name ?? "Por definir"}</span>
      </div>
      <span className={`ml-2 shrink-0 ${etiqueta16} tabular-nums text-text-primary`}>{score ?? "-"}</span>
    </div>
  );
}

function MatchCard({ match, now }: { match: MatchListItem; now: number }) {
  const live = match.status === "en_curso";
  const header = match.groupName || (match.decisive ? "Eliminación" : "General");

  return (
    <Link
      href={`/jugador/torneos/${match.tournamentId}`}
      className="block overflow-hidden rounded-xl border border-border-primary bg-surface-alt"
    >
      <div className="border-b border-border-primary bg-btn-regular px-3 py-1.5">
        <span className={`${etiqueta12} text-text-primary`}>{header}</span>
      </div>
      <div className="flex items-center gap-4 px-3 py-2">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <TeamRow team={match.homeTeam} score={match.homeScore} />
          <TeamRow team={match.awayTeam} score={match.awayScore} />
        </div>
        <div className="w-px self-stretch bg-border-primary" aria-hidden="true" />
        <div className={`flex w-20 shrink-0 flex-col items-center gap-1.5 text-center ${metadato} text-text-primary`}>
          {live ? (
            <>
              <span className={`${etiqueta12} text-brand-700`}>
                {isStale(match.startedAt, now, match.tournament?.minutesPerHalf) ? "En juego" : `${liveMinute(match.startedAt, now)}”`}
              </span>
              <span>Fecha {match.matchday}</span>
            </>
          ) : match.status === "finalizado" ? (
            <>
              <span>Finalizado</span>
              <span>{formatWhenDate(match)}</span>
            </>
          ) : (
            <>
              <span>Fecha {match.matchday}</span>
              <span>{formatWhenDate(match)}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

/**
 * La actividad del equipo con el que sale hoy (un jugador puede estar en varios). Se monta con la
 * `key` del equipo elegido: al cambiar de equipo se remonta y pide los partidos del nuevo (el useApi
 * de adentro pide una sola vez, al montar).
 */
function JugadorTorneosContent({
  userId,
  clubs,
  activeClub,
  onSwitched,
}: {
  userId: string;
  clubs: PlayerClub[];
  activeClub: PlayerClub | null;
  onSwitched: () => void;
}) {
  const { data: matches, loading, refetchSilently } = useApi(() =>
    getMatches(activeClub ? { clubId: activeClub.id } : { playerId: userId })
  );
  const { clubs: progress } = useClubProgress();

  // El minuto del partido en vivo avanza solo; sin sesión de tiempo real el resto de la
  // pantalla se actualiza con la suscripción de abajo.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(interval);
  }, []);

  // Escucha los partidos que todavía pueden cambiar (programados y en juego) para ver el
  // inicio, un gol o el final sin recargar — ver useTournamentRealtime.
  const watchMatchIds = (matches ?? []).filter((m) => m.status !== "finalizado").map((m) => m.id);
  useTournamentRealtime(watchMatchIds, refetchSilently);

  if (loading) {
    return (
      <PageSpinner />
    );
  }

  const activity = activityByTournament(matches ?? []);
  const club = activeClub;
  // Lo de su club (entrenamientos, asistencia y pagos), solo del equipo con el que sale hoy.
  const clubProgress = progress?.find((p) => p.club.id === club?.id) ?? null;

  return (
    <div className="w-full pb-8">
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <div className="flex items-center gap-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-text-primary" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" fill="currentColor" />
            <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M7 12l3 3 6-6" stroke="var(--c-surface-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 className={`${tituloPaginaDelegado} text-text-primary`}>Actividad</h1>
        </div>
        {/* Con varios equipos el botón abre el diálogo para cambiar de equipo. Con uno solo es una
            etiqueta: no navega ni abre nada (no hay otro equipo que elegir). */}
        {club && clubs.length > 1 ? (
          <ClubSwitcher userId={userId} clubs={clubs} activeClubId={club.id} onSwitched={onSwitched} />
        ) : club ? (
          <div className="flex min-w-0 items-center gap-1 rounded-full border border-border-primary bg-surface-alt py-2 pl-3 pr-4">
            <ClubCrest club={club} size="h-6 w-6" />
            <span className={`truncate ${etiqueta12} text-text-primary`}>{club.name}</span>
          </div>
        ) : null}
      </div>

      {clubProgress && (
        <div className="mt-4 px-4">
          <MyClubCard progress={clubProgress} />
        </div>
      )}

      {activity.length === 0 ? (
        <div className="flex flex-col items-center px-6 pt-24 text-center">
          <h2 className={`${titulo2} text-text-primary`}>Sin actividad</h2>
          <p className={`mt-2 ${parrafoSecundario} text-text-secondary`}>
            {club
              ? "Tu equipo todavía no tiene partidos en ningún torneo."
              : "Aún no tienes partidos programados. Únete a un equipo para empezar."}
          </p>
          <Link href="/jugador/equipos" className={`mt-4 ${clickeable14} text-text-primary underline`}>
            Ir a Mis Equipos
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4 px-4">
          {activity.map((t) => (
            <section key={t.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 px-1">
                {t.logoUrl ? (
                  <TournamentLogo logoUrl={t.logoUrl} size="h-8 w-8" />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-invert">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M6 3h12v5a6 6 0 01-12 0V3zM5 4H3a1 1 0 00-1 1v1.5a3 3 0 003 3h.5M19 4h2a1 1 0 011 1v1.5a3 3 0 01-3 3h-.5M8 14v3M16 14v3M7 17h10a1 1 0 011 1v2H6v-2a1 1 0 011-1z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
                <h3 className={`min-w-0 flex-1 truncate ${titulo4} text-text-primary`}>{t.name}</h3>
                <Link
                  href={`/jugador/torneos/${t.id}`}
                  className={`flex shrink-0 items-center gap-1 ${clickeable16} text-text-primary underline`}
                >
                  Ver torneo
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
              <MatchCard match={t.match} now={now} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/** Carga al jugador (sus equipos y con cuál sale hoy) y monta la actividad de ese equipo. */
function JugadorTorneosLoader({ userId }: { userId: string }) {
  const { data: me, loading, refetch } = useApi(() => getUser(userId));

  if (loading && !me) {
    return (
      <PageSpinner />
    );
  }

  const clubs = (me?.playerProfiles ?? []).flatMap((p) => (p.club ? [p.club] : []));
  const activeClub = clubs.find((c) => c.id === me?.activeClubId) ?? clubs[0] ?? null;

  return (
    <JugadorTorneosContent
      key={activeClub?.id ?? "sin-equipo"}
      userId={userId}
      clubs={clubs}
      activeClub={activeClub}
      onSwitched={refetch}
    />
  );
}

export default function JugadorTorneosPage() {
  const { user, loading: loadingAuth } = useAuth();

  if (loadingAuth || !user) {
    return (
      <PageSpinner />
    );
  }

  // `key` fuerza a remontar si el usuario cambia, así el useApi de adentro no se queda
  // pegado al id anterior (mismo patrón que club/equipo, club/torneos).
  return <JugadorTorneosLoader key={user.id} userId={user.id} />;
}
