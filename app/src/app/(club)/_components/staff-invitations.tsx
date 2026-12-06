"use client";

import { useState } from "react";
import { useApi } from "@/_lib/use-api";
import { notifyChanged } from "@/_lib/notifications-changed";
import type { StaffRole } from "@/_lib/types";
import { ClubCrest } from "@/_components/club-crest";

export const staffRoleLabels: Record<StaffRole, string> = {
  delegado: "Delegado",
  asistente: "Asistente",
  director_tecnico: "DT",
};

interface StaffInvitationRow {
  token: string;
  role: StaffRole;
  invitedBy: string;
  club: { id: string; name: string; shortName: string; color: string | null };
}

/**
 * Invitaciones de staff (DT, delegado, asistente) dirigidas al correo de quien tiene la sesión. Se muestran en Equipo y en
 * Notificaciones (la campana), y se aceptan o rechazan ahí mismo.
 * Van al club que diga la invitación, no necesariamente al que se está viendo acá — por eso no
 * depende del `clubId` de la página, solo de la sesión.
 */
export function StaffInvitations({ onJoined, title = "Invitaciones", className = "mt-4 px-4" }: { onJoined?: () => void; title?: string; className?: string }) {
  const { data: invitations, refetch } = useApi<StaffInvitationRow[]>(() =>
    fetch("/api/staff-invitations/mine").then((r) => (r.ok ? r.json() : []))
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function respond(inv: StaffInvitationRow, action: "accept" | "decline") {
    setBusy(inv.token);
    setError("");
    try {
      const res = await fetch(`/api/staff-invitations/${inv.token}/${action}`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo completar la acción");
        return;
      }
      refetch();
      notifyChanged();
      if (action === "accept") onJoined?.();
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
    } finally {
      setBusy(null);
    }
  }

  if (!invitations || invitations.length === 0) return null;

  return (
    <div className={className}>
      <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">{title}</h2>
      <div className="mt-2 space-y-2">
        {invitations.map((inv) => (
          <div key={inv.token} className="rounded-lg border border-brand-200 bg-btn-regular px-4 py-3">
            <div className="flex items-center gap-3">
              <ClubCrest club={inv.club} size="h-10 w-10" textSize="text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {inv.club.name} te invitó como {staffRoleLabels[inv.role] ?? inv.role}
                </p>
                <p className="truncate text-xs text-text-secondary">Invitó {inv.invitedBy}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => respond(inv, "accept")}
                disabled={busy === inv.token}
                className="flex-1 cursor-pointer rounded-lg bg-surface-secondary py-2 text-sm font-semibold text-text-invert disabled:opacity-50"
              >
                Aceptar
              </button>
              <button
                onClick={() => respond(inv, "decline")}
                disabled={busy === inv.token}
                className="flex-1 cursor-pointer rounded-lg border border-border-primary py-2 text-sm font-semibold text-text-primary disabled:opacity-50"
              >
                Rechazar
              </button>
            </div>
          </div>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
