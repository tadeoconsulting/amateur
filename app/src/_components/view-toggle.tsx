"use client";

import type { ReactNode } from "react";

/** Una opción del selector de vista: `label` es su nombre para los lectores de pantalla y el `title` (el texto que sale al apoyar el cursor). */
export type ViewToggleOption<K extends string = string> = { key: K; label: string; icon: ReactNode; disabled?: boolean };

/**
 * Selector de vista con íconos: un par (o más) de botones cuadrados de 44 × 44 px unidos en una sola pieza con borde, para
 * cambiar CÓMO se ve el mismo contenido (cuadrícula o lista), no qué sección se ve. Va en la fila de pestañas, junto a las
 * acciones de la pantalla («Acciones», «Compartir»).
 *
 * Estados de cada botón:
 * - **default**: ícono en tinta sobre fondo transparente.
 * - **hover**: fondo `btn-regular`.
 * - **active** (mientras se presiona): fondo `brand-200`.
 * - **selected** (`aria-pressed`): fondo lima (`surface-secondary`) y el ícono en `text-invert`, igual que una pestaña activa.
 * - **focus** (teclado): contorno de 2 px dentro del botón.
 * - **disabled**: 40 % de opacidad y sin cursor de clic.
 *
 * Es un interruptor de botones (`aria-pressed`), no tabs: no controla un panel propio, solo cambia la vista del contenido.
 */
export function ViewToggle<K extends string>({
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  /** El nombre del conjunto, para los lectores de pantalla («Vista de los partidos»). */
  label: string;
  value: K;
  onChange: (key: K) => void;
  options: ViewToggleOption<K>[];
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`inline-flex shrink-0 overflow-hidden rounded-lg border border-border-primary ${className}`.trim()}>
      {options.map((o, i) => {
        const selected = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={selected}
            aria-label={o.label}
            title={o.label}
            disabled={o.disabled}
            onClick={() => onChange(o.key)}
            className={`inline-flex size-11 cursor-pointer items-center justify-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-primary disabled:cursor-not-allowed disabled:opacity-40 ${
              i > 0 ? "border-l border-border-primary" : ""
            } ${selected ? "bg-surface-secondary text-text-invert hover:bg-brand-700" : "text-text-primary hover:bg-btn-regular active:bg-brand-200"}`}
          >
            {o.icon}
          </button>
        );
      })}
    </div>
  );
}

/** Cuadrícula: cuatro cuadrados redondeados. */
export function GridIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <rect x="2" y="2" width="7" height="7" rx="2" />
      <rect x="11" y="2" width="7" height="7" rx="2" />
      <rect x="2" y="11" width="7" height="7" rx="2" />
      <rect x="11" y="11" width="7" height="7" rx="2" />
    </svg>
  );
}

/** Lista: dos franjas. */
export function ListIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <rect x="2" y="3" width="16" height="6" rx="1.5" />
      <rect x="2" y="11" width="16" height="6" rx="1.5" />
    </svg>
  );
}
