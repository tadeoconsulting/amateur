import type { ReactNode } from "react";
import { etiqueta12 } from "./type-styles";

/** Los tonos de un chip: neutro, éxito (verde), aviso (amarillo), error (rojo) y marca (el relleno principal: lima en «Cancha»). */
export type ChipTone = "neutral" | "exito" | "aviso" | "error" | "marca";

const TONES: Record<ChipTone, string> = {
  neutral: "bg-btn-regular text-text-primary",
  exito: "bg-tint-green text-text-primary",
  aviso: "bg-tint-yellow text-text-primary",
  error: "bg-red/20 text-text-primary",
  marca: "bg-surface-secondary text-text-invert",
};

/**
 * Chip: una etiqueta corta con fondo (estado, logro, resultado). Texto de 12 px en la etiqueta seminegrita (`etiqueta12`), igual en
 * celular y escritorio. No es clickeable: para filtrar o elegir se usan los tabs.
 */
export function Chip({ tone = "neutral", children, className = "" }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 ${etiqueta12} ${TONES[tone]} ${className}`}>{children}</span>;
}
