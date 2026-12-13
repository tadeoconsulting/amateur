import { prisma } from "./prisma";
import { CLUB_REF_SELECT } from "./club-public";
import type { FormEntry } from "./player-profile";

// Lo que el perfil del jugador muestra de sus partidos: su forma, el próximo partido y la actividad reciente.
// Es de quien tiene la sesión (nunca de un id que llegue de afuera) y de las jugadas solo salen las suyas.

const RECENT_MATCHES = 10;

type TeamRef = { id: string; name: string; shortName: string; logoUrl: string | null; color: string | null };

export type PlayerMatchSummary = {
  matchId: string;
  tournamentId: string;
  tournamentName: string;
  date: string;
  time: string;
  location: string;
  matchday: number;
  home: TeamRef | null;
  away: TeamRef | null;
  homeScore: number | null;
  awayScore: number | null;
};

export type PlayerProfileSummary = {
  /** Sus últimos partidos jugados, el más reciente primero. */
  recent: (PlayerMatchSummary & FormEntry)[];
  /** El próximo partido de su club; null si no tiene uno programado. */
  next: PlayerMatchSummary | null;
};

export async function playerProfileSummary(userId: string, now = new Date()): Promise<PlayerProfileSummary> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeClubId: true } });
  const profiles = await prisma.playerProfile.findMany({
    where: { userId, clubId: { not: null }, status: "activo" },
    select: { id: true, clubId: true },
    orderBy: { createdAt: "asc" },
  });
  const profile = profiles.find((p) => p.clubId === user?.activeClubId) ?? profiles[0];
  if (!profile?.clubId) return { recent: [], next: null };
  const clubId = profile.clubId;

  const select = {
    id: true,
    tournamentId: true,
    date: true,
    time: true,
    location: true,
    matchday: true,
    homeScore: true,
    awayScore: true,
    homeTeamId: true,
    awayTeamId: true,
    tournament: { select: { name: true } },
    homeTeam: { select: CLUB_REF_SELECT },
    awayTeam: { select: CLUB_REF_SELECT },
  } as const;
  const mine = { OR: [{ homeTeamId: clubId }, { awayTeamId: clubId }], tournament: { deletedAt: null } };

  const [finished, upcoming] = await Promise.all([
    prisma.match.findMany({
      where: { ...mine, status: "finalizado" },
      select: {
        ...select,
        events: { where: { playerId: profile.id }, select: { type: true, scored: true } },
        lineups: { where: { playerId: profile.id }, select: { id: true } },
      },
      orderBy: [{ date: "desc" }, { time: "desc" }],
      take: RECENT_MATCHES,
    }),
    prisma.match.findMany({
      where: { ...mine, status: "programado", date: { gte: new Date(now.getTime() - 24 * 3600_000) } },
      select,
      orderBy: [{ date: "asc" }, { time: "asc" }],
      take: 1,
    }),
  ]);

  const summarize = (m: (typeof upcoming)[number]): PlayerMatchSummary => ({
    matchId: m.id,
    tournamentId: m.tournamentId,
    tournamentName: m.tournament.name,
    date: m.date.toISOString().slice(0, 10),
    time: m.time,
    location: m.location,
    matchday: m.matchday,
    home: m.homeTeam,
    away: m.awayTeam,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
  });

  const recent = finished.map((m) => {
    const mineIsHome = m.homeTeamId === clubId;
    const own = mineIsHome ? m.homeScore : m.awayScore;
    const other = mineIsHome ? m.awayScore : m.homeScore;
    const result: FormEntry["result"] = own === null || other === null || own === other ? "E" : own > other ? "G" : "P";
    return {
      ...summarize(m),
      played: m.lineups.length > 0 || m.events.length > 0,
      goals: m.events.filter((e) => e.type === "gol" || (e.type === "penal" && e.scored === true)).length,
      yellowCards: m.events.filter((e) => e.type === "tarjeta_amarilla").length,
      redCards: m.events.filter((e) => e.type === "tarjeta_roja").length,
      result,
    };
  });

  return { recent, next: upcoming[0] ? summarize(upcoming[0]) : null };
}
