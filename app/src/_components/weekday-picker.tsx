"use client";

import { WEEKDAYS } from "@/_lib/club-training";

// De lunes a domingo, como se lee una semana de entrenamientos (0 = domingo, como `Date.getDay()`).
const ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

/**
 * El selector de días de la semana (especificación 022): siete botones de selección múltiple, de lunes a domingo. Muestra las
 * tres primeras letras, pero cada botón lleva el nombre completo para lectores de pantalla. `value` son los días elegidos
 * (0 = domingo … 6 = sábado).
 */
export function WeekdayPicker({ value, onChange, label }: { value: number[]; onChange: (days: number[]) => void; label: string }) {
  const toggle = (day: number) => onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day]);
  return (
    <div role="group" aria-label={label} className="grid grid-cols-7 gap-2">
      {ORDER.map((day) => {
        const on = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-pressed={on}
            aria-label={WEEKDAYS[day]}
            onClick={() => toggle(day)}
            className={`min-h-11 cursor-pointer rounded-lg px-0 font-body text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary ${on ? "bg-surface-secondary text-text-invert" : "border border-border-primary text-text-primary hover:bg-btn-regular"}`}
          >
            {WEEKDAYS[day].slice(0, 3)}
          </button>
        );
      })}
    </div>
  );
}
