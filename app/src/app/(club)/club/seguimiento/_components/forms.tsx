"use client";

import { useState } from "react";
import { Sheet } from "@/_components/sheet";
import { Spinner } from "@/_components/spinner";
import { btnOutline, btnSolid, btnText } from "@/_components/button-styles";
import { MAX_DURATION_MIN, MIN_DURATION_MIN, WEEKDAYS, isDate, isDuration, isTime, peruToday, placeError, scheduleDatesError, timeRange } from "@/_lib/club-training";
import { GestionError, gestionRequest, type CategoryOption, type PlaceItem, type ScheduleItem, type SessionItem } from "@/_lib/club-training-client";
import { Label } from "@/_components/label";
import { TextField } from "@/_components/text-field";
import { Picklist } from "@/_components/picklist";
import { DatePicker } from "@/_components/date-picker";
import { Tabs } from "@/_components/tabs";
import { WeekdayPicker } from "@/_components/weekday-picker";


const labelClass = "";
const DURATIONS = [60, 75, 90, 120];

function ErrorLine({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-error/15 px-3 py-2.5 font-body text-base leading-normal text-brand-900">
      {message}
    </p>
  );
}

function DurationField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        Duración (minutos)
      </Label>
      <TextField id={id} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} className="mt-2" aria-describedby={`${id}-help`} />
      <div className="mt-2 flex flex-wrap gap-2">
        {DURATIONS.map((d) => (
          <button key={d} type="button" onClick={() => onChange(String(d))} aria-pressed={value === String(d)} className={`min-h-11 cursor-pointer rounded-lg px-3 font-body text-sm font-semibold  ${value === String(d) ? "bg-surface-secondary text-text-invert" : "border border-border-primary text-text-primary"}`}>
            {d} min
          </button>
        ))}
      </div>
      <p id={`${id}-help`} className="mt-2 font-body text-xs text-text-secondary">
        De {MIN_DURATION_MIN} a {MAX_DURATION_MIN} minutos.
      </p>
    </div>
  );
}

function PlaceSelect({ id, places, value, onChange }: { id: string; places: PlaceItem[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        Lugar
      </Label>
      <Picklist id={id} value={value} onChange={(v) => onChange(v)} className="mt-2">
        {places.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </Picklist>
    </div>
  );
}

function CategorySelect({ id, categories, value, onChange }: { id: string; categories: CategoryOption[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        Categoría
      </Label>
      <Picklist id={id} value={value} onChange={(v) => onChange(v)} className="mt-2">
        <option value="">Todo el club</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Picklist>
    </div>
  );
}

const toDate = (s: string) => (isDate(s) ? new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))) : null);
const fromDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

type DayConfig = { startTime: string; duration: string; placeId: string };

