import { display, etiqueta12 } from "./type-styles";

/**
 * Cifra grande con su rótulo (partidos, goles, asistencias): la cifra en el estilo `display` (48 px celular · 60 px escritorio) y el
 * rótulo en la etiqueta de 12 px. `highlight` pinta la cifra en el color de marca (lima en «Cancha»); sin él, en el texto principal.
 * Es la pieza de los resúmenes de números (perfil del jugador, tarjeta de un club).
 */
export function StatTile({ label, value, highlight = false }: { label: string; value: number | string; highlight?: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-border-primary bg-surface-alt px-2 py-4 text-center">
      <span className={`${display} tabular-nums ${highlight ? "text-brand-700" : "text-text-primary"}`}>{value}</span>
      <span className={`mt-2 ${etiqueta12} text-text-secondary`}>{label}</span>
    </div>
  );
}
