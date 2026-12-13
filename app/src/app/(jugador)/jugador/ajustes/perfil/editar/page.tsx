"use client";

import { useEffect, useState } from "react";
import { BackHeader } from "@/_components/back-header";
import { Toast } from "@/_components/toast";
import { useAuth } from "@/lib/auth-context";
import { getUser } from "@/_lib/api";
import { AvatarCropper } from "@/_components/avatar-cropper";
import { uploadAvatarBlob } from "@/_lib/upload-avatar";
import { Field } from "@/_components/field";
import { Label } from "@/_components/label";
import { Picklist } from "@/_components/picklist";
import { PageSpinner, Spinner } from "@/_components/spinner";
import { Tabs } from "@/_components/tabs";
import { TextField } from "@/_components/text-field";
import { btnSolid } from "@/_components/button-styles";
import { parrafoSecundario, titulo2 } from "@/_components/type-styles";

const positions = [
  "Portero",
  "Defensa central",
  "Lateral",
  "Libre",
  "Carrilero",
  "Pivote",
  "Media punta",
  "Volante",
  "Delantero centro",
  "Extremo",
];

const departamentos = [
  "Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca",
  "Cusco", "Huancavelica", "Huánuco", "Ica", "Junín", "La Libertad",
  "Lambayeque", "Lima", "Loreto", "Madre de Dios", "Moquegua", "Pasco",
  "Piura", "Puno", "San Martín", "Tacna", "Tumbes", "Ucayali",
];

const toOptions = (items: string[]) => items.map((v) => ({ value: v, label: v }));
const SEXOS = [
  { key: "masculino", label: "Masculino" },
  { key: "femenino", label: "Femenino" },
] as const;

export default function JugadorPerfilPage() {
  const { user, refresh } = useAuth();
  const [loading, setLoading] = useState(true);
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [posicion, setPosicion] = useState("");
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [anio, setAnio] = useState("");
  const [sexo, setSexo] = useState<"masculino" | "femenino" | "">("");
  const [telefono, setTelefono] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getUser(user.id)
      .then((u) => {
        if (cancelled) return;
        setNombre(u.firstName);
        setApellidos(u.lastName);
        setPosicion(u.playerProfiles[0]?.position ?? "");
        if (u.birthDate) {
          const [y, m, d] = u.birthDate.slice(0, 10).split("-");
          setAnio(y);
          setMes(m);
          setDia(d);
        }
        setSexo(u.gender === "masculino" || u.gender === "femenino" ? u.gender : "");
        setTelefono(u.phone ?? "");
        setDepartamento(u.department ?? "");
        setAvatarUrl(u.avatarUrl);
      })
      .catch(() => setError("No se pudo cargar el perfil."))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  const handleSave = async () => {
    if (!user || saving) return;
    setError("");
    setSaving(true);
    try {
      const birthDate =
        dia && mes && anio ? `${anio}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}` : undefined;
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: nombre.trim(),
          lastName: apellidos.trim(),
          phone: telefono.trim() || null,
          gender: sexo || undefined,
          department: departamento || undefined,
          birthDate,
          position: posicion || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo guardar el perfil.");
        return;
      }
      setToast("Perfil actualizado correctamente.");
      // El nombre de la barra superior sale de la sesión: se pone al día sin recargar.
      void refresh();
    } catch {
      setError("No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleCropped = async (blob: Blob) => {
    if (!user) return;
    setShowCropper(false);
    setUploadingPhoto(true);
    setError("");
    try {
      const url = await uploadAvatarBlob(blob);
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: url }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo guardar la foto.");
        return;
      }
      setAvatarUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir la imagen.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="w-full pb-8">
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}

      <BackHeader />

      <div className="px-4">
        <h2 className={`${titulo2} text-text-primary`}>Editar perfil</h2>

        {/* Avatar */}
        <div className="mt-4 flex justify-center">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-brand-200">
              {uploadingPhoto ? (
                <Spinner />
              ) : avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- URL externa (Vercel Blob), no un asset local
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="text-text-secondary">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M4 20c0-4 4-6 8-6s8 2 8 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              )}
            </div>
            <button
              onClick={() => setShowCropper(true)}
              aria-label="Cambiar foto"
              className="absolute -bottom-1 -right-1 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-surface-primary bg-surface-secondary text-text-invert"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <AvatarCropper open={showCropper} onClose={() => setShowCropper(false)} onCropped={handleCropped} />

        {/* Form */}
        <div className="mt-6 space-y-5">
          {error && (
            <p role="alert" className={`${parrafoSecundario} text-red`}>
              {error}
            </p>
          )}

          <Field label="Nombre completo" htmlFor="jp-nombre">
            <TextField id="jp-nombre" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Field>

          <Field label="Apellidos" htmlFor="jp-apellidos">
            <TextField id="jp-apellidos" type="text" value={apellidos} onChange={(e) => setApellidos(e.target.value)} />
          </Field>

          <Field label="Posición" htmlFor="jp-posicion">
            <Picklist id="jp-posicion" value={posicion} onChange={setPosicion} options={toOptions(!posicion || positions.includes(posicion) ? positions : [posicion, ...positions])} placeholder="Elige una opción" />
          </Field>

          <fieldset>
            <Label className="mb-2 block">Fecha de nacimiento</Label>
            <div className="flex gap-3">
              <TextField aria-label="Día" type="text" inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value)} maxLength={2} placeholder="DD" className="text-center" />
              <TextField aria-label="Mes" type="text" inputMode="numeric" value={mes} onChange={(e) => setMes(e.target.value)} maxLength={2} placeholder="MM" className="text-center" />
              <TextField aria-label="Año" type="text" inputMode="numeric" value={anio} onChange={(e) => setAnio(e.target.value)} maxLength={4} placeholder="AAAA" className="text-center" />
            </div>
          </fieldset>

          <div>
            <Label className="mb-2 block">Sexo</Label>
            <Tabs variant="segmented" label="Sexo" tabs={[...SEXOS]} value={sexo || ""} onChange={(k) => setSexo(k as "masculino" | "femenino")} />
          </div>

          <Field label="Teléfono" htmlFor="jp-telefono" optional>
            <TextField id="jp-telefono" type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </Field>

          <Field label="Departamento" htmlFor="jp-departamento" optional>
            <Picklist id="jp-departamento" value={departamento} onChange={setDepartamento} options={toOptions(departamentos)} placeholder="Elegir una ciudad" />
          </Field>

          <button onClick={handleSave} disabled={saving} className={`${btnSolid} w-full`}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
