// Campeón de un torneo (especificación 027): lo que necesita la base. La regla está en season.ts (`tournamentChampion`).
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { computeStandings } from "./standings";
import { countsForGeneral, tournamentChampion, type ChampionTournament } from "./season";

type Db = Prisma.TransactionClient | typeof prisma;

export const CHAMPION_CLUB_SELECT = { id: true, name: true, shortName: true, logoUrl: true, color: true } as const;
export type ChampionClub = Prisma.ClubGetPayload<{ select: typeof CHAMPION_CLUB_SELECT }>;

/** El id del club campeón de un torneo, o null si todavía no terminó (o no hay a quién darle el título). */
export async function championIdOf(t: ChampionTournament & { id: string }, db: Db = prisma): Promise<string | null> {
  if (t.status !== "finalizado") return null;
  const [teams, matches] = await Promise.all([
    db.tournamentTeam.findMany({ where: { tournamentId: t.id }, select: { clubId: true } }),
    db.match.findMany({
      where: { tournamentId: t.id, status: "finalizado" },
      select: { status: true, decisive: true, nextMatchId: true, winnerTeamId: true, homeTeamId: true, awayTeamId: true, homeScore: true, awayScore: true, walkover: true },
    }),
  ]);
  const standings = computeStandings(teams.map((x) => ({ clubId: x.clubId, groupName: null })), matches.filter(countsForGeneral));
  return tournamentChampion(t, standings, matches);
}

/** El club campeón de cada torneo terminado de la lista (los demás no aparecen en el mapa). */
export async function championsOf(tournaments: readonly (ChampionTournament & { id: string })[], db: Db = prisma): Promise<Map<string, ChampionClub>> {
  const finished = tournaments.filter((t) => t.status === "finalizado");
  if (finished.length === 0) return new Map();
  const ids = await Promise.all(finished.map((t) => championIdOf(t, db)));
  const clubIds = [...new Set(ids.filter((id): id is string => id !== null))];
  const clubs = clubIds.length ? await db.club.findMany({ where: { id: { in: clubIds } }, select: CHAMPION_CLUB_SELECT }) : [];
  const byId = new Map(clubs.map((c) => [c.id, c]));
  const out = new Map<string, ChampionClub>();
  finished.forEach((t, i) => {
    const club = ids[i] ? byId.get(ids[i]!) : undefined;
    if (club) out.set(t.id, club);
  });
  return out;
}
