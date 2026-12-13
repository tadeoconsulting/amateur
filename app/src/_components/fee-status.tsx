import type { FeeStatus } from "@/_lib/club-fees";
import { Chip, type ChipTone } from "./chip";

const CONFIG: Record<FeeStatus | "vencido", { label: string; tone: ChipTone }> = {
  pagado: { label: "Pagado", tone: "exito" },
  parcial: { label: "Parcial", tone: "aviso" },
  pendiente: { label: "Pendiente", tone: "neutral" },
  vencido: { label: "Vencido", tone: "error" },
  sin_cuota: { label: "Sin cuota", tone: "neutral" },
};

/** El estado de un mes. Un mes con saldo que ya venció se muestra como "Vencido" (si es parcial, lo aclara el saldo). */
export function FeeStatusChip({ status, overdue }: { status: FeeStatus; overdue: boolean }) {
  const c = CONFIG[overdue ? "vencido" : status];
  return <Chip tone={c.tone}>{c.label}</Chip>;
}
