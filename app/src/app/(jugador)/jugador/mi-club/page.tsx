"use client";

import { useState } from "react";
import Link from "next/link";
import { formatSolesAmount, monthLabel } from "@/_lib/club-fees";
import { dayLabel, peruToday, type AttendanceStatus } from "@/_lib/club-training";
import { useClubProgress, type ClubProgress } from "@/_lib/club-progress-client";
import { useApi } from "@/_lib/use-api";
import { getUser } from "@/_lib/api";
import { useAuth } from "@/lib/auth-context";
import { TrainingCard } from "../../_components/training-card";
import { ClubSwitcher } from "../../_components/club-switcher";
import { FeeStatusChip } from "@/_components/fee-status";
import { PageSpinner } from "@/_components/spinner";
import { Tabs } from "@/_components/tabs";
import { Chip, type ChipTone } from "@/_components/chip";
import { StatTile } from "@/_components/stat-tile";
import { etiqueta14, metadato, parrafoSecundario, titulo2, titulo3, tituloPaginaDelegado } from "@/_components/type-styles";

const ATTENDANCE: Record<AttendanceStatus | "none", { label: string; tone: ChipTone }> = {
  presente: { label: "Presente", tone: "exito" },
  ausente: { label: "Ausente", tone: "error" },
  justificado: { label: "Justificado", tone: "aviso" },
  none: { label: "Sin registrar", tone: "neutral" },
};

type SeccionClub = "entrenamientos" | "asistencias" | "pagos";
type FiltroEntrenamientos = "todos" | "actual" | "siguiente";
const FILTROS: Record<FiltroEntrenamientos, string> = { todos: "Todos", actual: "Mes actual", siguiente: "Mes siguiente" };
/** "2026-12" → "2027-01". */
const addMonth = (month: string) => {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
};
const SECCIONES: { key: SeccionClub; label: string }[] = [
  { key: "entrenamientos", label: "Entrenamientos" },
  { key: "asistencias", label: "Asistencias" },
  { key: "pagos", label: "Mis pagos" },
];

export default function JugadorMiClubPage() {
  const { user, loading } = useAuth();
  if (loading || !user) return <PageSpinner />;
  // `key` remonta si cambia el usuario (mismo patrón que Actividad).
  return <MiClubLoader key={user.id} userId={user.id} />;
}

