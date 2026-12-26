"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { safeInternalPath } from "@/_lib/safe-next";
import { PasswordInput } from "@/_components/password-input";
import { TextField } from "@/_components/text-field";
import { BrandLogo } from "@/_components/brand-logo";
import { btnSolid } from "@/_components/button-styles";

export function AdminLoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Solo se vuelve a una página del panel; cualquier otro destino se ignora.
  const target = (() => {
    const path = safeInternalPath(next, "/admin");
    return path === "/admin" || path.startsWith("/admin/") ? path : "/admin";
  })();

  // Quien ya tiene sesión de administrador entra directo.
  useEffect(() => {
    if (!loading && user?.roles.includes("ADMIN")) router.replace(target);
  }, [loading, user, router, target]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "No se pudo iniciar sesión");
        return;
      }
      await refresh();
      router.push(target);
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh items-end justify-center bg-brand-900 md:items-center md:p-6">
      {/* Foto de fondo a pantalla completa (diseño de Figma «Ingreso»). El formulario va en un panel oscuro translúcido:
          en el celular, pegado abajo sobre el degradado de la imagen «imagen mobile» (24 px de margen interno y respeto del área segura); desde 768 px, centrado. */}
      <Image src="/brand/admin-login-mobile.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-top md:hidden" />
      <Image src="/brand/admin-login.jpg" alt="" fill sizes="(min-width: 768px) 100vw, 1px" className="hidden object-cover md:block" />
      <div className="relative w-full px-6 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] md:max-w-[440px] md:rounded-3xl md:bg-brand-900/70 md:p-10 md:backdrop-blur-sm">
        <div className="w-full">
          <BrandLogo tono="blanco" grande />
          <h1 className="mt-6 font-heading text-4xl font-bold leading-tight text-brand-100">Administrador</h1>
          <p className="mt-1 font-body text-sm text-brand-100">Gestión de la plataforma.</p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-3">
            <TextField type="email" placeholder="Correo electrónico" aria-label="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
            <PasswordInput placeholder="Contraseña" aria-label="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required maxLength={72} autoComplete="current-password" />
            {error && (
              <p role="alert" className="rounded-lg bg-surface-primary px-3 py-2 font-body text-sm leading-normal text-error">
                {error}
              </p>
            )}
            {/* Botón principal en lima: el color sale del tema «Cancha», sin tocar el fondo del contenedor. */}
            <div className="tema-cancha !bg-transparent">
              <button type="submit" disabled={submitting} className={`${btnSolid} w-full py-3`}>
                {submitting ? "Ingresando..." : "Ingresar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
