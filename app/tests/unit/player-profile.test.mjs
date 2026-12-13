// Pruebas de src/_lib/player-profile.ts (perfil del jugador: edad, totales, forma y logros), sin servidor.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { achievements, ageFromBirthDate, formLabel, sumStats } from "../../src/_lib/player-profile.ts";

const entry = (over = {}) => ({ matchId: "m", date: "2026-12-01", played: true, goals: 0, yellowCards: 0, redCards: 0, result: "G", ...over });
const zero = { goals: 0, assists: 0, yellowCards: 0, redCards: 0, matchesPlayed: 0 };

describe("ageFromBirthDate", () => {
  const now = new Date("2026-12-09T12:00:00Z");
  test("sin fecha de nacimiento no hay edad", () => assert.equal(ageFromBirthDate(null, now), null));
  test("cuenta los años cumplidos", () => assert.equal(ageFromBirthDate("2002-04-18T12:00:00.000Z", now), 24));
  test("antes del cumpleaños todavía no cumplió", () => assert.equal(ageFromBirthDate("2002-12-31T12:00:00.000Z", now), 23));
  test("el día del cumpleaños ya cumplió", () => assert.equal(ageFromBirthDate("2002-12-09T12:00:00.000Z", now), 24));
});

describe("sumStats", () => {
  test("suma todos los torneos", () => {
    const rows = [
      { goals: 6, assists: 3, yellowCards: 1, redCards: 0, matchesPlayed: 5 },
      { goals: 3, assists: 1, yellowCards: 2, redCards: 1, matchesPlayed: 6 },
    ];
    assert.deepEqual(sumStats(rows), { goals: 9, assists: 4, yellowCards: 3, redCards: 1, matchesPlayed: 11 });
  });
  test("sin torneos es todo cero", () => assert.deepEqual(sumStats([]), zero));
});

describe("formLabel", () => {
  test("goles primero", () => assert.equal(formLabel(entry({ goals: 2, yellowCards: 1 })), "2G"));
  test("roja antes que amarilla", () => assert.equal(formLabel(entry({ redCards: 1, yellowCards: 1 })), "TR"));
  test("amarilla", () => assert.equal(formLabel(entry({ yellowCards: 1 })), "TA"));
  test("sin jugadas", () => assert.equal(formLabel(entry()), "–"));
});

describe("achievements", () => {
  test("sin nada no hay logros", () => assert.deepEqual(achievements({ totals: zero, form: [], attendancePercent: null }), []));

  test("goles acumulados", () => {
    const a = achievements({ totals: { ...zero, goals: 9, matchesPlayed: 5, yellowCards: 1 }, form: [], attendancePercent: null });
    assert.deepEqual(a, ["Primer gol", "5 goles o más"]);
  });

  test("la racha cuenta desde el partido más reciente", () => {
    const form = [entry({ goals: 1 }), entry({ goals: 2 }), entry({ goals: 0 }), entry({ goals: 1 })];
    const a = achievements({ totals: { ...zero, goals: 4, matchesPlayed: 4, yellowCards: 1 }, form, attendancePercent: null });
    assert.ok(a.includes("Racha de 2 partidos con gol"));
    assert.ok(a.includes("Doblete"));
  });

  test("un solo gol seguido no es racha", () => {
    const a = achievements({ totals: { ...zero, goals: 1, matchesPlayed: 2, yellowCards: 1 }, form: [entry({ goals: 1 }), entry()], attendancePercent: null });
    assert.ok(!a.some((x) => x.startsWith("Racha")));
  });

  test("juego limpio pide 5 partidos sin tarjetas", () => {
    assert.ok(achievements({ totals: { ...zero, matchesPlayed: 5 }, form: [], attendancePercent: null }).includes("Juego limpio"));
    assert.ok(!achievements({ totals: { ...zero, matchesPlayed: 4 }, form: [], attendancePercent: null }).includes("Juego limpio"));
    assert.ok(!achievements({ totals: { ...zero, matchesPlayed: 5, yellowCards: 1 }, form: [], attendancePercent: null }).includes("Juego limpio"));
  });

  test("asistencia ejemplar desde 90 %", () => {
    assert.ok(achievements({ totals: zero, form: [], attendancePercent: 90 }).includes("Asistencia ejemplar"));
    assert.ok(!achievements({ totals: zero, form: [], attendancePercent: 89 }).includes("Asistencia ejemplar"));
  });
});
