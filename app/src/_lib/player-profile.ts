// Lo que el perfil del jugador calcula a partir de sus datos (puro: sin base de datos, para poder probarlo).

/** Años cumplidos a partir de la fecha de nacimiento (UTC, sin horas: así se guarda). null si todavía no la cargó. */
export function ageFromBirthDate(birthDate: string | null, now = new Date()): number | null {
  if (!birthDate) return null;
  const b = new Date(birthDate);
  let age = now.getUTCFullYear() - b.getUTCFullYear();
  const beforeBirthday = now.getUTCMonth() < b.getUTCMonth() || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() < b.getUTCDate());
  if (beforeBirthday) age--;
  return age;
}

export type StatsRow = { goals: number; assists: number; yellowCards: number; redCards: number; matchesPlayed: number };

export function sumStats(stats: StatsRow[]): StatsRow {
  return stats.reduce(
    (acc, s) => ({
      goals: acc.goals + s.goals,
      assists: acc.assists + s.assists,
      yellowCards: acc.yellowCards + s.yellowCards,
      redCards: acc.redCards + s.redCards,
      matchesPlayed: acc.matchesPlayed + s.matchesPlayed,
    }),
    { goals: 0, assists: 0, yellowCards: 0, redCards: 0, matchesPlayed: 0 }
  );
}

/** Lo que hizo el jugador en un partido que ya se jugó. `played` = estaba en la alineación o tiene alguna jugada. */
export type FormEntry = {
  matchId: string;
  date: string;
  played: boolean;
  goals: number;
  yellowCards: number;
  redCards: number;
  /** Resultado para su club: "G" ganó, "E" empató, "P" perdió. */
  result: "G" | "E" | "P";
};

/** La etiqueta corta de una casilla de «Mi forma»: «2G» (dos goles), «TA», «TR» o «–» (jugó sin jugadas, o no jugó). */
export function formLabel(e: FormEntry): string {
  if (e.goals > 0) return `${e.goals}G`;
  if (e.redCards > 0) return "TR";
  if (e.yellowCards > 0) return "TA";
  return "–";
}

/** Los logros que el jugador ya tiene, calculados con sus datos (nunca se guardan). */
export function achievements(input: { totals: StatsRow; form: FormEntry[]; attendancePercent: number | null }): string[] {
  const out: string[] = [];
  const { totals, form, attendancePercent } = input;
  if (totals.goals >= 1) out.push("Primer gol");
  if (totals.goals >= 5) out.push("5 goles o más");
  if (totals.goals >= 10) out.push("10 goles o más");
  // Racha: partidos seguidos, desde el más reciente, en que marcó.
  let streak = 0;
  for (const e of form) {
    if (e.goals > 0) streak++;
    else break;
  }
  if (streak >= 2) out.push(`Racha de ${streak} partidos con gol`);
  if (form.some((e) => e.goals >= 2)) out.push("Doblete");
  if (totals.matchesPlayed >= 5 && totals.redCards === 0 && totals.yellowCards === 0) out.push("Juego limpio");
  if (attendancePercent !== null && attendancePercent >= 90) out.push("Asistencia ejemplar");
  return out;
}
