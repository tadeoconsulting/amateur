"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { WEEKDAYS, addDays, peruToday, relativeDayLabel, scheduleRangeLabel, timeRange } from "@/_lib/club-training";
import { GestionError, gestionRequest, type CategoryOption, type PlaceItem, type ScheduleItem, type SessionItem } from "@/_lib/club-training-client";
import { PageSpinner } from "@/_components/spinner";
import { Tabs } from "@/_components/tabs";
import { Toast } from "@/_components/toast";
import { btnSolid } from "@/_components/button-styles";
import { PlaceSheet, ScheduleSheet, SessionSheet } from "./forms";

type Tab = "calendario" | "horarios" | "lugares";
const TABS: { key: Tab; label: string }[] = [
  { key: "calendario", label: "Calendario" },
  { key: "horarios", label: "Horarios" },
  { key: "lugares", label: "Lugares" },
];

type Data = { places: PlaceItem[]; schedules: ScheduleItem[]; sessions: SessionItem[]; categories: CategoryOption[] };

export function SesionesView({ clubId }: { clubId: string }) {
  const base = `/api/clubs/${clubId}/gestion`;
  const today = peruToday(new Date());
  const [tab, setTab] = useState<Tab>("calendario");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [sessionSheet, setSessionSheet] = useState<SessionItem | "new" | null>(null);
  const [scheduleSheet, setScheduleSheet] = useState<ScheduleItem | "new" | null>(null);
  const [placeSheet, setPlaceSheet] = useState<PlaceItem | "new" | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Los lugares y horarios van antes que las sesiones: leer las sesiones genera las que falten de los horarios.
    Promise.all([
      gestionRequest<PlaceItem[]>("GET", `${base}/lugares`),
      gestionRequest<ScheduleItem[]>("GET", `${base}/horarios`),
      gestionRequest<{ sessions: SessionItem[] }>("GET", `${base}/sesiones?desde=${addDays(today, -7)}&hasta=${addDays(today, 28)}`),
      gestionRequest<CategoryOption[]>("GET", `/api/clubs/${clubId}/categories`),
    ])
      .then(([places, schedules, sessions, categories]) => {
        if (cancelled) return;
        setData({ places, schedules, sessions: sessions.sessions, categories: categories.map((c) => ({ id: c.id, name: c.name })) });
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof GestionError ? err.message : "No se pudieron cargar los entrenamientos");
      });
    return () => {
      cancelled = true;
    };
  }, [base, clubId, today, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const dismissToast = useCallback(() => setToast(null), []);
  const saved = (message: string) => {
    setSessionSheet(null);
    setScheduleSheet(null);
    setPlaceSheet(null);
    setToast({ message, tone: "success" });
    reload();
  };

  if (!data && !error) return <PageSpinner />;

  const upcoming = (data?.sessions ?? []).filter((s) => s.date >= today);
  const recent = (data?.sessions ?? []).filter((s) => s.date < today).reverse();
  const noPlaces = !!data && data.places.length === 0;
  // El botón «Nuevo …» de cada pestaña aparece recién cuando ya tiene su primer elemento; antes, el estado vacío trae
  // su propio botón para crearlo.
  const tabHasItems = !!data && (tab === "lugares" ? data.places.length > 0 : tab === "horarios" ? data.schedules.length > 0 : data.sessions.length > 0);

  return (
    <div className="w-full pb-8">
      {toast && <Toast message={toast.message} tone={toast.tone} onDismiss={dismissToast} />}

      {error && (
        <div role="alert" className="mx-4 mt-4 rounded-lg bg-error/15 px-3 py-2.5 font-body text-sm text-brand-900">
          {error}{" "}
          <button onClick={reload} className="font-semibold underline">
            Reintentar
          </button>
        </div>
      )}

      {data && (
        <>
          <Tabs variant="segmented" label="Sesiones" value={tab} onChange={setTab} tabs={TABS} className="mx-4 mt-4" />

          {/* «Nuevo …» va dentro de la sección, bajo las pestañas, y solo cuando ya tiene su primer elemento. */}
          {tabHasItems && (
            <div className="mx-4 mt-4 flex justify-end">
              <button
                onClick={() => (tab === "horarios" ? setScheduleSheet("new") : tab === "lugares" ? setPlaceSheet("new") : setSessionSheet("new"))}
                disabled={noPlaces && tab !== "lugares"}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-border-primary px-3 font-body text-base font-bold text-text-primary hover:bg-btn-regular disabled:cursor-not-allowed disabled:opacity-40"
              >
                {tab === "horarios" ? "Nuevo horario" : tab === "lugares" ? "Nuevo lugar" : "Nuevo entrenamiento"}
              </button>
            </div>
          )}

          {noPlaces && tab !== "lugares" && (
            <EmptyCard
              className="mx-4"
              title="Primero, dónde entrenan"
              text="Agrega al menos un lugar (por ejemplo, Colegio Perú Suizo) para crear horarios y entrenamientos."
              action="Agregar lugar"
              onAction={() => setPlaceSheet("new")}
            />
          )}

          {tab === "calendario" && !noPlaces && (
            <div className="px-4">
              {data.schedules.length === 0 && data.sessions.length === 0 && (
                <EmptyCard
                  title="Todavía no hay entrenamientos"
                  text="Define tu horario semanal (por ejemplo, martes y jueves a las 19:00) y los entrenamientos se crean solos."
                  action="Definir horario"
                  onAction={() => { setTab("horarios"); setScheduleSheet("new"); }}
                />
              )}
              {/* Con horarios pero sin entrenamientos en estos días: el botón de arriba no está, así que el vacío lo ofrece. */}
              {data.schedules.length > 0 && data.sessions.length === 0 && (
                <EmptyCard
                  title="Todavía no hay entrenamientos"
                  text="Tus horarios crean los próximos entrenamientos solos. Si necesitas uno suelto, agrégalo."
                  action="Nuevo entrenamiento"
                  onAction={() => setSessionSheet("new")}
                />
              )}
              <SessionGroup title="Próximos" sessions={upcoming} today={today} onOpen={setSessionSheet} />
              <SessionGroup title="Últimos 7 días" sessions={recent} today={today} onOpen={setSessionSheet} />
            </div>
          )}

          {tab === "horarios" && !noPlaces && data.schedules.length === 0 && (
            <EmptyCard
              className="mx-4"
              title="Todavía no hay horarios"
              text="Define tu horario semanal (por ejemplo, martes y jueves a las 19:00) y los entrenamientos se crean solos."
              action="Definir horario"
              onAction={() => setScheduleSheet("new")}
            />
          )}

          {tab === "horarios" && !noPlaces && data.schedules.length > 0 && (
            <ul className="mt-2 px-4">
              {data.schedules.map((s) => (
                <li key={s.id} className="border-b border-brand-200 last:border-0">
                  <button onClick={() => setScheduleSheet(s)} className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left">
                    <span className="min-w-0">
                      <span className="block font-body text-sm font-semibold text-text-primary">
                        {WEEKDAYS[s.weekday]} · {timeRange(s.startTime, s.durationMin).replace("–", " a ")}
                      </span>
                      <span className="block truncate font-body text-xs text-text-secondary">
                        {s.categoryName ?? "Todo el club"} · {s.placeName}
                      </span>
                      <span className="block font-body text-xs text-text-secondary">{scheduleRangeLabel(s.startDate, s.endDate)}</span>
                    </span>
                    <span className="shrink-0 font-body text-xs text-text-secondary underline">Editar</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {tab === "lugares" && noPlaces && (
            <EmptyCard
              className="mx-4"
              title="Todavía no hay lugares"
              text="Agrega dónde entrena el club (por ejemplo, Colegio Perú Suizo, con su dirección) para usarlo en los horarios y entrenamientos."
              action="Agregar lugar"
              onAction={() => setPlaceSheet("new")}
            />
          )}

          {tab === "lugares" && !noPlaces && (
            <ul className="mt-2 px-4">
              {data.places.map((p) => (
                <li key={p.id} className="border-b border-brand-200 last:border-0">
                  <button onClick={() => setPlaceSheet(p)} className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left">
                    <span className="min-w-0">
                      <span className="block truncate font-body text-sm font-semibold text-text-primary">{p.name}</span>
                      {p.address && <span className="block truncate font-body text-xs text-text-secondary">{p.address}</span>}
                    </span>
                    <span className="shrink-0 font-body text-xs text-text-secondary underline">Editar</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {data && sessionSheet && (
        <SessionSheet base={base} session={sessionSheet === "new" ? null : sessionSheet} today={today} places={data.places} categories={data.categories} onSaved={saved} onClose={() => setSessionSheet(null)} />
      )}
      {data && scheduleSheet && (
        <ScheduleSheet base={base} schedule={scheduleSheet === "new" ? null : scheduleSheet} places={data.places} categories={data.categories} onSaved={saved} onClose={() => setScheduleSheet(null)} />
      )}
      {data && placeSheet && <PlaceSheet base={base} place={placeSheet === "new" ? null : placeSheet} onSaved={saved} onClose={() => setPlaceSheet(null)} />}
    </div>
  );
}

/** Estado vacío de las pestañas de Sesiones: título, explicación y la acción para empezar. Igual en Calendario, Horarios y Lugares. */
function EmptyCard({ title, text, action, onAction, className = "" }: { title: string; text: string; action: string; onAction: () => void; className?: string }) {
  return (
    <div className={`mt-4 rounded-xl border border-brand-200 p-5 text-center ${className}`.trim()}>
      <p className="font-heading text-lg font-bold text-text-primary">{title}</p>
      <p className="mt-1.5 font-body text-sm text-text-secondary">{text}</p>
      <button onClick={onAction} className={`${btnSolid} mt-4`}>
        {action}
      </button>
    </div>
  );
}

function SessionGroup({ title, sessions, today, onOpen }: { title: string; sessions: SessionItem[]; today: string; onOpen: (s: SessionItem) => void }) {
  if (sessions.length === 0) return null;
  const days = [...new Set(sessions.map((s) => s.date))];
  return (
    <section className="mt-4" aria-label={title}>
      <h2 className="font-heading text-base font-bold leading-snug text-text-secondary">{title}</h2>
      {days.map((day) => (
        <div key={day} className="mt-3">
          <h3 className="font-heading text-xl font-bold leading-snug text-text-primary">{relativeDayLabel(day, today)}</h3>
          <ul className="mt-1">
            {sessions
              .filter((s) => s.date === day)
              .map((s) => (
                <li key={s.id} className="flex items-center gap-2 border-b border-brand-200 last:border-0">
                  <button onClick={() => onOpen(s)} className="flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col justify-center py-2 text-left" aria-label={`Mover o cancelar el entrenamiento de ${s.categoryName ?? "todo el club"} a las ${s.time}`}>
                    <span className={`block font-body text-sm font-semibold  ${s.status === "cancelada" ? "text-text-secondary line-through" : "text-text-primary"}`}>
                      {timeRange(s.time, s.durationMin).replace("–", " a ")} · {s.categoryName ?? "Todo el club"}
                    </span>
                    <span className="block truncate font-body text-xs text-text-secondary">
                      {s.placeName}
                      {s.status === "cancelada" ? " · cancelado" : s.marked > 0 ? ` · ${s.marked} de ${s.rosterSize} marcados` : ""}
                    </span>
                  </button>
                  {s.canMark && (
                    <Link href={`/club/seguimiento/asistencia/${s.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-border-primary px-3 font-body text-base font-bold text-text-primary hover:bg-btn-regular">
                      Pasar lista
                    </Link>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
