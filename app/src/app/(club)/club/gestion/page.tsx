"use client";

import { useMyClub } from "@/_lib/use-my-club";
import { useUrlTab } from "@/_lib/use-url-tab";
import { PageSpinner } from "@/_components/spinner";
import { BrandIsotype } from "@/_components/brand-logo";
import { ClubSection } from "../../_components/club-section";
import { DashboardView } from "./_components/dashboard-view";
import { PagosView } from "./_components/pagos-view";

// Inicio del club, antes «Gestión» (especificaciones 015 y 023; el nombre cambió el 2026-12-06): Dashboard y Pagos, como tabs. Asistencia y Sesiones pasaron a Seguimiento.
const TABS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "pagos", label: "Pagos" },
] as const;
type Tab = (typeof TABS)[number]["key"];
const KEYS = TABS.map((t) => t.key);

export default function ClubGestionPage() {
  const { club, loading } = useMyClub();
  if (loading) return <PageSpinner />;
  if (!club) return <div className="px-4 py-20 text-center font-body text-sm text-text-secondary">Todavía no tienes un club.</div>;
  // `key` remonta la sección si cambia el club (al elegir «Otro club»): así sus pedidos no se quedan pegados al id anterior.
  return <GestionContent key={club.id} clubId={club.id} />;
}

function GestionContent({ clubId }: { clubId: string }) {
  const [tab, setTab] = useUrlTab<Tab>(KEYS, "dashboard");
  return (
    <ClubSection
      title="Inicio"
      icon={<BrandIsotype />}
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "dashboard" ? <DashboardView clubId={clubId} onOpenPagos={() => setTab("pagos")} /> : <PagosView clubId={clubId} />}
    </ClubSection>
  );
}
