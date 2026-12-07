import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Prisma, TeamCategory } from "@prisma/client";

// Datos de DEMOSTRACIÓN para el ambiente de pruebas: un delegado con su club (equipo, cuotas, entrenamientos, liga) y un
// organizador con dos torneos. TODO es inventado: nombres, DNI («99…»), correos «@amateur.test» y montos. Pensado para
// la base de pruebas local (auth-dev), nunca para producción.
//
//   npm run db:seed-demo
//
// - NO BORRA NADA (a diferencia de `db:seed`): solo agrega lo que falta. Se puede correr las veces que haga falta; lo que ya
//   existe no se duplica. Para refrescar las fechas (los «próximos entrenamientos», el mes en curso) basta volver a correrlo.
// - PROTECCIÓN: corre solo contra una base local (localhost) o contra la que se nombre en `DEMO_SEED_HOST` (un trozo del
//   host de DATABASE_URL, por ejemplo «ep-nombre-12345»). Se niega en producción y si el host no coincide. Carga
//   `.env.development.local` (el de la base de pruebas) si existe; una DATABASE_URL ya definida en el shell tiene prioridad.
//   Nunca usa el `.env` de la carpeta.
// - Las cuentas nuevas se crean con una contraseña al azar que se muestra UNA sola vez; las que ya existen no se tocan.
//
//   delegado.prueba@amateur.test      delegado con «Club Deportivo Prueba»
//   organizador.prueba@amateur.test   organizador con «Liga Demo Apertura» y «Copa Demo Eliminación»

const EMAIL_DELEGADO = "delegado.prueba@amateur.test";
const EMAIL_ORGANIZADOR = "organizador.prueba@amateur.test";
const OFFSET = 5; // Perú es UTC-5: una hora de reloj de Lima = esa hora + 5 en UTC

// ─── Protección ───────────────────────────────────────────────────────────

function cargarEntorno() {
  const archivo = ".env.development.local";
  if (existsSync(archivo)) process.loadEnvFile(archivo); // no pisa lo que ya está definido en el shell
}

function urlSegura(): string {
  const url = process.env.DATABASE_URL ?? "";
  if (!url) throw new Error("No hay DATABASE_URL. Define la de tu base de pruebas (o crea .env.development.local).");
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) throw new Error("No se carga data de demostración en producción.");
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    throw new Error("DATABASE_URL no es una dirección válida.");
  }
  const local = host === "localhost" || host === "127.0.0.1";
  const permitido = process.env.DEMO_SEED_HOST?.trim();
  if (!local && !(permitido && host.includes(permitido))) {
    throw new Error(
      `Este script solo corre contra una base local o la que nombres en DEMO_SEED_HOST. La base actual es «${host}».\n` +
        "Si ES tu base de pruebas, repite con:  DEMO_SEED_HOST=<un trozo de ese host> npm run db:seed-demo",
    );
  }
  console.log(`Base: ${host}`);
  return url;
}

// ─── Utilidades de fecha y azar ───────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (date: string, n: number) => ymd(new Date(new Date(`${date}T00:00:00Z`).getTime() + n * 864e5));
const startsAt = (date: string, time: string) => {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh + OFFSET, mm));
};
const toPeruDate = (d: Date) => ymd(new Date(d.getTime() - OFFSET * 36e5));
const TODAY = ymd(new Date(Date.now() - OFFSET * 36e5));
const CURRENT_MONTH = TODAY.slice(0, 7);
/** Un número entre 0 y 1 que siempre sale igual para la misma semilla: así la demo es repetible. */
const rnd = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const NOMBRES = ["Mateo", "Thiago", "Diego", "Lucas", "Gael", "Bruno", "Joaquín", "Santiago", "Andrés", "Matías", "Nicolás", "Sebastián", "Emilio", "Renato", "Álvaro", "Facundo", "Camila", "Valeria", "Lucía", "Renata", "Fernanda", "Daniela", "Mariana", "Antonella", "Sofía", "Gabriela", "Paula", "Isabel", "Carolina", "Andrea", "Julieta", "Rocío"];
const APELLIDOS = ["Quispe", "Rojas", "Herrera", "Salazar", "Mendoza", "Paredes", "Vega", "Ramos", "Torres", "Huamán", "Flores", "Castillo", "Mamani", "Ríos", "Cárdenas", "Peralta", "Aguilar", "Campos", "Núñez", "Ortega", "Silva", "Medina", "Chávez", "Lozano"];
const POSICIONES = ["Arquero", "Defensa", "Defensa", "Defensa", "Mediocampista", "Mediocampista", "Delantero", "Delantero"];