/** Crear (uno o varios días a la vez) o editar (un día) un horario semanal. Es el formulario solo: lo envuelve una hoja. */
function ScheduleForm({ base, schedule, places, categories, onSaved }: { base: string; schedule: ScheduleItem | null; places: PlaceItem[]; categories: CategoryOption[]; onSaved: (message: string) => void }) {
  const [days, setDays] = useState<number[]>(schedule ? [schedule.weekday] : [2]);
  const [custom, setCustom] = useState(false);
  const [startTime, setStartTime] = useState(schedule?.startTime ?? "19:00");
  const [duration, setDuration] = useState(String(schedule?.durationMin ?? 90));
  const [placeId, setPlaceId] = useState(schedule?.placeId ?? places[0]?.id ?? "");
  // El horario de cada día cuando se personaliza; un día sin entrada usa el horario común.
  const [perDay, setPerDay] = useState<Record<number, DayConfig>>({});
  const [categoryId, setCategoryId] = useState(schedule?.categoryId ?? categories[0]?.id ?? "");
  const [startDate, setStartDate] = useState(schedule?.startDate ?? peruToday(new Date()));
  const [endDate, setEndDate] = useState(schedule?.endDate ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sorted = [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d));
  const showCustom = !schedule && custom && sorted.length > 1;
  const configOf = (d: number): DayConfig => (showCustom ? (perDay[d] ?? { startTime, duration, placeId }) : { startTime, duration, placeId });
  const setDay = (d: number, patch: Partial<DayConfig>) => setPerDay((cur) => ({ ...cur, [d]: { ...configOf(d), ...patch } }));

  const dayInvalid = (d: number) => {
    const c = configOf(d);
    return !isTime(c.startTime) || !isDuration(Number(c.duration)) || !c.placeId;
  };
  const datesMessage = scheduleDatesError({ startDate, endDate });
  const invalid = sorted.length === 0 || sorted.some(dayInvalid) || datesMessage !== null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (invalid || busy) return;
    setBusy(true);
    setError("");
    try {
      if (schedule) {
        const c = configOf(sorted[0]);
        await gestionRequest("PATCH", `${base}/horarios/${schedule.id}`, { categoryId: categoryId || null, weekday: sorted[0], startTime: c.startTime, durationMin: Number(c.duration), placeId: c.placeId, startDate, endDate });
      } else {
        const entries = sorted.map((d) => ({ weekday: d, startTime: configOf(d).startTime, durationMin: Number(configOf(d).duration), placeId: configOf(d).placeId }));
        await gestionRequest("POST", `${base}/horarios`, { categoryId: categoryId || null, startDate, endDate, entries });
      }
      onSaved(schedule ? "Horario actualizado" : sorted.length > 1 ? `${sorted.length} horarios creados` : "Horario creado");
    } catch (err) {
      setError(err instanceof GestionError ? err.message : "No se pudo guardar");
      setBusy(false);
    }
  }

  const timeFields = (idPrefix: string, c: DayConfig, set: (patch: Partial<DayConfig>) => void) => (
    <>
      <div>
        <Label htmlFor={`${idPrefix}-time`} className={labelClass}>
          Hora de inicio
        </Label>
        <TextField id={`${idPrefix}-time`} type="time" value={c.startTime} onChange={(e) => set({ startTime: e.target.value })} className="mt-2" />
        {isTime(c.startTime) && isDuration(Number(c.duration)) && <p className="mt-2 font-body text-xs text-text-secondary">Entrenan de {timeRange(c.startTime, Number(c.duration)).replace("–", " a ")}, hora de Lima.</p>}
      </div>
      <DurationField id={`${idPrefix}-duration`} value={c.duration} onChange={(v) => set({ duration: v })} />
      <PlaceSelect id={`${idPrefix}-place`} places={places} value={c.placeId} onChange={(v) => set({ placeId: v })} />
    </>
  );

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div>
        <Label className={labelClass}>{schedule ? "Día de la semana" : "Días de la semana"}</Label>
        <div className="mt-2">
          {schedule ? (
            <Picklist id="sch-weekday" value={String(days[0])} onChange={(v) => setDays([Number(v)])}>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <option key={d} value={d}>
                  {WEEKDAYS[d]}
                </option>
              ))}
            </Picklist>
          ) : (
            <WeekdayPicker value={days} onChange={setDays} label="Días de la semana" />
          )}
        </div>
        {!schedule && sorted.length === 0 && <p className="mt-2 font-body text-xs text-text-secondary">Elige al menos un día.</p>}
      </div>

      {!schedule && sorted.length > 1 && (
        <Tabs
          variant="segmented"
          label="Horario de los días"
          value={custom ? "custom" : "same"}
          onChange={(k) => setCustom(k === "custom")}
          tabs={[
            { key: "same", label: "Mismo horario" },
            { key: "custom", label: "Cada día distinto" },
          ]}
        />
      )}

      {showCustom
        ? sorted.map((d) => (
            <fieldset key={d} className="flex flex-col gap-4 rounded-lg border border-border-primary p-4">
              <legend className="px-2 font-body text-sm font-semibold text-text-primary">{WEEKDAYS[d]}</legend>
              {timeFields(`sch-${d}`, configOf(d), (patch) => setDay(d, patch))}
            </fieldset>
          ))
        : timeFields("sch", { startTime, duration, placeId }, (patch) => {
            if (patch.startTime !== undefined) setStartTime(patch.startTime);
            if (patch.duration !== undefined) setDuration(patch.duration);
            if (patch.placeId !== undefined) setPlaceId(patch.placeId);
          })}

      <CategorySelect id="sch-category" categories={categories} value={categoryId} onChange={setCategoryId} />

      <div>
        <Label htmlFor="sch-start" className={labelClass}>
          Fecha de inicio
        </Label>
        <div className="mt-2">
          <DatePicker value={toDate(startDate)} onChange={(d) => setStartDate(fromDate(d))} placeholder="dd/mm/aaaa" />
        </div>
      </div>
      <div>
        <Label htmlFor="sch-end" className={labelClass}>
          Fecha de fin
        </Label>
        <div className="mt-2">
          <DatePicker value={toDate(endDate)} onChange={(d) => setEndDate(fromDate(d))} placeholder="dd/mm/aaaa" />
        </div>
        <p className="mt-2 font-body text-xs text-text-secondary">{endDate && datesMessage ? datesMessage : "Después de esta fecha el horario ya no genera entrenamientos."}</p>
      </div>

      {schedule && <p className="rounded-lg bg-btn-regular px-3 py-2.5 font-body text-xs text-text-secondary">Al guardar se rehacen las sesiones que todavía no empiezan. Las que ya moviste a mano o tienen asistencia se quedan como están.</p>}
      <ErrorLine message={error} />
      <button type="submit" disabled={invalid || busy} className={`${btnSolid} w-full`}>
        {busy && <Spinner size={16} label="Guardando" />}
        {schedule || sorted.length <= 1 ? "Guardar horario" : `Guardar ${sorted.length} horarios`}
      </button>
    </form>
  );
}

