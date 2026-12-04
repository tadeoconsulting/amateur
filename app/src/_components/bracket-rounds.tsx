import Link from "next/link";
import type { MatchListItem } from "@/_lib/api";
import { roundLabel } from "@/_lib/fixture";
import { MATCH_TONE, matchTone } from "@/_lib/match-tone";
import { UNSCHEDULED_LABEL, formatWhen } from "@/_lib/match-format";
import { ClubCrest } from "./club-crest";
import { titulo2 } from "./type-styles";

/** ¿Un partido decisivo se cerró por penales? (marcador igualado pero con ganador). */
function decidedByPenalties(m: MatchListItem) {
  return m.status === "finalizado" && m.winnerTeamId !== null && m.homeScore === m.awayScore;
}

function TeamRow({ team, score, isWinner, showScore }: { team: MatchListItem["homeTeam"]; score: number | null; isWinner: boolean; showScore: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <ClubCrest club={team} size="h-7 w-7" textSize="text-[10px]" />
      <span className={`flex-1 truncate font-body text-sm ${team ? "text-text-primary" : "text-text-secondary italic"} ${isWinner ? "font-bold" : ""}`}>
        {team?.name ?? UNSCHEDULED_LABEL}
      </span>
      {showScore && <span className={`font-body text-sm font-semibold tabular-nums text-text-primary ${isWinner ? "font-bold" : ""}`}>{score ?? "-"}</span>}
    </div>
  );
}

/** Un cruce del cuadro: estado, los dos equipos con su marcador (en negrita el que ganó) y los penales si los hubo. */
export function BracketMatchCard({ match, href, mine = false }: { match: MatchListItem; href?: string; mine?: boolean }) {
  const showScore = match.status === "en_curso" || match.status === "finalizado";
  const content = (
    <div className={`rounded-xl border border-border-primary p-3 ${mine ? "bg-btn-regular" : ""} ${href ? "transition-colors hover:bg-btn-regular" : ""}`}>
      <div className="mb-2 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 font-body text-xs ${match.status === "en_curso" ? `font-semibold ${MATCH_TONE[matchTone(match.status, match.period)].text}` : "text-text-secondary"}`}
        >
          {match.status === "en_curso" && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${MATCH_TONE[matchTone(match.status, match.period)].dot}`} aria-hidden="true" />}
          {match.status === "en_curso" ? (match.period === "descanso" ? "Descanso" : "En vivo") : match.status === "finalizado" ? "Finalizado" : "Por jugar"}
        
          {decidedByPenalties(match) && (
            <span className="font-normal text-text-secondary">
              · Penales {match.penaltyHomeScore ?? 0}-{match.penaltyAwayScore ?? 0}
            </span>
          )}
        </span>
        {/* Día y hora del cruce (o «Por definir» si todavía no los tiene), en el mismo 12 px del estado. */}
        <span className="font-body text-xs text-text-secondary">{formatWhen(match)}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <TeamRow team={match.homeTeam} score={match.homeScore} showScore={showScore} isWinner={match.winnerTeamId === match.homeTeamId} />
        <TeamRow team={match.awayTeam} score={match.awayScore} showScore={showScore} isWinner={match.winnerTeamId === match.awayTeamId} />
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    content
  );
}

/**
 * El cuadro de un torneo de eliminación (especificación 029): las llaves ronda por ronda, con «Por definir» en los cruces
 * sin rival todavía. Lo comparten el organizador, la página pública, el club y el jugador. `hrefFor` lleva a la ficha de
 * cada partido (sin él, la tarjeta no es un enlace); `highlightClubId` resalta los cruces de ese club.
 */
export function BracketRounds({
  matches,
  hrefFor,
  highlightClubId,
}: {
  matches: MatchListItem[];
  hrefFor?: (match: MatchListItem) => string | undefined;
  highlightClubId?: string;
}) {
  const bracket = matches.filter((m) => m.decisive);
  if (bracket.length === 0) {
    return <p className="px-4 py-10 text-center font-body text-sm text-text-secondary">El cuadro todavía no se armó.</p>;
  }
  const totalRounds = Math.max(...bracket.map((m) => m.matchday));
  const rounds = [...new Set(bracket.map((m) => m.matchday))].sort((a, b) => a - b);

  return (
    <div className="flex flex-col gap-6 px-4">
      {rounds.map((round) => (
        <section key={round} aria-label={roundLabel(round, totalRounds)}>
          <h2 className={`mb-3 ${titulo2} text-text-primary`}>{roundLabel(round, totalRounds)}</h2>
          <div className="flex flex-col gap-3">
            {bracket
              .filter((m) => m.matchday === round)
              .map((m) => (
                <BracketMatchCard
                  key={m.id}
                  match={m}
                  href={!m.homeTeamId || !m.awayTeamId ? undefined : hrefFor?.(m)}
                  mine={highlightClubId != null && (m.homeTeam?.id === highlightClubId || m.awayTeam?.id === highlightClubId)}
                />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
