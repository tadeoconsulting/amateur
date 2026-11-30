import { prisma } from "@/_lib/prisma";
import { type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { badRequest, getCurrentUser, isAdmin, readJson, requireRole } from "@/_lib/auth";
import { parseTournamentFields } from "@/_lib/tournament-input";
import { ensureOrganizerSlug, newTournamentSlug } from "@/_lib/tournament-slug";
import { isPublicRead, publicCacheHeaders } from "@/_lib/public-cache";
import { championsOf } from "@/_lib/champion-server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const organizerId = searchParams.get("organizerId");
  const status = searchParams.get("status");
  const clubId = searchParams.get("clubId");
  const playerId = searchParams.get("playerId");

  // Los torneos eliminados no salen en ninguna lista; solo un admin los pide aparte (?deleted=1).
  // Con `?pub=1` (pantallas públicas, que se guardan en la caché de borde) la lista es la misma para todos.
  const pub = isPublicRead(request.url);
  const viewer = pub ? null : await getCurrentUser();
  const onlyDeleted = searchParams.get("deleted") === "1" && viewer !== null && isAdmin(viewer);
  const where: Record<string, unknown> = { deletedAt: onlyDeleted ? { not: null } : null };
  if (organizerId) where.organizerId = organizerId;
  if (status) where.status = status;
  if (clubId) where.teams = { some: { clubId } };
  if (playerId) {
    where.teams = {
      some: {
        club: { players: { some: { userId: playerId } } },
      },
    };
  }

  const tournaments = await prisma.tournament.findMany({
    where,
    include: {
      _count: { select: { teams: true, matches: true } },
      organizer: { select: { firstName: true, lastName: true, organizerSlug: true } },
    },
    orderBy: { startDate: "desc" },
  });
  // El campeón de cada torneo terminado, para el sello de las tarjetas (especificación 027).
  const champions = await championsOf(tournaments);

  return Response.json(
    tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      format: t.format,
      status: t.status,
      category: t.category,
      maxTeams: t.maxTeams,
      minTeams: t.minTeams,
      modality: t.modality,
      gender: t.gender,
      teamsCount: t._count.teams,
      matchesCount: t._count.matches,
      startDate: t.startDate,
      endDate: t.endDate,
      location: t.location,
      logoUrl: t.logoUrl,
      organizerId: t.organizerId,
      deletedAt: t.deletedAt,
      seasonId: t.seasonId,
      seasonStage: t.seasonStage,
      organizer: t.organizer,
      champion: champions.get(t.id) ?? null,
    })),
    { headers: publicCacheHeaders(request.url) }
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireRole("ORGANIZADOR");
  if ("response" in auth) return auth.response;
  const { user } = auth;

  try {
    const body = await readJson(request);
    if (!body) return badRequest();

    const parsed = parseTournamentFields(body, "create");
    if ("error" in parsed) return badRequest(parsed.error);

    // El organizador es quien crea el torneo. Solo un admin puede crearlo a nombre de otro.
    const organizerId = isAdmin(user) && typeof body.organizerId === "string" ? body.organizerId : user.id;

    // Su URL pública: /{organizador}/{torneo}. El tramo del organizador se asigna con su primer torneo.
    await ensureOrganizerSlug(organizerId);
    const name = String(parsed.data.name ?? "");
    // Las llaves solo existen en una liga.
    if (parsed.data.format !== "liga") parsed.data.playoffTeams = null;

    // Si dos torneos con el mismo nombre se crean a la vez, el segundo choca con el índice único
    // (organizerId, slug): se vuelve a calcular el sufijo.
    let tournament;
    for (let attempt = 0; ; attempt++) {
      try {
        tournament = await prisma.tournament.create({
          data: {
            ...(parsed.data as Prisma.TournamentUncheckedCreateInput),
            status: (parsed.data.status as string | undefined) ?? "draft",
            organizerId,
            slug: await newTournamentSlug(organizerId, name),
          },
        });
        break;
      } catch (error) {
        const duplicated = typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
        if (!duplicated || attempt >= 2) throw error;
      }
    }

    return Response.json(tournament, { status: 201 });
  } catch (error) {
    console.error("Create tournament error:", error);
    return Response.json({ error: "Error al crear torneo" }, { status: 500 });
  }
}
