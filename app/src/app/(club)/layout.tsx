"use client";

import { usePathname } from "next/navigation";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { useAuth } from "@/lib/auth-context";
import { useMyClub } from "@/_lib/use-my-club";
import { AccountMenu } from "@/_components/account-menu";
import { MobileTopBar } from "@/_components/mobile-top-bar";
import { TopNav } from "@/_components/top-nav";
import { navName } from "@/_lib/nav-identity";
import { ClubBottomNav, clubNavItems, isClubNavActive, useClubNavBadges } from "./_components/club-bottom-nav";
import { NotificationsBell } from "@/_components/notifications-bell";
import { useClubAvisos } from "./_components/club-avisos";

// Sistema "Cancha" (especificación 020), el mismo del organizador: las fuentes de la landing, cargadas solo para este ámbito.
const display = Barlow_Condensed({ variable: "--font-cancha-display", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const body = DM_Sans({ variable: "--font-cancha-body", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

// «Inicio» (la sección Gestión) es la pantalla de entrada del delegado: el logo y el ingreso llevan ahí.
const HOME = "/club/gestion";

export default function ClubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { club } = useMyClub();
  const badges = useClubNavBadges();
  // La campana (especificación 028): avisos sin ver (un administrador inscribió al club) más invitaciones por responder,
  // a torneos y al staff de un club.
  const { unseen } = useClubAvisos();
  const isDetailView = pathname === "/club" || /^\/club\/torneos\/.+/.test(pathname) || /^\/club\/jugadores\/.+/.test(pathname) || /^\/club\/equipo\/.+/.test(pathname) || /^\/club\/ajustes\/.+/.test(pathname) || /^\/club\/gestion\/.+/.test(pathname);
  // Escritorio: la pantalla de un torneo es ancha (fixture con la tabla al lado); el resto, una columna
  // cómoda de lectura. En el celular todo sigue en 430 px.
  const wide = /^\/club\/torneos\/[^/]+(\/partido\/[^/]+)?$/.test(pathname) || /^\/club\/ajustes(\/|$)/.test(pathname);

  const items = clubNavItems.map((item) => ({
    href: item.href,
    label: item.label,
    active: isClubNavActive(item.href, pathname),
    badge: badges[item.href] ?? 0,
  }));

  // El nombre de su club, o el suyo mientras no tiene uno (especificación 001).
  // La campana va a la izquierda de la cuenta, separada por 16 px (`gap-4`), como en el organizador.
  const account = user ? (
    <div className="flex items-center gap-4">
      <NotificationsBell href="/club/notificaciones" count={unseen + (badges["/club/torneos"] ?? 0) + (badges["/club/equipo"] ?? 0)} />
      <AccountMenu name={navName("club", user, club)} roleLabel="Delegado" role="CLUB_OWNER" settingsHref="/club/ajustes" />
    </div>
  ) : null;

  return (
    <div className={`tema-cancha ${display.variable} ${body.variable} flex min-h-dvh flex-col bg-surface-primary`}>
      {/* Escritorio: las secciones y la cuenta van arriba. En el celular, una barra fina con la cuenta y la barra inferior (ambas solo fuera de las pantallas de detalle). */}
      {!isDetailView && <MobileTopBar homeHref={HOME} account={account} />}
      <TopNav items={items} homeHref={HOME} label="Club" account={account} />
      <main className={`mx-auto w-full max-w-[430px] flex-1 ${wide ? "md:max-w-4xl lg:max-w-6xl" : "md:max-w-2xl"} ${isDetailView ? "" : "pb-20 md:pb-8"}`}>{children}</main>
      {!isDetailView && <ClubBottomNav badges={badges} />}
    </div>
  );
}
