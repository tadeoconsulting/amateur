"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatSolesAmount, monthName } from "@/_lib/club-fees";
import { countLabel } from "@/_lib/club-training";
import { FeesError, feesRequest } from "@/_lib/club-fees-client";
import { PageSpinner } from "@/_components/spinner";
import { btnSolid } from "@/_components/button-styles";
import { CollectionChart, PercentBars, SERIES, TrendChart, type CollectionPoint, type TrendPoint } from "./charts";
import { Tabs } from "@/_components/tabs";
import { InTabsRow } from "../../../_components/club-section";
import { MonthPicker } from "@/_components/month-picker";

// El dashboard del delegado (especificación 015, entrega 4). Los datos salen de GET /api/clubs/:id/gestion/dashboard.
type Dashboard = {
  month: string;
  currentMonth: string;
  months: string[];
  categories: { id: string; name: string }[];
  categoryId: string | null;
  cobro: { defined: boolean; expected: number; collected: number; percent: number; players: number; paid: number; partial: number; pending: number; free: number; overdue: number; balance: number; series: CollectionPoint[] };
  morosos: { count: number; owed: number; overdue: number; list: { playerId: string; name: string; categoryName: string | null; owed: number; overdue: number; overdueMonths: number }[] };
  asistencia: {
    percent: number | null;
    sessions: number;
    categories: { id: string; name: string; sessions: number; percent: number | null }[];
    lowest: { playerId: string; name: string; categoryName: string | null; presente: number; ausente: number; justificado: number; percent: number | null }[];
    trend: TrendPoint[];
  };
  sesiones: { realizadas: number; canceladas: number; sinMarcar: number; proximas: number };
};

/** Lo que va debajo de las cifras del mes, repartido en tres tabs. */
type Detail = "entrenamientos" | "pagos" | "asistencias";
const DETAILS: { key: Detail; label: string }[] = [
  { key: "entrenamientos", label: "Entrenamientos" },
  { key: "pagos", label: "Pagos" },
  { key: "asistencias", label: "Asistencias" },
];

