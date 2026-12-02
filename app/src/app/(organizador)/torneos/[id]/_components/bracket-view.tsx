"use client";

import { useState } from "react";
import type { MatchListItem, StandingsRow, TournamentDetail } from "@/_lib/api";
import { btnSolid } from "@/_components/button-styles";
import { Spinner } from "@/_components/spinner";
import { BracketRounds } from "@/_components/bracket-rounds";
import { LigaBracketBuilder } from "./liga-bracket-builder";

/** El cuadro de eliminación de un torneo `eliminacion`, `relampago` o la fase de cuadro de
 * `copa` (especificación 007): las llaves, ronda por ronda, con "Por definir" en los
 * cruces sin rival todavía. Para Copa, ofrece armar el cuadro cuando la fase de grupos ya
 * terminó (y explica qué falta mientras no se pueda). */
export function BracketView({
  tournamentId,
  tournament,
  matches,
  standings,
  onChanged,
}: {
  tournamentId: string;
  tournament: TournamentDetail;
  matches: MatchListItem[];
  standings: StandingsRow[];
  onChanged: () => void;
}) {
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");

  const bracketMatches = matches.filter((m) => m.decisive);

  if (bracketMatches.length === 0) {
    // Una liga con llaves: cuando la tabla termina, se arma el cuadro con los mejores.
    if (tournament.format === "liga" && tournament.playoffTeams !== null) {
      const leagueMatches = matches.filter((m) => !m.decisive);
      const leaguePending = leagueMatches.filter((m) => m.status !== "finalizado").length;
      if (leagueMatches.length > 0 && leaguePending === 0) {
        return <LigaBracketBuilder tournamentId={tournamentId} size={tournament.playoffTeams} standings={standings} onBuilt={onChanged} />;
      }
      return (
        <p className="px-4 py-10 text-center font-body text-sm text-text-secondary">
          {leagueMatches.length === 0
            ? "Primero arma el fixture de la liga, en la pestaña Partidos."
            : `Faltan ${leaguePending} ${leaguePending === 1 ? "partido" : "partidos"} de la liga para armar las llaves.`}
        </p>
      );
    }
    if (tournament.format !== "copa") {
      // No debería pasar (el cuadro se arma junto con el fixture), pero por si acaso.
      return <p className="px-4 py-10 text-center font-body text-sm text-text-secondary">El cuadro todavía no se armó.</p>;
    }

    const groupMatches = matches.filter((m) => m.groupName !== null);
    const pending = groupMatches.filter((m) => m.status !== "finalizado").length;
    const canBuild = groupMatches.length > 0 && pending === 0;

    async function buildBracket() {
      setError("");
      setBuilding(true);
      try {
        const res = await fetch(`/api/tournaments/${tournamentId}/fixture`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "bracket" }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error ?? "No se pudo armar el cuadro");
          return;
        }
        onChanged();
      } catch {
        setError("No se pudo conectar. Inténtalo de nuevo.");
      } finally {
        setBuilding(false);
      }
    }

    return (
      <div className="flex flex-col items-center px-4 py-12 text-center">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="mb-4 text-brand-500" aria-hidden="true">
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        {groupMatches.length === 0 ? (
          <p className="font-body text-sm text-text-secondary">Primero arma la fase de grupos, en la pestaña Partidos.</p>
        ) : canBuild ? (
          <>
            <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">La fase de grupos terminó</h2>
            <p className="mt-2 max-w-[280px] font-body text-sm text-text-secondary">
              Arma el cuadro de eliminación con los mejores {tournament.groupsAdvancePerGroup ?? 2} de cada grupo.
            </p>
            {error && (
              <p role="alert" className="mt-3 font-body text-base leading-normal text-text-primary">
                {error}
              </p>
            )}
            <button onClick={buildBracket} disabled={building} className={`${btnSolid} mt-5 w-full max-w-[280px]`}>
              {building && <Spinner size={16} label="Armando el cuadro" />}
              {building ? "Armando..." : "Armar el cuadro"}
            </button>
          </>
        ) : (
          <p className="font-body text-sm text-text-secondary">
            Faltan {pending} {pending === 1 ? "partido" : "partidos"} de la fase de grupos para poder armar el cuadro.
          </p>
        )}
      </div>
    );
  }

  // Las llaves ronda por ronda: el cuadro compartido por todos los perfiles (especificación 029).
  return (
    <BracketRounds
      matches={matches}
      hrefFor={(m) => `/torneos/${tournamentId}/${m.status === "finalizado" ? "resultado" : "en-vivo"}/${m.id}`}
    />
  );
}