/** La hoja de «Nuevo horario» / «Editar horario» (pestaña Horarios). */
export function ScheduleSheet({ base, schedule, places, categories, onSaved, onClose }: { base: string; schedule: ScheduleItem | null; places: PlaceItem[]; categories: CategoryOption[]; onSaved: (message: string) => void; onClose: () => void }) {
  return (
    <Sheet title={schedule ? "Editar horario" : "Nuevo horario"} onClose={onClose}>
      <ScheduleForm base={base} schedule={schedule} places={places} categories={categories} onSaved={onSaved} />
    </Sheet>
  );
}

/** Crear una sesión suelta o mover y cancelar una existente. */
export function SessionSheet({ base, session, today, places, categories, onSaved, onClose }: { base: string; session: SessionItem | null; today: string; places: PlaceItem[]; categories: CategoryOption[]; onSaved: (message: string) => void; onClose: () => void }) {
  const [date, setDate] = useState(session?.date ?? today);
  const [time, setTime] = useState(session?.time ?? "19:00");
  const [duration, setDuration] = useState(String(session?.durationMin ?? 90));
  const [categoryId, setCategoryId] = useState(session ? (session.categoryId ?? "") : (categories[0]?.id ?? ""));
  const [placeId, setPlaceId] = useState(session?.placeId ?? places[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Un entrenamiento nuevo puede ser de un solo día o repetirse cada semana (eso crea horarios, con días y fecha de fin).
  const [repeat, setRepeat] = useState(false);

  const invalid = !date || !isTime(time) || !isDuration(Number(duration)) || !placeId;
  // El lugar de una sesión existente puede ser uno ya archivado: se muestra aparte para no perderlo.
  const placeOptions = session && !places.some((p) => p.id === session.placeId) ? [{ id: session.placeId, name: session.placeName, address: null, archived: true }, ...places] : places;

  async function run(action: () => Promise<unknown>, message: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      onSaved(message);
    } catch (err) {
      setError(err instanceof GestionError ? err.message : "No se pudo completar la acción");
      setBusy(false);
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (invalid) return;
    if (session) run(() => gestionRequest("PATCH", `${base}/sesiones/${session.id}`, { date, time, durationMin: Number(duration), placeId }), "Entrenamiento actualizado");
    else run(() => gestionRequest("POST", `${base}/sesiones`, { date, time, durationMin: Number(duration), placeId, categoryId: categoryId || null }), "Entrenamiento creado");
  }

  return (
    <Sheet title={session ? "Mover o cancelar" : "Nuevo entrenamiento"} onClose={onClose}>
      {!session && (
        <Tabs
          variant="segmented"
          label="Frecuencia del entrenamiento"
          value={repeat ? "repeat" : "once"}
          onChange={(k) => setRepeat(k === "repeat")}
          tabs={[
            { key: "once", label: "Un día" },
            { key: "repeat", label: "Se repite" },
          ]}
          className="mb-4"
        />
      )}
      {!session && repeat ? (
        <ScheduleForm base={base} schedule={null} places={places} categories={categories} onSaved={onSaved} />
      ) : (
      <form onSubmit={save} className="flex flex-col gap-4">
        {session && (
          <p className="font-body text-sm text-text-secondary">
            {session.categoryName ?? "Todo el club"} · {session.status === "cancelada" ? "cancelado" : "programado"}. Moverlo cambia solo este día; el horario no se toca.
          </p>
        )}
        <div>
          <Label htmlFor="ses-date" className={labelClass}>
            Fecha
          </Label>
          <TextField id="ses-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2" />
        </div>
        <div>
          <Label htmlFor="ses-time" className={labelClass}>
            Hora de inicio
          </Label>
          <TextField id="ses-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-2" />
        </div>
        <DurationField id="ses-duration" value={duration} onChange={setDuration} />
        {!session && <CategorySelect id="ses-category" categories={categories} value={categoryId} onChange={setCategoryId} />}
        <PlaceSelect id="ses-place" places={placeOptions} value={placeId} onChange={setPlaceId} />
        <ErrorLine message={error} />
        <button type="submit" disabled={invalid || busy} className={`${btnSolid} w-full`}>
          {busy && <Spinner size={16} label="Guardando" />}
          {session ? "Guardar cambios" : "Crear entrenamiento"}
        </button>
        {session && (
          <div className="flex flex-col gap-2">
            {session.status === "programada" ? (
              <button type="button" disabled={busy} onClick={() => run(() => gestionRequest("PATCH", `${base}/sesiones/${session.id}`, { status: "cancelada" }), "Entrenamiento cancelado")} className={btnOutline}>
                Cancelar este entrenamiento
              </button>
            ) : (
              <button type="button" disabled={busy} onClick={() => run(() => gestionRequest("PATCH", `${base}/sesiones/${session.id}`, { status: "programada" }), "Entrenamiento restaurado")} className={btnOutline}>
                Restaurar entrenamiento
              </button>
            )}
            {!session.scheduleId &&
              (confirmDelete ? (
                <div className="flex items-center justify-center gap-2">
                  <button type="button" disabled={busy} onClick={() => run(() => gestionRequest("DELETE", `${base}/sesiones/${session.id}`), "Entrenamiento borrado")} className={btnText}>
                    Sí, borrar
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className={btnText}>
                    No
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className={btnText}>
                  Borrar este entrenamiento
                </button>
              ))}
          </div>
        )}
      </form>
      )}
    </Sheet>
  );
}

/** Crear o editar un lugar de entrenamiento. */
export function PlaceSheet({ base, place, onSaved, onClose }: { base: string; place: PlaceItem | null; onSaved: (message: string) => void; onClose: () => void }) {
  const [name, setName] = useState(place?.name ?? "");
  const [address, setAddress] = useState(place?.address ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const invalid = placeError({ name, address }) !== null;

  async function run(action: () => Promise<unknown>, message: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      onSaved(message);
    } catch (err) {
      setError(err instanceof GestionError ? err.message : "No se pudo completar la acción");
      setBusy(false);
    }
  }

  return (
    <Sheet title={place ? "Editar lugar" : "Nuevo lugar"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (invalid) return;
          const body = { name, address };
          if (place) run(() => gestionRequest("PATCH", `${base}/lugares/${place.id}`, body), "Lugar actualizado");
          else run(() => gestionRequest("POST", `${base}/lugares`, body), "Lugar creado");
        }}
        className="flex flex-col gap-4"
      >
        <div>
          <Label htmlFor="place-name" className={labelClass}>
            Nombre del lugar
          </Label>
          <TextField id="place-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} placeholder="Colegio Perú Suizo" className="mt-2" />
        </div>
        <div>
          <Label htmlFor="place-address" className={labelClass}>
            Dirección o referencia (opcional)
          </Label>
          <TextField id="place-address" autoComplete="off" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Av. Brasil, puerta 3" className="mt-2" />
        </div>
        <ErrorLine message={error} />
        <button type="submit" disabled={invalid || busy} className={`${btnSolid} w-full`}>
          {busy && <Spinner size={16} label="Guardando" />}
          Guardar lugar
        </button>
        {place &&
          (confirm ? (
            <div className="flex flex-col items-center gap-1">
              <p className="text-center font-body text-xs text-text-secondary">Si ya tiene entrenamientos se archiva y sus horarios se desactivan. Si no, se borra.</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={busy} onClick={() => run(() => gestionRequest("DELETE", `${base}/lugares/${place.id}`), "Lugar quitado")} className={btnText}>
                  Sí, quitar
                </button>
                <button type="button" onClick={() => setConfirm(false)} className={btnText}>
                  No
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className={btnText}>
              Quitar este lugar
            </button>
          ))}
      </form>
    </Sheet>
  );
}
