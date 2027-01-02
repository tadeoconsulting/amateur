"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { etiqueta12, titulo2 } from "@/_components/type-styles";

/** Una opción del menú de Ajustes. `badge` es un contador (por ejemplo, invitaciones por responder). */
export type AjustesItem = { label: string; href: string; badge?: number };
/** Un grupo de opciones, con su título opcional (por ejemplo, «Cambiar de perfil»). */
export type AjustesGrupo = { titulo?: string; items: AjustesItem[] };

/**
 * El armazón de las pantallas de Ajustes (especificación 031). Lo usan jugador, delegado y organizador.
 *
 * - **Celular (< 768 px): no cambia nada.** `/ajustes` es la lista de opciones y cada una abre su pantalla; el armazón solo
 *   devuelve `children`.
 * - **Escritorio (desde 768 px):** el menú va a la izquierda, como el del administrador (la opción activa en la píldora de la
 *   superficie inversa) y el contenido de la opción elegida a la derecha. Cada opción tiene su propia URL: el menú se queda
 *   fijo y solo cambia el panel. Al entrar a `basePath` (la lista del celular) se abre la primera opción.
 * - `encabezado` va sobre el menú (por ejemplo, la tarjeta del club); `grupos` son las opciones, en orden.
 * - Las opciones cuyo contenido no vive en Ajustes (por ejemplo «Mis equipos») se abren como un enlace normal.
 */
export function AjustesShell({
  basePath,
  grupos,
  encabezado,
  children,
}: {
  basePath: string;
  grupos: AjustesGrupo[];
  encabezado?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const enLista = pathname === basePath;
  const primera = grupos[0]?.items[0]?.href;

  // En escritorio la lista no se muestra: se abre la primera opción.
  useEffect(() => {
    if (!enLista || !primera) return;
    const escritorio = window.matchMedia("(min-width: 768px)");
    const abrirPrimera = () => {
      if (escritorio.matches) router.replace(primera);
    };
    abrirPrimera();
    // Si la ventana se ensancha estando en la lista, también se abre la primera opción.
    escritorio.addEventListener("change", abrirPrimera);
    return () => escritorio.removeEventListener("change", abrirPrimera);
  }, [enLista, primera, router]);

  return (
    <div className="md:flex md:items-start md:gap-8 md:px-6 md:pt-8">
      <aside aria-label="Ajustes" className="hidden w-60 shrink-0 md:block">
        <div className="flex items-center gap-2 px-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-text-primary" aria-hidden="true">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h2 className={`${titulo2} text-text-primary`}>Ajustes</h2>
        </div>
        {encabezado && <div className="mt-4">{encabezado}</div>}
        <nav className="mt-4 flex flex-col gap-6">
          {grupos.map((g, i) => (
            <div key={g.titulo ?? i} className="flex flex-col gap-1">
              {g.titulo && <p className={`px-3 pb-1 ${etiqueta12} uppercase tracking-wider text-text-secondary`}>{g.titulo}</p>}
              {g.items.map((item) => {
                const activo = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={activo ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2.5 font-body text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary ${
                      activo ? "bg-surface-secondary text-text-invert" : "text-text-secondary hover:bg-btn-regular hover:text-text-primary"
                    }`}
                  >
                    {item.label}
                    {!!item.badge && (
                      <span className={`inline-flex min-w-5 items-center justify-center rounded-full bg-verification px-1.5 ${etiqueta12} leading-5 text-ink`}>{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      {/* En escritorio el panel ocupa el resto; en la lista (que allí no se ve) se oculta mientras se abre la primera opción. */}
      <div className={`min-w-0 flex-1 md:max-w-xl ${enLista ? "md:hidden" : ""}`}>{children}</div>
    </div>
  );
}
