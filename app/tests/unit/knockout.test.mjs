// Pruebas unitarias de src/_lib/knockout.ts (especificación 029): sin servidor ni base de datos.
import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { clubBracketStatus as estado, isKnockoutOnly } from "../../src/_lib/knockout.ts";
import { roundLabel } from "../../src/_lib/fixture.ts";

const clubBracketStatus = (clubId, matches) => estado(clubId, matches, roundLabel);

const m = (over) => ({ decisive: true, matchday: 1, status: "programado", homeTeamId: "A", awayTeamId: "B", winnerTeamId: null, ...over });

test("solo eliminación y relámpago son de llaves sin tabla", () => {
  assert.equal(isKnockoutOnly("eliminacion"), true);
  assert.equal(isKnockoutOnly("relampago"), true);
  for (const f of ["liga", "copa", "grupos"]) assert.equal(isKnockoutOnly(f), false);
});

// Cuadro de 4 equipos: semifinales (ronda 1) y final (ronda 2).
test("un club sin partidos de llaves, o un torneo sin cuadro, no tiene estado", () => {
  assert.equal(clubBracketStatus("A", []), null);
  assert.equal(clubBracketStatus("Z", [m({}), m({ matchday: 2, homeTeamId: null, awayTeamId: null })]), null);
  assert.equal(clubBracketStatus("A", [m({ decisive: false })]), null);
});

test("un partido por jugar dice en qué ronda juega", () => {
  const ms = [m({}), m({ matchday: 1, homeTeamId: "C", awayTeamId: "D" }), m({ matchday: 2, homeTeamId: null, awayTeamId: null })];
  assert.deepEqual(clubBracketStatus("A", ms), { kind: "juega", label: "Juega semifinal" });
});

test("el que ganó una ronda avanza; el que perdió queda eliminado en esa ronda", () => {
  const ms = [m({ status: "finalizado", winnerTeamId: "A" }), m({ matchday: 1, homeTeamId: "C", awayTeamId: "D" }), m({ matchday: 2, homeTeamId: null, awayTeamId: null })];
  assert.deepEqual(clubBracketStatus("A", ms), { kind: "avanzo", label: "Avanzó a final" });
  assert.deepEqual(clubBracketStatus("B", ms), { kind: "eliminado", label: "Eliminado en semifinal" });
});

test("quien gana la final es campeón y el otro queda eliminado en la final", () => {
  const ms = [
    m({ status: "finalizado", winnerTeamId: "A" }),
    m({ matchday: 1, homeTeamId: "C", awayTeamId: "D", status: "finalizado", winnerTeamId: "C" }),
    m({ matchday: 2, homeTeamId: "A", awayTeamId: "C", status: "finalizado", winnerTeamId: "A" }),
  ];
  assert.deepEqual(clubBracketStatus("A", ms), { kind: "campeon", label: "Campeón" });
  assert.deepEqual(clubBracketStatus("C", ms), { kind: "eliminado", label: "Eliminado en final" });
});

test("un cuadro grande usa los nombres de ronda de siempre", () => {
  const ms = [m({ matchday: 1, status: "finalizado", winnerTeamId: "B" }), m({ matchday: 3, homeTeamId: null, awayTeamId: null })];
  assert.deepEqual(clubBracketStatus("A", ms), { kind: "eliminado", label: "Eliminado en cuartos de final" });
});

// Las cuatro pantallas de un torneo deben apoyarse en la misma regla (especificación 029): ninguna queda mostrando tabla en eliminación.
const fuente = (ruta) => readFileSync(new URL(`../../src/${ruta}`, import.meta.url), "utf8");

test("las cuatro pantallas de un torneo usan la pestaña de partidos común y la regla de eliminación", () => {
  for (const ruta of ["app/(organizador)/torneos/[id]/page.tsx", "_components/convocatoria-view.tsx", "app/(club)/club/torneos/[id]/page.tsx", "app/(jugador)/jugador/torneos/[id]/page.tsx"]) {
    const s = fuente(ruta);
    assert.match(s, /<TournamentMatches/, `${ruta} usa TournamentMatches`);
    assert.doesNotMatch(s, /<FixtureWithStandings/, `${ruta} ya no arma el fixture a mano`);
    assert.match(s, /isKnockoutOnly\(/, `${ruta} aplica la regla de eliminación`);
  }
});
