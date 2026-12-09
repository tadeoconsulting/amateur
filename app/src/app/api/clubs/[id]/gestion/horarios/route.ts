import { prisma } from "@/_lib/prisma";
import { type NextRequest } from "next/server";
import { badRequest, readJson } from "@/_lib/auth";
import { requireClubManager } from "@/_lib/club-gestion-guard";
import { scheduleDatesError, scheduleError } from "@/_lib/club-training";
import { scheduleView, trainingRefsError } from "@/_lib/club-training-server";

// Los horarios semanales de entrenamiento (especificación 015, entrega 2): de ellos salen las sesiones.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireClubManager(id);
  if ("response" in guard) return guard.response;

  const schedules = await prisma.trainingSchedule.findMany({
    where: { clubId: id, active: true },
    include: { category: { select: { name: true } }, place: { select: { name: true } } },
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  });
  return Response.json(schedules.map(scheduleView));
}

// Crea uno o varios horarios a la vez. Cada día elegido es un horario propio (`entries`: día, hora, duración y lugar), así
// el delegado puede entrenar martes 19:00 y jueves 20:00 en lugares distintos. Todos comparten categoría y vigencia.
// Sin `entries` se acepta un solo horario con los campos sueltos.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireClubManager(id);
  if ("response" in guard) return guard.response;

  const body = await readJson(request);
  if (!body) return badRequest();
  const entries = Array.isArray(body.entries) ? (body.entries as Record<string, unknown>[]) : [body];
  if (entries.length === 0) return badRequest("Elige al menos un día de la semana");
  if (entries.length > 7) return badRequest("Hay más horarios de los posibles");

  const datesError = scheduleDatesError(body);
  if (datesError) return badRequest(datesError);
  const categoryId = typeof body.categoryId === "string" && body.categoryId ? body.categoryId : null;

  const weekdays = new Set<unknown>();
  for (const entry of entries) {
    const error = entry && typeof entry === "object" ? scheduleError(entry) : "Horario inválido";
    if (error) return badRequest(error);
    if (weekdays.has(entry.weekday)) return badRequest("Un día no puede repetirse");
    weekdays.add(entry.weekday);
    if (typeof entry.placeId !== "string" || !entry.placeId) return badRequest("Elige el lugar de entrenamiento");
    const refs = await trainingRefsError(id, categoryId, entry.placeId);
    if (refs) return badRequest(refs);
  }

  for (const entry of entries) {
    const same = await prisma.trainingSchedule.findFirst({ where: { clubId: id, active: true, categoryId, weekday: entry.weekday as number, startTime: entry.startTime as string }, select: { id: true } });
    if (same) return Response.json({ error: "Ya tienes un horario igual: mismo día, hora y categoría" }, { status: 409 });
  }

  const created = await prisma.$transaction(
    entries.map((entry) =>
      prisma.trainingSchedule.create({
        data: {
          clubId: id,
          categoryId,
          weekday: entry.weekday as number,
          startTime: entry.startTime as string,
          durationMin: entry.durationMin as number,
          placeId: entry.placeId as string,
          startDate: body.startDate as string,
          endDate: body.endDate as string,
        },
        include: { category: { select: { name: true } }, place: { select: { name: true } } },
      })
    )
  );
  // Un horario suelto (sin `entries`) devuelve ese horario; con `entries`, la lista de los creados.
  return Response.json(Array.isArray(body.entries) ? created.map(scheduleView) : scheduleView(created[0]), { status: 201 });
}
