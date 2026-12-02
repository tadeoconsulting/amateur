// Torneos de eliminación (especificación 029): se juegan por llaves y no acumulan puntos, así que no tienen tabla de
// posiciones. Sin dependencias de servidor: lo usan las pantallas y las pruebas.

/**
 * ¿El torneo es solo de llaves? Eliminación directa y relámpago: sin tabla, y Partidos y Llaves son una sola pestaña con
 * dos vistas (Cuadro y Lista). La Copa (fase de grupos con puntos) y la liga con llaves siguen con su tabla.
 */
export function isKnockoutOnly(format: string): boolean {
  return format === "eliminacion" || format === "relampago";
}

type BracketMatch = {
  decisive: boolean;
  matchday: number;
  status: string;
  homeTeamId: string | null;
  awayTeamId: string | null;
  winnerTeamId: string | null;
};

/**
 * Dónde está un club en el cuadro, en lugar de su puesto en una tabla: «Campeón», «Juega cuartos de final»,
 * «Avanzó a semifinales» o «Eliminado en octavos de final». Null si el club no tiene partidos de llaves (todavía).
 */
export function clubBracketStatus(
  clubId: string,
  matches: readonly BracketMatch[],
  /** El nombre de una ronda (`roundLabel` de `fixture.ts`): se pasa de afuera para que este archivo no dependa de otro. */
  roundLabel: (round: number, totalRounds: number) => string
): { kind: "campeon" | "juega" | "avanzo" | "eliminado"; label: string } | null {
  const bracket = matches.filter((m) => m.decisive);
  if (bracket.length === 0) return null;
  const totalRounds = Math.max(...bracket.map((m) => m.matchday));
  const mine = bracket.filter((m) => m.homeTeamId === clubId || m.awayTeamId === clubId);
  if (mine.length === 0) return null;
  const last = mine.reduce((a, b) => (b.matchday > a.matchday ? b : a));
  const round = roundLabel(last.matchday, totalRounds).toLowerCase();
  if (last.status !== "finalizado") return { kind: "juega", label: `Juega ${round}` };
  if (last.winnerTeamId === clubId) {
    if (last.matchday === totalRounds) return { kind: "campeon", label: "Campeón" };
    return { kind: "avanzo", label: `Avanzó a ${roundLabel(last.matchday + 1, totalRounds).toLowerCase()}` };
  }
  return { kind: "eliminado", label: `Eliminado en ${round}` };
}
