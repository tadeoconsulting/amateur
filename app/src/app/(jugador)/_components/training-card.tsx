import { timeRange } from "@/_lib/club-training";
import { Chip } from "@/_components/chip";
import { etiqueta14, metadato, titulo3 } from "@/_components/type-styles";
import type { ClubProgress } from "@/_lib/club-progress-client";

const WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** La tarjeta de un entrenamiento del club: lista de Mi club y carrusel de Actividad. `today` es el día de hoy en Perú (AAAA-MM-DD). */
export function TrainingCard({ session: x, today }: { session: ClubProgress["sessions"][number]; today: string }) {
  const d = new Date(`${x.date}T00:00:00Z`);
  const cancelled = x.status === "cancelada";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border-primary bg-surface-alt p-3">
      <span
        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg ${x.date === today ? "bg-surface-secondary text-text-invert" : "bg-btn-regular text-text-primary"}`}
        aria-hidden="true"
      >
        <span className={`${metadato} uppercase`}>{WEEKDAYS_SHORT[d.getUTCDay()]}</span>
        <span className={titulo3}>{d.getUTCDate()}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block ${etiqueta14} ${cancelled ? "text-text-secondary line-through" : "text-text-primary"}`}>{timeRange(x.time, x.durationMin).replace("–", " a ")}</span>
        <span className={`block truncate ${metadato} text-text-secondary`}>
          {x.placeName}
          {x.placeAddress ? ` · ${x.placeAddress}` : ""}
        </span>
      </span>
      {cancelled ? <Chip tone="error">Cancelado</Chip> : x.date === today ? <Chip tone="marca">Hoy</Chip> : null}
    </div>
  );
}