/** Carga al jugador (sus clubes y con cuál sale hoy) y su progreso en cada club; muestra el del club activo. */
function MiClubLoader({ userId }: { userId: string }) {
  const { data: me, loading: loadingMe, refetch } = useApi(() => getUser(userId));
  const { clubs, error, loading: loadingProgress } = useClubProgress();
  const playerClubs = (me?.playerProfiles ?? []).flatMap((p) => (p.club ? [p.club] : []));
  const activeClub = playerClubs.find((c) => c.id === me?.activeClubId) ?? playerClubs[0] ?? null;
  const progress = clubs?.find((c) => c.club.id === activeClub?.id) ?? clubs?.[0] ?? null;
  const loading = (loadingMe && !me) || loadingProgress;

  return (
    <div className="w-full pb-8">
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <div className="flex items-center gap-1">
          <span
            aria-hidden="true"
            className="block size-5 bg-current text-text-primary"
            style={{
              maskImage: "url(/icons/jugador-nav/club.svg)",
              WebkitMaskImage: "url(/icons/jugador-nav/club.svg)",
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          />
          <h1 className={`${tituloPaginaDelegado} text-text-primary`}>Club</h1>
        </div>
        {/* El selector de club solo aparece con más de un club (el mismo de Actividad: cambia el club con el que sale hoy). */}
        {activeClub && playerClubs.length > 1 && <ClubSwitcher userId={userId} clubs={playerClubs} activeClubId={activeClub.id} onSwitched={refetch} />}
      </div>

      {loading && <PageSpinner />}
      {error && (
        <p role="alert" className={`mx-4 mt-4 rounded-lg bg-red/20 px-4 py-3 ${parrafoSecundario} text-text-primary`}>
          {error}
        </p>
      )}

      {!loading && !progress && !error && (
        <div className="px-6 pt-20 text-center">
          <h2 className={`${titulo2} text-text-primary`}>Todavía no estás en un club</h2>
          <p className={`mt-2 ${parrafoSecundario} text-text-secondary`}>Cuando te unas a un equipo verás aquí tus entrenamientos, tu asistencia y tus pagos.</p>
          <Link href="/jugador/equipos" className={`mt-4 inline-block ${etiqueta14} text-text-primary underline`}>
            Ir a Mis Equipos
          </Link>
        </div>
      )}

      {progress && <ClubDetail key={progress.club.id} progress={progress} />}
    </div>
  );
}

function ClubDetail({ progress }: { progress: ClubProgress }) {
  const [tab, setTab] = useState<SeccionClub>("entrenamientos");
  const [filterChosen, setFilterChosen] = useState<FiltroEntrenamientos | null>(null);
  const today = peruToday(new Date());
  const { attendance: att, payments: pay } = progress;
  // Entrenamientos: Todos / Mes actual / Mes siguiente. Un filtro sin entrenamientos no aparece, y si ninguno recorta la lista
  // (todo cae en un solo mes) la barra tampoco.
  const thisMonth = today.slice(0, 7);
  const nextMonth = addMonth(thisMonth);
  const inFilter = (f: FiltroEntrenamientos, date: string) => f === "todos" || date.slice(0, 7) === (f === "actual" ? thisMonth : nextMonth);
  const filterItems = (["todos", "actual", "siguiente"] as const)
    .map((f) => ({ key: f, label: FILTROS[f], count: progress.sessions.filter((x) => inFilter(f, x.date)).length }))
    .filter((f) => f.count > 0);
  const showFilters = filterItems.some((f) => f.count < progress.sessions.length);
  const defaultFilter = filterItems.find((f) => f.key === "actual") ?? filterItems[0];
  const filter = filterItems.find((f) => f.key === filterChosen) ?? defaultFilter;
  const shown = showFilters && filter ? progress.sessions.filter((x) => inFilter(filter.key, x.date)) : progress.sessions;

  return (
    <>
      {/* Secciones del club: nivel principal de la pantalla (`sections`); el selector de club de arriba es un filtro. */}
      <Tabs label="Secciones de Mi club" tabs={SECCIONES} value={tab} onChange={setTab} className="mt-4 px-4" />

      {tab === "entrenamientos" && (
      <section className="mt-4 px-4" aria-labelledby="mc-sessions">
        <h2 id="mc-sessions" className={`${titulo2} text-text-primary`}>
          Próximos entrenamientos
        </h2>
        {progress.sessions.length === 0 ? (
          <p className={`mt-2 ${parrafoSecundario} text-text-secondary`}>Tu club todavía no programó entrenamientos para las próximas semanas.</p>
        ) : (
          <>
            {showFilters && filter && (
              <Tabs variant="filters" label="Filtrar entrenamientos" value={filter.key} onChange={setFilterChosen} tabs={filterItems.map(({ key, label }) => ({ key, label }))} className="mt-3" />
            )}
            <ul className="mt-3 flex flex-col gap-2">
              {shown.map((x) => (
                <li key={x.id}>
                  <TrainingCard session={x} today={today} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      )}

      {tab === "asistencias" && (
      <section className="mt-4 px-4" aria-labelledby="mc-attendance">
        <h2 id="mc-attendance" className={`${titulo2} text-text-primary`}>
          Mi asistencia
        </h2>
        <div className="mt-2 rounded-xl border border-border-primary bg-surface-alt p-4">
          <p className="flex flex-wrap items-baseline gap-2">
            <span className={`${titulo3} text-brand-700`}>{att.percent === null ? "Sin datos" : `${att.percent}%`}</span>
            <span className={`${parrafoSecundario} text-text-secondary`}>(Últimos {att.windowDays} días)</span>
          </p>
          {att.percent !== null && (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-200" role="progressbar" aria-valuenow={att.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Mi asistencia">
              <div className={`h-full rounded-full ${att.percent < 50 ? "bg-red" : "bg-verification"}`} style={{ width: `${att.percent}%` }} />
            </div>
          )}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <StatTile size="compacto" label="Presentes" value={att.presente} highlight />
          <StatTile size="compacto" label="Ausentes" value={att.ausente} />
          <StatTile size="compacto" label="Justificados" value={att.justificado} />
        </div>
        <p className={`mt-2 ${metadato} text-text-secondary`}>Las faltas justificadas no restan.</p>
        {att.recent.length > 0 && (
          <ul className="mt-2">
            {att.recent.map((r) => {
              const c = ATTENDANCE[r.status ?? "none"];
              return (
                <li key={`${r.date}-${r.time}-${r.categoryName}`} className="flex items-center justify-between gap-3 border-b border-brand-200 py-3 last:border-0">
                  <span className={`${etiqueta14} text-text-primary`}>{dayLabel(r.date)}</span>
                  <Chip tone={c.tone}>{c.label}</Chip>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      )}

      {tab === "pagos" && (
      <section className="mt-4 px-4" aria-labelledby="mc-payments">
        <h2 id="mc-payments" className={`${titulo2} text-text-primary`}>
          Mis pagos
        </h2>
        {!pay.defined ? (
          <p className={`mt-2 ${parrafoSecundario} text-text-secondary`}>Tu club todavía no registra cuotas mensuales.</p>
        ) : (
          <>
            <div className="mt-2 rounded-xl border border-border-primary bg-surface-alt p-4">
              {pay.owed > 0 ? (
                <>
                  <p className="flex flex-wrap items-baseline gap-2">
                    <span className={`${titulo3} text-text-primary`}>{formatSolesAmount(pay.owed)}</span>
                    <span className={`${parrafoSecundario} text-text-secondary`}>(Deuda actual)</span>
                  </p>
                </>
              ) : (
                <>
                  <p className={`${parrafoSecundario} text-text-secondary`}>Estado</p>
                  <p className={`${titulo2} text-text-primary`}>Estás al día</p>
                </>
              )}
              {pay.dueMonths > 0 && (
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-200" role="progressbar" aria-valuenow={pay.paidMonths} aria-valuemin={0} aria-valuemax={pay.dueMonths} aria-label="Meses pagados">
                    <div className="h-full rounded-full bg-verification" style={{ width: `${Math.round((pay.paidMonths / pay.dueMonths) * 100)}%` }} />
                  </div>
                  <p className={`shrink-0 ${metadato} text-text-secondary`}>
                    Pagado: {pay.paidMonths} de {pay.dueMonths}
                  </p>
                </div>
              )}
            </div>
            <ul className="mt-2">
              {pay.months.map((m) => (
                <li key={m.month} className="flex items-center justify-between gap-3 border-b border-brand-200 py-3 last:border-0">
                  <span className="min-w-0">
                    <span className={`block ${etiqueta14} text-text-primary`}>{monthLabel(m.month)}</span>
                    <span className={`block ${metadato} text-text-secondary`}>
                      {m.status === "sin_cuota" ? "Sin cuota" : `Cuota ${formatSolesAmount(m.amount)}`}
                      {m.status === "pagado" && m.lastPaidAt ? ` · pagado el ${m.lastPaidAt.slice(8)}/${m.lastPaidAt.slice(5, 7)}` : ""}
                      {m.status === "parcial" ? ` · falta ${formatSolesAmount(m.balance)}` : ""}
                      {m.status === "pendiente" ? ` · debes ${formatSolesAmount(m.balance)}` : ""}
                    </span>
                  </span>
                  <FeeStatusChip status={m.status} overdue={m.overdue} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      )}
    </>
  );
}
