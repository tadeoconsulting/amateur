"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackHeader } from "@/_components/back-header";
import { Chip } from "@/_components/chip";
import { ClubCrest } from "@/_components/club-crest";
import { PageSpinner } from "@/_components/spinner";
import { PlayerAvatar } from "@/_components/player-avatar";
import { Tabs } from "@/_components/tabs";
import { etiqueta12, etiqueta14, metadato, parrafoSecundario, titulo3, tituloPaginaDelegado } from "@/_components/type-styles";
import { getUser } from "@/_lib/api";
import { useClubProgress } from "@/_lib/club-progress-client";
import { ageFromBirthDate, sumStats } from "@/_lib/player-profile";
import { usePlayerProfileSummary } from "@/_lib/player-profile-client";
import { useApi } from "@/_lib/use-api";
import { useAuth } from "@/lib/auth-context";
import { PanelClub, PanelEstadisticas, PanelPartidos, PanelResumen } from "../../../_components/perfil-paneles";

type Seccion = "resumen" | "partidos" | "estadisticas" | "club";
const SECCIONES: { key: Seccion; label: string }[] = [
  { key: "resumen", label: "Resumen" },
  { key: "partidos", label: "Partidos" },
  { key: "estadisticas", label: "Estadísticas" },
  { key: "club", label: "Club" },
];

// El pie hábil y la altura todavía no se guardan (no existen en la ficha del jugador): se muestran de ejemplo hasta que se agreguen al
// modelo y a «Editar perfil». Cuando existan, salen de la ficha y esta constante se borra.
const FISICO_DE_EJEMPLO = { pie: "Derecho", altura: "1,76 m" };

function Dato({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <dt className={`${etiqueta12} text-text-secondary`}>{label}</dt>
      <dd className={`${etiqueta14} mt-1 text-text-primary`}>{value}</dd>
    </div>
  );
}

function JugadorPerfilContent({ userId }: { userId: string }) {
  const router = useRouter();
  const [seccion, setSeccion] = useState<Seccion>("resumen");
  const { data: user, loading } = useApi(() => getUser(userId));
  const { summary } = usePlayerProfileSummary();
  const { clubs: progress } = useClubProgress();

  if (loading || !user) return <PageSpinner />;

  // Una ficha por club donde juega: las estadísticas son todas las suyas (sumando sus equipos) y el
  // dorsal y la posición son los del equipo con el que sale hoy.
  const profiles = user.playerProfiles;
  const profile = profiles.find((p) => p.club?.id === user.activeClubId) ?? profiles[0] ?? null;
  const club = profile?.club ?? null;
  const age = ageFromBirthDate(user.birthDate);
  const stats = profiles.flatMap((p) => p.stats);
  const totals = sumStats(stats);
  const clubProgress = progress?.find((c) => c.club.id === club?.id) ?? null;

  return (
    <div className="w-full pb-8">
      {/* Esta pantalla no lleva la barra inferior: sin esto no había cómo volver. Va a Ajustes (de ahí
          se llega) y no a "atrás", que fallaría si se abrió el link directo. */}
      <BackHeader onBack={() => router.push("/jugador/ajustes")} soloCelular />

      <div className="flex items-center justify-between px-4">
        <h1 className={`${tituloPaginaDelegado} text-text-primary`}>Mi Perfil</h1>
        <Link href="/jugador/ajustes/perfil/editar" className="flex h-11 w-11 items-center justify-center text-text-primary" aria-label="Editar perfil">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>

      {/* Ficha: foto, nombre, posición/dorsal/edad y club */}
      <div className="mt-4 px-4">
        <div className="flex items-center gap-4 rounded-xl border border-border-primary bg-btn-regular p-4">
          <PlayerAvatar avatarUrl={user.avatarUrl} size="h-20 w-20" iconSize={36} background="bg-brand-200" iconClass="text-text-secondary" />
          <div className="min-w-0">
            <h2 className={`${titulo3} text-text-primary`}>
              {user.firstName} {user.lastName}
            </h2>
            <p className={`${parrafoSecundario} mt-0.5 text-text-secondary`}>
              {[profile?.position, profile?.number ? `Dorsal ${profile.number}` : null, age !== null ? `${age} años` : null].filter(Boolean).join(" · ") || "Completa tu posición y fecha de nacimiento"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {club ? (
                <Chip className="gap-2 py-1 pl-1 pr-3">
                  <ClubCrest club={club} size="h-6 w-6" textSize="text-[10px]" />
                  {club.name}
                </Chip>
              ) : (
                <Link href="/jugador/equipos/buscar" className={`${etiqueta14} rounded-full border border-dashed border-border-primary px-3 py-1.5 text-text-secondary hover:bg-btn-regular`}>
                  Sin equipo · Buscar equipos
                </Link>
              )}
            </div>
          </div>
        </div>

        <dl className="mt-2 grid grid-cols-3 gap-y-4 rounded-xl border border-border-primary bg-surface-alt px-2 py-4">
          <Dato label="Posición" value={profile?.position ?? "—"} />
          <Dato label="Dorsal" value={profile?.number ? String(profile.number) : "—"} />
          <Dato label="Edad" value={age !== null ? `${age} años` : "—"} />
          <Dato label="Pie hábil" value={FISICO_DE_EJEMPLO.pie} />
          <Dato label="Altura" value={FISICO_DE_EJEMPLO.altura} />
          <Dato label="Categoría" value={profile?.category?.name ?? "—"} />
        </dl>
        <p className={`${metadato} mt-1 text-text-secondary`}>El pie hábil y la altura son de ejemplo: todavía no se guardan.</p>
      </div>

      <Tabs label="Secciones del perfil" tabs={SECCIONES} value={seccion} onChange={setSeccion} className="mt-6 px-4" />

      <div className="mt-6 px-4" role="tabpanel" aria-label={SECCIONES.find((s) => s.key === seccion)?.label}>
        {seccion === "resumen" && <PanelResumen totals={totals} next={summary?.next ?? null} recent={summary?.recent ?? []} attendancePercent={clubProgress?.attendance.percent ?? null} />}
        {seccion === "partidos" && <PanelPartidos recent={summary?.recent ?? []} />}
        {seccion === "estadisticas" && <PanelEstadisticas stats={stats} />}
        {seccion === "club" && <PanelClub progress={clubProgress} playerId={profile?.id ?? null} club={club} />}
      </div>
    </div>
  );
}

export default function JugadorPerfilPage() {
  const { user, loading: loadingAuth } = useAuth();

  if (loadingAuth || !user) return <PageSpinner />;

  // `key` fuerza a remontar si el usuario cambia, así el useApi de adentro no se queda
  // pegado al id anterior (mismo patrón que club/equipo, club/torneos, buscar equipos).
  return <JugadorPerfilContent key={user.id} userId={user.id} />;
}