// ─── Carga ────────────────────────────────────────────────────────────────

async function main() {
  cargarEntorno();
  const url = urlSegura();
  // Recién después de la protección: @prisma/client, al cargarse, lee el `.env` de la carpeta (que apunta a otra base).
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const log: string[] = [];
  try {
    // Cuentas
    async function cuenta(email: string, firstName: string, lastName: string, roles: ("CLUB_OWNER" | "JUGADOR" | "ORGANIZADOR")[], extra: { organization?: string; organizerSlug?: string } = {}) {
      let user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        log.push(`${email}: ya existía (no se toca)`);
      } else {
        const password = `Demo-${randomBytes(9).toString("base64url")}`;
        user = await prisma.user.create({ data: { email, firstName, lastName, passwordHash: await bcrypt.hash(password, 10), ...extra } });
        log.push(`${email}: creada. Contraseña (se muestra una sola vez): ${password}`);
      }
      for (const role of roles) await prisma.userRole.upsert({ where: { userId_role: { userId: user.id, role } }, create: { userId: user.id, role }, update: {} });
      return user;
    }
    const delegado = await cuenta(EMAIL_DELEGADO, "Delegado", "Prueba", ["CLUB_OWNER", "JUGADOR"]);
    const organizador = await cuenta(EMAIL_ORGANIZADOR, "Organizador", "Prueba", ["ORGANIZADOR"], { organization: "Liga Demo", organizerSlug: "liga-demo-prueba" });

    // El club del delegado
    let club = await prisma.club.findFirst({ where: { ownerId: delegado.id, name: "Club Deportivo Prueba" } });
    if (!club) club = await prisma.club.create({ data: { name: "Club Deportivo Prueba", shortName: "CDP", color: "#1E5AA8", ownerId: delegado.id } });

    // Categorías y jugadores
    const defs = [
      { name: "Sub 13", gender: "masculino", ageType: "definir_edad", maxAge: 13, minAge: null as number | null, edades: [11, 12, 13] },
      { name: "Sub 15", gender: "masculino", ageType: "definir_edad", maxAge: 15, minAge: null as number | null, edades: [13, 14, 15] },
      { name: "Libre", gender: "femenino", ageType: "libre", maxAge: null as number | null, minAge: 16, edades: [17, 19, 22, 25] },
    ];
    const categorias: (TeamCategory & { edades: number[] })[] = [];
    for (const d of defs) {
      const c =
        (await prisma.teamCategory.findFirst({ where: { clubId: club.id, name: d.name, gender: d.gender } })) ??
        (await prisma.teamCategory.create({ data: { clubId: club.id, name: d.name, gender: d.gender, ageType: d.ageType, maxAge: d.maxAge, minAge: d.minAge } }));
      categorias.push({ ...c, edades: d.edades });
    }
    const hay = await prisma.playerProfile.count({ where: { clubId: club.id, dni: { startsWith: "99" } } });
    if (hay === 0) {
      let n = 0;
      for (const [ci, cat] of categorias.entries()) {
        for (let i = 0; i < 8; i++) {
          n++;
          const edad = cat.edades[i % cat.edades.length];
          await prisma.playerProfile.create({
            data: {
              clubId: club.id,
              categoryId: cat.id,
              firstName: NOMBRES[(ci === 2 ? 16 : 0) + ((i * 3 + ci) % 16)],
              lastName: APELLIDOS[(n * 5) % APELLIDOS.length],
              dni: `99${pad(ci + 1)}${String(i + 1).padStart(4, "0")}`,
              position: POSICIONES[i],
              number: i + 1,
              status: "activo",
              birthDate: new Date(Date.UTC(2026 - edad, (n * 2) % 12, 1 + ((n * 7) % 27))),
            },
          });
        }
      }
      log.push(`24 jugadores en 3 categorías`);
    } else {
      log.push(`jugadores: ya existían (${hay})`);
    }
    const plantilla = (await prisma.playerProfile.findMany({ where: { clubId: club.id, dni: { startsWith: "99" } }, orderBy: { dni: "asc" } })).map((pr) => ({
      ...pr,
      ci: categorias.findIndex((c) => c.id === pr.categoryId),
    }));

    // Cuotas de S/ 80 desde junio hasta el mes en curso
    await prisma.clubFeeSettings.upsert({ where: { clubId: club.id }, create: { clubId: club.id, monthlyFee: 80, dueDay: 5 }, update: {} });
    const meses: string[] = [];
    for (let y = 2026, m = 6; `${y}-${pad(m)}` <= CURRENT_MONTH; m === 12 ? (y++, (m = 1)) : m++) meses.push(`${y}-${pad(m)}`);
    const propios = new Map<number, number>([[2, 60], [9, 60], [17, 60], [5, 0]]); // índice de jugador → monto propio (0 = becado)
    const cargos = [];
    for (const [idx, j] of plantilla.entries()) {
      const own = propios.has(idx) ? propios.get(idx)! : null;
      await prisma.playerFeeSetting.upsert({
        where: { playerId: j.id },
        create: { playerId: j.id, clubId: club.id, monthlyFeeOverride: own, startMonth: meses[0] },
        update: {},
      });
      if (own === 0) continue;
      for (const month of meses) cargos.push({ playerId: j.id, clubId: club.id, month, amountDue: own ?? 80 });
    }
    const nuevosCargos = await prisma.memberFee.createMany({ data: cargos, skipDuplicates: true });
    // Pagos solo a los cargos que todavía no tienen ninguno (completos, parciales y algunos sin pagar)
    const delClub = await prisma.memberFee.findMany({ where: { clubId: club.id }, select: { id: true, playerId: true, month: true, amountDue: true, payments: { select: { id: true }, take: 1 } } });
    const idxDe = new Map(plantilla.map((j, i) => [j.id, i]));
    const pagos = [];
    for (const f of delClub) {
      if (f.payments.length > 0) continue;
      const idx = idxDe.get(f.playerId) ?? 0;
      const mi = meses.indexOf(f.month);
      const monto = Number(f.amountDue);
      if (monto <= 0) continue; // un jugador becado (cuota propia de S/ 0) no paga nada
      const r = rnd(idx * 31 + mi * 7 + 1);
      const actual = f.month === CURRENT_MONTH;
      const completo = actual ? r < 0.55 : r < 0.86;
      const parcial = !completo && r < (actual ? 0.7 : 0.93);
      if (!completo && !parcial) continue;
      const dia = 2 + Math.floor(rnd(idx + mi * 13) * 8);
      const paidAt = new Date(Date.UTC(Number(f.month.slice(0, 4)), Number(f.month.slice(5, 7)) - 1, Math.min(dia, actual ? Number(TODAY.slice(8, 10)) : 28), 15, 0));
      pagos.push({ feeId: f.id, amount: completo ? monto : monto / 2, paidAt, createdById: delegado.id });
    }
    if (pagos.length) await prisma.feePayment.createMany({ data: pagos });
    log.push(`cuotas: ${nuevosCargos.count} cargos nuevos y ${pagos.length} pagos (${meses[0]} a ${meses[meses.length - 1]})`);

    // Entrenamientos: de las últimas 8 semanas a las próximas 2, con asistencia en los ya pasados
    const lugares = [];
    for (const [name, address] of [["Cancha Municipal Demo", "Av. Ejemplo 123"], ["Losa Deportiva Norte", "Jr. Muestra 45"]]) {
      lugares.push((await prisma.trainingPlace.findFirst({ where: { clubId: club.id, name } })) ?? (await prisma.trainingPlace.create({ data: { clubId: club.id, name, address } })));
    }
    const horarios = [
      { cat: 0, weekday: 2, startTime: "17:00", durationMin: 90, place: 0 },
      { cat: 1, weekday: 2, startTime: "18:30", durationMin: 90, place: 0 },
      { cat: 1, weekday: 4, startTime: "18:30", durationMin: 90, place: 0 },
      { cat: 2, weekday: 3, startTime: "20:00", durationMin: 120, place: 1 },
    ];
    const desde = addDays(TODAY, -56);
    const hasta = addDays(TODAY, 14);
    const sesionesFilas: Prisma.TrainingSessionCreateManyInput[] = [];
    const catDeSesion = new Map<string, number>();
    for (const h of horarios) {
      const cat = categorias[h.cat];
      const sch =
        (await prisma.trainingSchedule.findFirst({ where: { clubId: club.id, categoryId: cat.id, weekday: h.weekday, startTime: h.startTime } })) ??
        (await prisma.trainingSchedule.create({ data: { clubId: club.id, categoryId: cat.id, weekday: h.weekday, startTime: h.startTime, durationMin: h.durationMin, placeId: lugares[h.place].id } }));
      for (let date = desde; date <= hasta; date = addDays(date, 1)) {
        if (new Date(`${date}T00:00:00Z`).getUTCDay() !== h.weekday) continue;
        const at = startsAt(date, h.startTime);
        const cancelada = date <= TODAY && Math.floor(rnd(sesionesFilas.length + 5) * 17) === 3;
        sesionesFilas.push({ clubId: club.id, categoryId: cat.id, scheduleId: sch.id, startsAt: at, durationMin: h.durationMin, placeId: lugares[h.place].id, status: cancelada ? "cancelada" : "programada" });
        catDeSesion.set(`${sch.id}|${at.toISOString()}`, h.cat);
      }
    }
    const nuevasSes = await prisma.trainingSession.createMany({ data: sesionesFilas, skipDuplicates: true });
    const sesiones = await prisma.trainingSession.findMany({
      where: { clubId: club.id, startsAt: { gte: startsAt(desde, "00:00") } },
      select: { id: true, scheduleId: true, startsAt: true, status: true, attendances: { select: { id: true }, take: 1 } },
    });
    const marcas = [];
    let k0 = 0;
    for (const se of sesiones) {
      if (toPeruDate(se.startsAt) > TODAY || se.status === "cancelada" || se.attendances.length > 0) continue;
      const ci = catDeSesion.get(`${se.scheduleId}|${se.startsAt.toISOString()}`);
      if (ci === undefined) continue;
      k0++;
      for (const [k, j] of plantilla.filter((x) => x.ci === ci).entries()) {
        const r = rnd(k0 * 11 + k * 3);
        marcas.push({ sessionId: se.id, playerId: j.id, status: r < 0.76 ? "presente" : r < 0.9 ? "ausente" : "justificado", markedById: delegado.id, markedAt: se.startsAt });
      }
    }
    if (marcas.length) await prisma.attendance.createMany({ data: marcas, skipDuplicates: true });
    log.push(`entrenamientos: ${lugares.length} lugares, ${horarios.length} horarios, ${nuevasSes.count} sesiones nuevas, ${marcas.length} marcas de asistencia`);

    // Equipos rivales del organizador (temporales: no salen en la búsqueda de la comunidad)
    async function rival(name: string, shortName: string, color: string) {
      return (await prisma.club.findFirst({ where: { ownerId: organizador.id, name } })) ?? (await prisma.club.create({ data: { name, shortName, color, ownerId: organizador.id, isTemporary: true } }));
    }
    const rivales = [await rival("Sporting Chorrillos", "SPO", "#2E7D32"), await rival("Unión San Martín", "USM", "#C62828"), await rival("Real Barranco", "REA", "#F9A825")];

    // Liga con el club del delegado: 3 fechas, dos ya jugadas
    if (!(await prisma.tournament.findFirst({ where: { organizerId: organizador.id, name: "Liga Demo Apertura" } }))) {
      const t = await prisma.tournament.create({
        data: { name: "Liga Demo Apertura", format: "liga", status: "active", maxTeams: 4, startDate: new Date(Date.now() - 21 * 864e5), location: "Estadio Demo", category: "Libre", organizerId: organizador.id, slug: "liga-demo-apertura" },
      });
      const equipos = [club, ...rivales];
      for (const c of equipos) await prisma.tournamentTeam.create({ data: { tournamentId: t.id, clubId: c.id } });
      const fechas = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
      const marcadores = [[[2, 1], [0, 0]], [[1, 3], [2, 2]]];
      for (const [fi, fecha] of fechas.entries()) {
        for (const [mi, [a, b]] of fecha.entries()) {
          const jugada = fi < 2;
          const date = addDays(TODAY, (fi - 2) * 7 + (fi === 2 ? 7 : 0));
          const [hs, as] = jugada ? marcadores[fi][mi] : [null, null];
          await prisma.match.create({
            data: {
              tournamentId: t.id, homeTeamId: equipos[a].id, awayTeamId: equipos[b].id, homeScore: hs, awayScore: as,
              status: jugada ? "finalizado" : "programado", date: new Date(`${date}T00:00:00Z`), time: mi === 0 ? "16:00" : "17:30", location: "Estadio Demo", matchday: fi + 1,
              finishedAt: jugada ? startsAt(date, "19:00") : null, startedAt: jugada ? startsAt(date, mi === 0 ? "16:00" : "17:30") : null,
            },
          });
        }
      }
      const libres = plantilla.filter((j) => j.ci === 2);
      for (const [k, goles] of [[6, 3], [7, 2], [4, 1], [2, 1]] as const) {
        if (!libres[k]) continue;
        await prisma.playerStats.create({ data: { playerId: libres[k].id, tournamentId: t.id, goals: goles, assists: k % 3, matchesPlayed: 2, yellowCards: k === 4 ? 1 : 0 } });
      }
      log.push("liga «Liga Demo Apertura»: 4 equipos, 6 partidos (4 jugados) y goleadores");
    } else {
      log.push("liga «Liga Demo Apertura»: ya existía");
    }

    // Torneo de eliminación del organizador, para ver el cuadro y el selector Cuadro / Lista
    if (!(await prisma.tournament.findFirst({ where: { organizerId: organizador.id, name: "Copa Demo Eliminación" } }))) {
      const t = await prisma.tournament.create({
        data: { name: "Copa Demo Eliminación", format: "eliminacion", status: "active", maxTeams: 4, startDate: new Date(), location: "Estadio Demo", organizerId: organizador.id, slug: "copa-demo-eliminacion" },
      });
      const equipos = [await rival("Deportivo Los Andes", "DLA", "#1E5AA8"), ...rivales.slice(1), rivales[0]];
      for (const c of equipos) await prisma.tournamentTeam.create({ data: { tournamentId: t.id, clubId: c.id } });
      const final = await prisma.match.create({ data: { tournamentId: t.id, date: new Date(Date.now() + 2 * 864e5), time: "20:00", location: "Estadio Demo", matchday: 2, decisive: true } });
      for (const [i, [a, b]] of [[0, 1], [2, 3]].entries()) {
        await prisma.match.create({
          data: { tournamentId: t.id, homeTeamId: equipos[a].id, awayTeamId: equipos[b].id, date: new Date(Date.now() + 864e5), time: i === 0 ? "18:00" : "19:30", location: "Estadio Demo", matchday: 1, decisive: true, nextMatchId: final.id, nextMatchSlot: i === 0 ? "home" : "away" },
        });
      }
      log.push("torneo «Copa Demo Eliminación»: 4 equipos, semifinales y final");
    } else {
      log.push("torneo «Copa Demo Eliminación»: ya existía");
    }

    // Una invitación pendiente para sumarse al staff de otro club, para ver Notificaciones
    const otro = (await prisma.club.findFirst({ where: { ownerId: organizador.id, name: "Atlético Ejemplo" } })) ?? (await prisma.club.create({ data: { name: "Atlético Ejemplo", shortName: "AEJ", color: "#C62828", ownerId: organizador.id } }));
    if (!(await prisma.staffInvitation.findFirst({ where: { email: EMAIL_DELEGADO, clubId: otro.id, status: "pending" } }))) {
      await prisma.staffInvitation.create({ data: { email: EMAIL_DELEGADO, clubId: otro.id, role: "director_tecnico", invitedBy: organizador.id, expiresAt: new Date(Date.now() + 7 * 864e5) } });
      log.push("invitación de staff pendiente para el delegado");
    }
  } finally {
    await prisma.$disconnect();
  }
  console.log(log.join("\n"));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
