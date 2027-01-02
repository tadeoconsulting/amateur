"use client";

import { useState } from "react";
import { BackHeader } from "@/_components/back-header";
import { Toast } from "@/_components/toast";
import { Spinner } from "@/_components/spinner";
import { btnSolid } from "@/_components/button-styles";
import { parrafo, parrafoSecundario, titulo2 } from "@/_components/type-styles";
import { PasswordInput } from "@/_components/password-input";
import { PasswordRules } from "@/_components/password-rules";
import { passwordError } from "@/_lib/password-rules";
import { Label } from "@/_components/label";



/** "Cambiar mi contraseña" — la misma pantalla para organizador, club y jugador (POST /api/auth/password). */
export function ChangePasswordForm({ soloCelular = false }: { soloCelular?: boolean } = {}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError("");
    const weak = passwordError(next);
    if (weak) return setError(weak);
    if (next !== confirm) return setError("La confirmación no coincide con la nueva contraseña");

    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo cambiar la contraseña.");
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setToast("Contraseña actualizada.");
    } catch {
      setError("No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full pb-8">
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      <BackHeader soloCelular={soloCelular} />

      <form onSubmit={submit} className="px-4">
        <h2 className={`${titulo2} text-text-primary`}>Cambiar contraseña</h2>
        <p className={`mt-1 ${parrafoSecundario} text-text-secondary`}>
          Si te dieron una contraseña temporal, cámbiala acá por una que solo tú conozcas.
        </p>

        <div className="mt-6 space-y-5">
          {error && (
            <p role="alert" className={`${parrafo} text-red`}>
              {error}
            </p>
          )}

          <div>
            <Label htmlFor="pw-current">Contraseña actual</Label>
            <PasswordInput id="pw-current" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="pw-new">Nueva contraseña</Label>
            <PasswordInput id="pw-new" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            <PasswordRules value={next} className="text-text-secondary" />
          </div>
          <div>
            <Label htmlFor="pw-confirm">Repite la nueva contraseña</Label>
            <PasswordInput id="pw-confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
        </div>

        <button type="submit" disabled={saving || !current || !next || !confirm} className={`${btnSolid} mt-8 w-full`}>
          {saving && <Spinner size={16} label="Guardando" />}
          Cambiar contraseña
        </button>
      </form>
    </div>
  );
}
