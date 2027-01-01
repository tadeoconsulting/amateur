"use client";

import { BackHeader } from "@/_components/back-header";
import { BrandIsotype, BrandLogo } from "@/_components/brand-logo";
import { NotificationsBell } from "@/_components/notifications-bell";
import { MobileShell } from "@/_components/mobile-shell";
import { AjustesShell } from "@/_components/ajustes-shell";
import { navItemColor } from "@/_components/nav-styles";

export default function NavigationPage() {
  return (
    <>
      <header className="mb-10">
        <p className="text-xs font-semibold tracking-[0.08em] text-verification uppercase">
          Components
        </p>
        <h1 className="mt-2 font-heading text-4xl font-bold text-text-primary">
          Navigation
        </h1>
        <p className="mt-3 max-w-xl font-body text-base leading-relaxed text-text-secondary">
          Componentes de navegacion y layout reutilizables.
          Importados desde <code className="rounded bg-brand-300 px-1 text-xs">@/_components/</code>.
          Usados en todas las pantallas mobile.
        </p>
      </header>

      {/* BrandLogo */}
      <Section title="BrandLogo (logo)">
        <div className="flex flex-wrap items-center gap-8 rounded-xl border border-brand-200 bg-surface-primary p-6">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">tono=&quot;auto&quot; (barras de la plataforma)</p>
            <BrandLogo />
          </div>
          <div className="rounded-lg bg-[#0b0b0b] p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a3a3a3]">tono=&quot;blanco&quot; (landing)</p>
            <BrandLogo tono="blanco" />
          </div>
          <div className="rounded-lg bg-[#0b0b0b] p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a3a3a3]">tono=&quot;blanco&quot; grande (ingreso del administrador)</p>
            <BrandLogo tono="blanco" grande />
          </div>
          <div className="text-text-primary">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">BrandIsotype (ícono de «Inicio»)</p>
            <BrandIsotype />
          </div>
        </div>
        <p className="font-body text-sm text-text-secondary">
          Con el tema «Cancha» (oscuro) muestra el logo blanco; con el tema claro, el texto «Amateur» hasta que haya un logo oscuro.
          Cambia el tema arriba para ver los dos. Alto: 20 px en el celular y 24 px desde 768 px; con `grande`, 40 px.
        </p>
        <CodeRef
          component="BrandLogo"
          path="@/_components/brand-logo.tsx"
          props={['tono?: "auto" | "blanco"  // default: "auto"', "grande?: boolean  // default: false (40 px de alto)", "BrandIsotype size?: number  // default: 24"]}
        />
      </Section>

      {/* Ajustes en escritorio (especificación 031) */}
      <Section title="AjustesShell (menú lateral de Ajustes)">
        <div className="rounded-xl border border-brand-200 bg-surface-primary pb-6">
          <AjustesShell
            basePath="/design-system/ajustes-demo"
            grupos={[
              { items: [{ label: "Mi Perfil", href: "#perfil" }, { label: "Cambiar contraseña", href: "#contrasena" }, { label: "Centro de ayuda", href: "#ayuda" }] },
              { titulo: "Cambiar de perfil", items: [{ label: "Jugador", href: "#jugador" }, { label: "Crear nuevo perfil", href: "#nuevo" }] },
            ]}
          >
            <p className="font-body text-sm text-text-secondary">Aquí va el contenido de la opción elegida (Perfil, Sedes, Contraseña, Ayuda…).</p>
          </AjustesShell>
        </div>
        <p className="font-body text-sm text-text-secondary">
          Desde 768 px las pantallas de Ajustes de jugador, delegado y organizador llevan el menú a la izquierda (la opción activa en la píldora de la
          superficie inversa, como el menú del administrador) y el contenido de la opción a la derecha; cada opción tiene su URL. En el celular no cambia:
          <code className="rounded bg-brand-300 px-1">/ajustes</code> sigue siendo la lista. El menú mide 240 px y el panel un máximo de 576 px. Solo escritorio; en el celular no se ve el menú.
        </p>
        <CodeRef
          component="AjustesShell"
          path="@/_components/ajustes-shell.tsx"
          props={["basePath: string  // la lista del celular (/ajustes)", "grupos: { titulo?: string; items: { label, href, badge? }[] }[]", "encabezado?: ReactNode  // sobre el menú (p. ej. la tarjeta del club)", "children: ReactNode  // el panel"]}
        />
      </Section>

      {/* Estado activo de la navegación (ajuste del 27/12/2026) */}
      <Section title="Navegación inferior · estado activo (navItemColor)">
        <div className="rounded-xl border border-brand-200 bg-surface-primary p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-text-secondary">Ítem activo: «Inicio». Cambia el tema arriba para ver el claro</p>
          <div className="flex items-center justify-around rounded-lg border-t border-brand-200 py-2">
            {["Inicio", "Seguimiento", "Equipo", "Torneos"].map((label, i) => (
              <span key={label} className={`flex flex-col items-center gap-0.5 px-3 py-1 font-body text-base font-bold ${navItemColor(i === 0)}`}>
                <BrandIsotype />
                {label}
              </span>
            ))}
          </div>
        </div>
        <p className="font-body text-sm text-text-secondary">
          Un solo color para el ítem activo en <strong>todas</strong> las barras inferiores (jugador, delegado y organizador): el token{" "}
          <code className="rounded bg-brand-300 px-1">nav-active</code>, que en el tema «Cancha» es el lima claro (<code className="rounded bg-brand-300 px-1">#d6ff94</code>) y en el
          claro el texto principal. El inactivo es <code className="rounded bg-brand-300 px-1">text-secondary</code>. Ninguna barra elige su propio color: todas usan{" "}
          <code className="rounded bg-brand-300 px-1">navItemColor(active)</code>. Es solo color: aplica igual en celular y escritorio (el menú de escritorio usa la píldora de la superficie inversa).
        </p>
        <CodeRef component="navItemColor" path="@/_components/nav-styles.ts" props={["active: boolean  // devuelve las clases de color del ítem"]} />
      </Section>

      {/* NotificationsBell (especificación 028) */}
      <Section title="NotificationsBell (campana)">
        <div className="flex flex-wrap items-center gap-8 rounded-xl border border-brand-200 bg-surface-primary p-6">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">Sin nada nuevo</p>
            <NotificationsBell href="#" />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">count=3</p>
            <NotificationsBell href="#" count={3} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">count=12 (9+)</p>
            <NotificationsBell href="#" count={12} />
          </div>
        </div>
        <p className="font-body text-sm text-text-secondary">
          Va en la barra de arriba del organizador y del club, a 16 px a la izquierda de la cuenta. Área de toque de 44 px; el número
          (12 px) cuenta lo que hay sin ver.
        </p>
        <CodeRef component="NotificationsBell" path="@/_components/notifications-bell.tsx" props={["href: string", "count?: number  // default: 0"]} />
      </Section>

      {/* BackHeader */}
      <Section title="BackHeader">
        <div className="rounded-xl border border-brand-200 bg-white">
          <p className="px-6 pt-4 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Interactivo — click para probar (no navega en este contexto)
          </p>
          <BackHeader onBack={() => {}} />
        </div>
        <CodeRef
          component="BackHeader"
          path="@/_components/back-header.tsx"
          props={["onBack?: () => void  // default: window.history.back()"]}
        />
        <div className="mt-3 rounded-lg border border-brand-200 bg-brand-100 p-4 text-xs text-text-secondary">
          <p className="font-medium text-text-primary">Uso en pantallas:</p>
          <ul className="mt-1 list-disc pl-4 space-y-0.5">
            <li>/onboarding — onBack personalizado (slide anterior o history.back)</li>
            <li>/login — default history.back</li>
            <li>/ayuda — default history.back</li>
            <li>/terminos — default history.back</li>
            <li>/privacidad — default history.back</li>
          </ul>
        </div>
      </Section>

      {/* MobileShell */}
      <Section title="MobileShell">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Preview — contenedor mobile centrado a 430px
          </p>
          <div className="mx-auto max-w-[430px] rounded border-2 border-dashed border-brand-300 bg-surface-primary p-4">
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <rect x="4" y="2" width="12" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <line x1="8" y1="16" x2="12" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              max-w-[430px] &middot; min-h-dvh &middot; bg-surface-primary
            </div>
            <p className="mt-2 font-body text-xs text-text-secondary">
              Wrapper que centra el contenido mobile y establece el fondo. Todas las pantallas auth/legal lo usan.
            </p>
          </div>
        </div>
        <CodeRef
          component="MobileShell"
          path="@/_components/mobile-shell.tsx"
          props={["children: React.ReactNode"]}
        />
      </Section>

      {/* Pattern */}
      <Section title="Patron completo">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Estructura basica de una pantalla mobile
          </p>
          <div className="rounded-lg bg-brand-900 p-4 text-xs text-brand-200 font-mono overflow-x-auto">
            <p className="text-brand-500">{"// Patron reutilizado en 5 pantallas"}</p>
            <p>{`import { MobileShell } from "@/_components/mobile-shell";`}</p>
            <p>{`import { BackHeader } from "@/_components/back-header";`}</p>
            <p className="mt-2">{`export default function Page() {`}</p>
            <p>{`  return (`}</p>
            <p>{`    <MobileShell>`}</p>
            <p>{`      <BackHeader />`}</p>
            <p>{`      <section className="px-4 pt-4">`}</p>
            <p>{`        {/* contenido */}`}</p>
            <p>{`      </section>`}</p>
            <p>{`    </MobileShell>`}</p>
            <p>{`  );`}</p>
            <p>{`}`}</p>
          </div>
        </div>
      </Section>

      {/* Anatomy */}
      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Anatomia</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-brand-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-brand-200 text-[10px] text-text-secondary uppercase tracking-wider">
                <th className="px-4 py-2.5 font-medium">Componente</th>
                <th className="px-4 py-2.5 font-medium">Archivo</th>
                <th className="px-4 py-2.5 font-medium">Usado en</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-200 text-xs">
              {[
                ["MobileShell", "mobile-shell.tsx", "5 pantallas"],
                ["BackHeader", "back-header.tsx", "5 pantallas"],
                ["Accordion", "accordion.tsx", "/ayuda"],
                ["Tabs", "tabs.tsx", "toda la plataforma (ver Tabs)"],
              ].map(([comp, file, used]) => (
                <tr key={comp}>
                  <td className="px-4 py-2.5 font-medium text-text-primary">{comp}</td>
                  <td className="px-4 py-2.5 font-mono text-text-secondary">{file}</td>
                  <td className="px-4 py-2.5 text-text-secondary">{used}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-heading text-xl font-bold text-text-primary">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function CodeRef({ component, path, props }: { component: string; path: string; props: string[] }) {
  return (
    <div className="mt-3 rounded-lg bg-brand-900 p-4 text-xs text-brand-200 font-mono overflow-x-auto">
      <p className="text-brand-500">{"// Import"}</p>
      <p>{`import { ${component} } from "${path}";`}</p>
      <p className="mt-2 text-brand-500">{"// Props"}</p>
      {props.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}