export function DashboardView({ clubId, onOpenPagos }: { clubId: string; /** Abre el tab Pagos de Gestión. */ onOpenPagos: () => void }) {
  const [month, setMonth] = useState<string | null>(null); // null = el mes en curso
  const [categoryId, setCategoryId] = useState("");
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);
  const [detail, setDetail] = useState<Detail>("entrenamientos");

  useEffect(() => {
    let cancelled = false;
    const q = new URLSearchParams();
    if (month) q.set("mes", month);
    if (categoryId) q.set("categoria", categoryId);
    feesRequest<Dashboard>("GET", `/api/clubs/${clubId}/gestion/dashboard${q.size ? `?${q}` : ""}`)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setError("");
        setReloading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof FeesError ? err.message : "No se pudo cargar el dashboard");
        setReloading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clubId, month, categoryId]);

  const change = (fn: () => void) => {
    setReloading(true);
    fn();
  };

  return (
    <div className="w-full pb-10">
      {/* El mes va en la fila de las pestañas, a la izquierda; mientras carga se ve desactivado («Mes»). */}
      <InTabsRow>
        <MonthPicker
          value={data?.month ?? ""}
          months={data?.months ?? []}
          currentMonth={data?.currentMonth}
          disabled={!data}
          onChange={(m) => change(() => setMonth(m === data?.currentMonth ? null : m))}
        />
      </InTabsRow>
      {error && (
        <div role="alert" className="mx-4 mt-4 rounded-lg bg-error/15 px-3 py-2.5 font-body text-sm text-brand-900">
          {error}
        </div>
      )}
      {!data && !error && <PageSpinner />}

      {data && (
        <div className={`transition-opacity ${reloading ? "opacity-60" : ""}`} aria-busy={reloading}>
          {data.categories.length > 0 && (
            <Tabs
              variant="filters"
              label="Filtrar por categoría"
              value={categoryId}
              onChange={(id) => change(() => setCategoryId(id))}
              tabs={[{ key: "", label: "Todo el club" }, ...data.categories.map((c) => ({ key: c.id, label: c.name }))]}
              className="mt-1 px-4 pb-1"
            />
          )}

          <Summary data={data} />

          <Tabs variant="segmented" label="Detalle del dashboard" value={detail} onChange={setDetail} tabs={DETAILS} className="mx-4 mt-6" />

          {detail === "entrenamientos" && (
            <>
              <Section title="Entrenamientos" subtitle={`En ${monthName(data.month)}`}>
                <dl className="grid grid-cols-2 gap-2">
                  {[
                    ["Realizados", data.sesiones.realizadas],
                    ["Cancelados", data.sesiones.canceladas],
                    ["Sin marcar", data.sesiones.sinMarcar],
                    ["Próximos", data.sesiones.proximas],
                  ].map(([label, value]) => (
                    <div key={label as string} className="rounded-xl bg-btn-regular px-4 py-3">
                      <dt className="font-body text-xs text-text-secondary">{label}</dt>
                      <dd className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                {data.sesiones.sinMarcar > 0 && (
                  <Link href="/club/seguimiento?tab=asistencia" className="mt-2 inline-flex min-h-11 items-center font-body text-sm font-semibold text-text-primary underline">
                    Pasar lista de los pendientes
                  </Link>
                )}
              </Section>
            </>
          )}
          {detail === "pagos" && (
            <>
              <Section title="Cobro por mes" subtitle="Lo recaudado sobre lo esperado de las cuotas de cada mes">
                {!data.cobro.defined ? (
                  <Empty title="Todavía no defines la cuota mensual" text="Con la cuota del club verás aquí cuánto se recauda cada mes.">
                    <button type="button" onClick={onOpenPagos} className={btnSolid}>
                      Ir a Pagos
                    </button>
                  </Empty>
                ) : (
                  <CollectionChart data={data.cobro.series} selected={data.month} />
                )}
              </Section>

              <Section title="Morosos" subtitle="Quién tiene cuotas vencidas, a hoy">
                {data.morosos.count === 0 ? (
                  <p className="font-body text-sm text-text-secondary">{data.cobro.defined ? "Nadie tiene cuotas vencidas." : "Aparecerán cuando definas la cuota y pase un vencimiento."}</p>
                ) : (
                  <>
                    <p className="font-body text-sm text-text-secondary">
                      <strong className="text-text-primary">{countLabel(data.morosos.count, "jugador", "jugadores")}</strong> con {formatSolesAmount(data.morosos.overdue)} vencido
                      {data.morosos.owed > data.morosos.overdue && <> y {formatSolesAmount(data.morosos.owed)} por cobrar en total</>}.
                    </p>
                    <ul className="mt-1">
                      {data.morosos.list.map((m) => (
                        <li key={m.playerId} className="flex items-center justify-between gap-3 border-b border-brand-200 py-3 last:border-0">
                          <span className="min-w-0">
                            <span className="block truncate font-body text-sm font-semibold text-text-primary">{m.name}</span>
                            <span className="block truncate font-body text-xs text-text-secondary">
                              {m.categoryName ? `${m.categoryName} · ` : ""}
                              {countLabel(m.overdueMonths, "mes vencido", "meses vencidos")}
                            </span>
                          </span>
                          <span className="shrink-0 font-body text-sm font-semibold text-text-primary tabular-nums">{formatSolesAmount(m.overdue)}</span>
                        </li>
                      ))}
                    </ul>
                    {data.morosos.count > data.morosos.list.length && <p className="mt-2 font-body text-xs text-text-secondary">Se muestran los {data.morosos.list.length} con mayor deuda.</p>}
                    <button type="button" onClick={onOpenPagos} className="cursor-pointer mt-2 inline-flex min-h-11 items-center font-body text-sm font-semibold text-text-primary underline">
                      Ver pagos
                    </button>
                  </>
                )}
              </Section>
            </>
          )}
          {detail === "asistencias" && (
            <>
              <Section title="Asistencia por semana" subtitle="Promedio de los entrenamientos de cada semana, últimas 12">
                {data.asistencia.trend.every((w) => w.percent === null) ? (
                  <Empty title="Todavía no hay asistencia marcada" text="Cuando pases lista en un entrenamiento verás aquí cómo evoluciona.">
                    <Link href="/club/seguimiento?tab=asistencia" className={btnSolid}>
                      Pasar lista
                    </Link>
                  </Empty>
                ) : (
                  <TrendChart data={data.asistencia.trend} />
                )}
              </Section>


              {data.asistencia.sessions > 0 && (
                <>
                  <Section title="Menor asistencia" subtitle={`Jugadores por debajo del 100% en ${monthName(data.month)}`}>
                    {data.asistencia.lowest.filter((p) => p.percent !== null && p.percent < 100).length === 0 ? (
                      <p className="font-body text-sm text-text-secondary">Todos los que fueron marcados tienen 100% de asistencia.</p>
                    ) : (
                      <PercentBars caption="Jugadores con menor asistencia" rows={data.asistencia.lowest.filter((p) => p.percent !== null && p.percent < 100).map((p) => ({ key: p.playerId, label: p.name, sub: p.categoryName ?? undefined, percent: p.percent, detail: `${countLabel(p.presente, "presente", "presentes")} · ${countLabel(p.ausente, "ausente", "ausentes")}` }))} />
                    )}
                  </Section>
                  <Section title="Asistencia por categoría" subtitle={`Promedio en ${monthName(data.month)}`}>
                    <PercentBars caption="Asistencia por categoría" rows={data.asistencia.categories.map((c) => ({ key: c.id, label: c.name, percent: c.percent, detail: c.sessions > 0 ? countLabel(c.sessions, "entrenamiento", "entrenamientos") : "sin entrenamientos con asistencia" }))} />
                  </Section>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Lo primero: una cifra grande (lo recaudado) y dos más chicas (asistencia y morosos). */
function Summary({ data }: { data: Dashboard }) {
  const { cobro, asistencia, morosos } = data;
  const hasFees = cobro.defined && cobro.expected > 0;
  return (
    <div className="mt-3 flex flex-col gap-2 px-4">
      <section aria-label="Recaudado del mes" className="rounded-xl bg-btn-regular p-4">
        <p className="font-body text-sm text-text-secondary">Recaudado en {monthName(data.month)}</p>
        <p className="font-heading text-5xl md:text-6xl leading-none font-bold text-text-primary tabular-nums">{hasFees ? `${cobro.percent}%` : "Sin cuotas"}</p>
        {hasFees ? (
          <>
            <p className="font-body text-sm text-text-secondary">
              {formatSolesAmount(cobro.collected)} de {formatSolesAmount(cobro.expected)}
              {cobro.balance > 0 && <> · faltan {formatSolesAmount(cobro.balance)}</>}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: "#CDEBDD" }} role="progressbar" aria-valuenow={cobro.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Porcentaje recaudado">
              <div className="h-full rounded-full" style={{ width: `${cobro.percent}%`, background: SERIES }} />
            </div>
            <p className="mt-2 font-body text-xs text-text-secondary">
              {countLabel(cobro.paid, "pagó", "pagaron")} · {countLabel(cobro.partial, "parcial", "parciales")} · {countLabel(cobro.pending, "pendiente", "pendientes")}
              {cobro.free > 0 && <> · {countLabel(cobro.free, "sin cuota", "sin cuota")}</>}
            </p>
          </>
        ) : (
          <p className="font-body text-sm text-text-secondary">{cobro.defined ? "No hay cuotas para cobrar este mes." : "Define la cuota mensual en Pagos para empezar."}</p>
        )}
      </section>
      <div className="grid grid-cols-2 gap-2">
        <section aria-label="Asistencia promedio" className="rounded-xl bg-btn-regular p-4">
          <p className="font-body text-xs text-text-secondary">Asistencia promedio</p>
          <p className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary tabular-nums">{asistencia.percent === null ? "Sin datos" : `${asistencia.percent}%`}</p>
          <p className="font-body text-xs text-text-secondary">{asistencia.sessions === 0 ? "nada marcado este mes" : countLabel(asistencia.sessions, "entrenamiento", "entrenamientos")}</p>
        </section>
        <section aria-label="Morosos" className="rounded-xl bg-btn-regular p-4">
          <p className="font-body text-xs text-text-secondary">Con deuda vencida</p>
          <p className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary tabular-nums">{morosos.count}</p>
          <p className="font-body text-xs text-text-secondary">{morosos.count === 0 ? "nadie por ahora" : `${formatSolesAmount(morosos.overdue)} vencido`}</p>
        </section>
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 px-4" aria-label={title}>
      <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">{title}</h2>
      {subtitle && <p className="mb-2 font-body text-xs text-text-secondary">{subtitle}</p>}
      {children}
    </section>
  );
}

function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-brand-200 p-5 text-center">
      <p className="font-heading text-lg font-bold text-text-primary">{title}</p>
      <p className="mt-1.5 font-body text-sm text-text-secondary">{text}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}
