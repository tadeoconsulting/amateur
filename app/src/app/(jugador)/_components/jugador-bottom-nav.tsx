"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clickeable16, parrafo10 } from "@/_components/type-styles";

function NavBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      aria-hidden="true"
      className={`absolute -right-1 top-0 inline-flex min-w-4 items-center justify-center rounded-full bg-surface-secondary px-1 ${parrafo10} font-bold leading-4 text-text-invert`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

/**
 * Los glifos son los exportados del diseño (public/icons/jugador-nav), de un solo color: se
 * usan como máscara para pintarlos con el color del estado (activo / inactivo).
 */
function NavIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden="true"
      className="block size-9 bg-current"
      style={{
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

// `match` son las rutas donde la pestaña se ve activa. "Perfil" lleva al hub de ajustes, que
// también es de donde se llega a Mis equipos, por eso cubre /jugador/equipos.
export const jugadorNavItems = [
  { href: "/jugador/torneos", label: "Actividad", icon: "/icons/jugador-nav/actividad.svg", match: ["/jugador/torneos"], exact: true },
  { href: "/jugador/mi-club", label: "Club", icon: "/icons/jugador-nav/club.svg", match: ["/jugador/mi-club"] },
  { href: "/jugador/mis-torneos", label: "Torneos", icon: "/icons/jugador-nav/torneos.svg", match: ["/jugador/mis-torneos"] },
  { href: "/jugador/ajustes", label: "Perfil", icon: "/icons/jugador-nav/perfil.svg", match: ["/jugador/ajustes", "/jugador/equipos"] },
];

/** ¿La pestaña se ve activa en esta ruta? Lo usan la barra inferior (celular) y la superior (escritorio). */
export function isJugadorNavActive(item: (typeof jugadorNavItems)[number], pathname: string) {
  return item.exact ? pathname === item.href : item.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
}

/** `invitesPending`: una invitación pendiente vive bajo Perfil (Ajustes › Mis equipos). */
export function JugadorBottomNav({ invitesPending }: { invitesPending: number }) {
  const pathname = usePathname();
  const badgeByHref: Record<string, number> = { "/jugador/ajustes": invitesPending };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-brand-200 bg-surface-primary md:hidden">
      <div className="mx-auto flex max-w-[430px] items-center justify-around py-2">
        {jugadorNavItems.map((item) => {
          const active = isJugadorNavActive(item, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 w-[72px] flex-col items-center gap-0.5 ${clickeable16} transition-colors ${
                active ? "text-brand-700" : "text-text-secondary"
              }`}
            >
              <span className="relative">
                <NavIcon src={item.icon} />
                <NavBadge count={badgeByHref[item.href] ?? 0} />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
