"use client";

import type { ReactNode } from "react";
import type { MatchListItem, StandingsRow } from "@/_lib/api";
import { isKnockoutOnly } from "@/_lib/knockout";
import { BracketRounds } from "./bracket-rounds";
import { FixtureWithStandings } from "./fixture-with-standings";
import { MatchesViewSwitch } from "./matches-view-switch";

/**
 * La pestaña de partidos de un torneo, la misma en el organizador, la página pública, el club y el jugador.
 * - Liga, copa y los demás: el fixture por fechas y, en escritorio, la tabla de posiciones al lado (`FixtureWithStandings`).
 * - Eliminación y relámpago (especificación 029): no hay tabla (no suman puntos) y los partidos y las llaves son lo mismo, así
 *   que van juntos con dos vistas: **Cuadro** (las llaves por ronda) y **Lista** (los partidos por fecha). `cuadro` reemplaza
 *   el cuadro de solo lectura (el organizador pone el suyo, que también arma las llaves).
 */
export function TournamentMatches({
  format,
  matches,
  standings,
  qualifyCount,
  hrefFor,
  highlightClubId,
  onEdit,
  onAdd,
  onViewFullTable,
  stickyTop,
  bleed = false,
  syncUrl,
  clubHref,
  cuadro,
  viewToggle = "inline",
}: {
  format: string;
  matches: MatchListItem[];
  /** La tabla de al lado. En eliminación no se usa. */
  standings: StandingsRow[];
  qualifyCount: number | null;
  hrefFor?: (match: MatchListItem) => string;
  highlightClubId?: string;
  onEdit?: (match: MatchListItem) => void;
  onAdd?: () => void;
  onViewFullTable: () => void;
  stickyTop?: string;
  /** El contenedor ya tiene margen lateral: lo de adentro (que trae el suyo) lo compensa para no quedar doble. */
  bleed?: boolean;
  syncUrl?: boolean;
  clubHref?: (clubId: string) => string;
  /** Solo en eliminación: otro contenido para la vista Cuadro. */
  cuadro?: ReactNode;
  /** Solo en eliminación: `external` si la pantalla pone el `MatchesViewToggle` en su fila de pestañas; `inline` lo dibuja arriba del contenido. */
  viewToggle?: "inline" | "external";
}) {
  if (!isKnockoutOnly(format)) {
    return (
      <FixtureWithStandings
        matches={matches}
        standings={standings}
        qualifyCount={qualifyCount}
        hrefFor={hrefFor}
        highlightClubId={highlightClubId}
        onEdit={onEdit}
        onAdd={onAdd}
        onViewFullTable={onViewFullTable}
        stickyTop={stickyTop}
        bleed={bleed}
        syncUrl={syncUrl}
        clubHref={clubHref}
      />
    );
  }
  return (
    <MatchesViewSwitch
      syncUrl={syncUrl}
      toggle={viewToggle}
      className={bleed ? "-mx-4" : ""}
      cuadro={cuadro ?? <BracketRounds matches={matches} hrefFor={hrefFor} highlightClubId={highlightClubId} />}
      lista={
        <FixtureWithStandings
          matches={matches}
          standings={[]}
          qualifyCount={null}
          hrefFor={hrefFor}
          highlightClubId={highlightClubId}
          onEdit={onEdit}
          onAdd={onAdd}
          onViewFullTable={onViewFullTable}
          syncUrl={syncUrl}
        />
      }
    />
  );
}
