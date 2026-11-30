import { prisma } from "@/_lib/prisma";
import { type NextRequest } from "next/server";
import { requireUser } from "@/_lib/auth";
import { delegateClubWhere } from "@/_lib/club-delegate-server";

/**
 * Solicitudes e invitaciones **pendientes** de los clubes de quien tiene la sesión,
 * con el resumen del torneo. Es lo que llena la pestaña Solicitudes del club.
 * Filtro opcional: ?tournamentId=
 *
 * Con `?avisos=1`, en cambio, devuelve los avisos de los últimos 30 días: los clubes que un administrador inscribió
 * directamente (`kind = "vinculo"`, especificación 028). Son los que muestra la campana del club.
 */
const AVISO_DIAS = 30;

export async function GET(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const tournamentId = request.nextUrl.searchParams.get("tournamentId");
  const avisos = request.nextUrl.searchParams.get("avisos") === "1";
  const rows = await prisma.tournamentRequest.findMany({
    where: {
      ...(avisos
        ? { kind: "vinculo", createdAt: { gte: new Date(Date.now() - AVISO_DIAS * 24 * 60 * 60 * 1000) } }
        : { status: "pending" }),
      club: delegateClubWhere(auth.user.id), // el principal y los co-delegados ven las mismas solicitudes
      tournament: { deletedAt: null },
      ...(tournamentId ? { tournamentId } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      kind: true,
      status: true,
      createdAt: true,
      club: { select: { id: true, name: true, shortName: true, color: true } },
      tournament: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
          category: true,
          startDate: true,
          location: true,
          format: true,
          modality: true,
          status: true,
          maxTeams: true,
          _count: { select: { teams: true } },
          organizer: { select: { firstName: true, lastName: true } },
        },
      },
    },
  });

  return Response.json(
    rows.map(({ tournament, ...row }) => ({
      ...row,
      tournament: {
        id: tournament.id,
        name: tournament.name,
        logoUrl: tournament.logoUrl,
        category: tournament.category,
        startDate: tournament.startDate,
        location: tournament.location,
        format: tournament.format,
        modality: tournament.modality,
        status: tournament.status,
        maxTeams: tournament.maxTeams,
        teamsCount: tournament._count.teams,
        organizer: tournament.organizer,
      },
    }))
  );
}
