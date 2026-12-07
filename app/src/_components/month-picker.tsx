"use client";

import { useEffect, useRef, useState } from "react";
import { picklistLeftPanelClass } from "./field-styles";
import { CalendarIcon } from "./picklist-icons";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

/** "2026-12" → "Dic. 2026": siempre las tres primeras letras del mes, con punto, y el año. */
export function monthPickerLabel(month: string): string {
  const name = MESES[Number(month.slice(5, 7)) - 1];
  return name ? `${name}. ${month.slice(0, 4)}` : month;
}

/**
 * Selector de mes: un botón con el ícono de calendario y el mes («Dic. 2026») que, al tocarlo, abre un panel con el año
 * (‹ 2026 ›) y los doce meses para elegir. Es el filtro de mes de las pantallas de Inicio del delegado (Dashboard y Pagos).
 *
 * - `value` y `months` son meses «AAAA-MM». Solo se pueden elegir los de `months` (los que tienen datos); los demás se ven
 *   desactivados, y las flechas del año se desactivan si no hay meses en ese año.
 * - `currentMonth` marca el mes de hoy con un borde, para ubicarlo.
 * - Cierra con Escape, al elegir un mes o al tocar fuera.
 *
 * Estados del botón: default (borde y texto en tinta), hover (fondo `btn-regular`), abierto (fondo `btn-regular`), focus de
 * teclado (contorno de 2 px) y disabled (40 % de opacidad). En el panel, cada mes tiene default, hover, seleccionado (lima),
 * mes de hoy (borde) y desactivado (40 %).
 */
export function MonthPicker({
  value,
  months,
  currentMonth,
  onChange,
  disabled = false,
  label = "Elegir mes",
  className = "",
}: {
  /** El mes elegido («AAAA-MM»), o «» mientras carga (el botón dice «Mes»). */
  value: string;
  months: string[];
  currentMonth?: string;
  onChange: (month: string) => void;
  disabled?: boolean;
  /** El nombre del selector para los lectores de pantalla. */
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => Number(value.slice(0, 4)) || 0);
  const text = value ? monthPickerLabel(value) : "Mes";
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const available = new Set(months);
  const years = [...new Set(months.map((m) => Number(m.slice(0, 4))))];
  const hasPrev = years.some((y) => y < year);
  const hasNext = years.some((y) => y > year);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (disabled) return;
    // Al abrir, el panel muestra el año del mes elegido.
    if (!open) setYear(Number(value.slice(0, 4)));
    setOpen(!open);
  }

  function pick(month: string) {
    setOpen(false);
    triggerRef.current?.focus();
    if (month !== value) onChange(month);
  }

  const arrow = "flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-primary transition-colors hover:bg-btn-regular focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-primary disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        disabled={disabled}
        onClick={toggle}
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border-primary px-3 font-body text-sm font-semibold text-text-primary transition-colors hover:bg-btn-regular focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${open ? "bg-btn-regular" : ""}`}
      >
        <CalendarIcon />
        {text}
      </button>

      {open && (
        <div role="dialog" aria-label={label} className={picklistLeftPanelClass}>
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setYear(year - 1)} disabled={!hasPrev} aria-label="Año anterior" className={arrow}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="rotate-180" aria-hidden="true">
                <path d="M7.5 4L13.5 10L7.5 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p className="font-heading text-lg font-bold text-text-primary" aria-live="polite">
              {year}
            </p>
            <button type="button" onClick={() => setYear(year + 1)} disabled={!hasNext} aria-label="Año siguiente" className={arrow}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M7.5 4L13.5 10L7.5 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {MESES.map((name, i) => {
              const month = `${year}-${String(i + 1).padStart(2, "0")}`;
              const enabled = available.has(month);
              const selected = month === value;
              return (
                <button
                  key={month}
                  type="button"
                  disabled={!enabled}
                  aria-pressed={selected}
                  onClick={() => pick(month)}
                  className={`min-h-11 cursor-pointer rounded-md font-body text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-primary disabled:cursor-not-allowed disabled:opacity-40 ${
                    selected ? "bg-surface-secondary text-text-invert hover:bg-brand-700" : "text-text-primary enabled:hover:bg-btn-regular"
                  } ${month === currentMonth && !selected ? "border border-border-primary" : ""}`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
