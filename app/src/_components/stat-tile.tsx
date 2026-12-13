import { display, etiqueta12, titulo3 } from "./type-styles";

/**
 * Cifra grande con su rótulo (partidos, goles, asistencias): la cifra en el estilo `display` (48 px celular · 60 px escritorio) y el
 * rótulo en la etiqueta de 12 px. `highlight` pinta la cifra en el color de marca (lima en «Cancha»); sin él, en el texto principal.
 * `size="compacto"`: la cifra va en el H3 (20 px), el mismo tamaño que el porcentaje de una tarjeta de asistencia, para filas de tarjetas dentro de una sección; su relleno vertical es de 8 px en celular y 16 px desde 768 px.
 * Es la pieza de los resúmenes de números (perfil del jugador, tarjeta de un club).
 */
export function StatTile({ label, value, highlight = false, size = "grande" }: { label: string; value: number | string; highlight?: boolean; size?: "grande" | "compacto" }) {
  return (
    <div className={`flex flex-col items-center rounded-xl border border-border-primary bg-surface-alt px-2 text-center ${size === "compacto" ? "py-2 md:py-4" : "py-4"}`}>
      <span className={`${size === "compacto" ? titulo3 : display} tabular-nums ${highlight ? "text-brand-700" : "text-text-primary"}`}>{value}</span>
      <span className={`${size === "compacto" ? "mt-1" : "mt-2"} ${etiqueta12} text-text-secondary`}>{label}</span>
    </div>
  );
}
