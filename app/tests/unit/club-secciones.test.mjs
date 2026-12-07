// Secciones del delegado (especificación 023): Equipo unificado, Seguimiento nuevo y Gestión con Dashboard y Pagos. Sin servidor
// ni navegador: la lógica del tab en la dirección y que la barra y las pantallas queden como se decidió.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tabFromSearch, withTab } from "../../src/_lib/url-tab.ts";

const src = fileURLToPath(new URL("../../src/", import.meta.url));
const club = join(src, "app/(club)/club");
const leer = (ruta) => readFileSync(join(src, ruta), "utf8");

describe("tab en la dirección", () => {
  const validos = ["jugadores", "categorias", "planilla", "delegados"];
  test("lee el tab pedido si es válido y, si no, el de respaldo", () => {
    assert.equal(tabFromSearch("?tab=planilla", validos, "jugadores"), "planilla");
    assert.equal(tabFromSearch("?tab=otra-cosa", validos, "jugadores"), "jugadores");
    assert.equal(tabFromSearch("", validos, "jugadores"), "jugadores");
    assert.equal(tabFromSearch("?x=1&tab=delegados", validos, "jugadores"), "delegados");
  });
  test("escribe el tab conservando los demás parámetros y sin ensuciar la dirección con el de respaldo", () => {
    assert.equal(withTab("", "planilla", "jugadores"), "?tab=planilla");
    assert.equal(withTab("?x=1", "planilla", "jugadores"), "?x=1&tab=planilla");
    assert.equal(withTab("?tab=planilla", "jugadores", "jugadores"), "");
    assert.equal(withTab("?x=1&tab=planilla", "jugadores", "jugadores"), "?x=1");
  });
});

describe("la barra del delegado", () => {
  const nav = leer("app/(club)/_components/club-bottom-nav.tsx");
  const hrefs = [...nav.slice(nav.indexOf("clubNavItems"), nav.indexOf("function NavBadge")).matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
  test("Inicio (la ruta /club/gestion) · Seguimiento · Equipo · Torneos, sin «Jugadores» ni «Ajustes» (Ajustes está en el menú de la cuenta)", () => {
    assert.deepEqual(hrefs, ["/club/gestion", "/club/seguimiento", "/club/equipo", "/club/torneos"]);
    const etiquetas = [...nav.slice(nav.indexOf("clubNavItems"), nav.indexOf("function NavBadge")).matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(etiquetas, ["Inicio", "Seguimiento", "Equipo", "Torneos"]);
  });
  test("la insignia de invitaciones de staff se queda en Equipo", () => {
    assert.match(nav, /"\/club\/equipo": staffInvitesPending/);
  });
});

describe("las secciones", () => {
  test("Equipo: Jugadores · Categorías · Planilla · Delegados", () => {
    const s = leer("app/(club)/club/equipo/page.tsx");
    assert.match(s, /key: "jugadores", label: "Jugadores"[\s\S]*key: "categorias", label: "Categorías"[\s\S]*key: "planilla", label: "Planilla"[\s\S]*key: "delegados", label: "Delegados"/);
    assert.match(s, /useUrlTab<Tab>\(TAB_KEYS, "jugadores"\)/);
    assert.match(s, /<JugadoresView clubId=\{clubId\} \/>/);
  });
  test("Seguimiento: Sesiones y Asistencia", () => {
    const s = leer("app/(club)/club/seguimiento/page.tsx");
    assert.match(s, /key: "sesiones", label: "Sesiones"[\s\S]*key: "asistencia", label: "Asistencia"/);
    assert.match(s, /<SesionesView/);
    assert.match(s, /<AsistenciaView/);
  });
  test("Gestión: Dashboard y Pagos, sin Asistencia ni Sesiones", () => {
    const s = leer("app/(club)/club/gestion/page.tsx");
    assert.match(s, /key: "dashboard", label: "Dashboard"[\s\S]*key: "pagos", label: "Pagos"/);
    assert.doesNotMatch(s, /key: "(asistencia|sesiones)"/, "Asistencia y Sesiones pasaron a Seguimiento");
  });
});

describe("las direcciones viejas ya no existen", () => {
  test("no quedan las páginas sueltas de Jugadores, Asistencia, Sesiones, Dashboard ni Pagos", () => {
    for (const ruta of ["jugadores/page.tsx", "gestion/asistencia/page.tsx", "gestion/sesiones/page.tsx", "gestion/dashboard/page.tsx", "gestion/pagos/page.tsx"]) {
      assert.equal(existsSync(join(club, ruta)), false, ruta);
    }
    assert.equal(existsSync(join(club, "jugadores")), false, "la carpeta /club/jugadores");
  });
  test("ningún archivo enlaza a las direcciones eliminadas", () => {
    const malos = [];
    const recorrer = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const ruta = join(dir, e.name);
        if (e.isDirectory()) recorrer(ruta);
        else if (/\.tsx?$/.test(e.name) && /["'`]\/club\/(jugadores|gestion\/(asistencia|sesiones|dashboard|pagos))/.test(readFileSync(ruta, "utf8"))) malos.push(ruta.replace(src, ""));
      }
    };
    recorrer(src);
    assert.deepEqual(malos, [], "enlaces a direcciones que ya no existen");
  });
});

describe("Inicio y el tema del delegado (2026-12-06)", () => {
  const layout = leer("app/(club)/layout.tsx");
  test("el delegado usa el tema «Cancha», como el organizador", () => {
    assert.match(layout, /tema-cancha \$\{display\.variable\} \$\{body\.variable\}/);
    assert.match(layout, /Barlow_Condensed/);
    assert.match(layout, /DM_Sans/);
  });
  test("el logo y el ingreso llevan a Inicio (/club/gestion)", () => {
    assert.match(layout, /const HOME = "\/club\/gestion"/);
    assert.match(layout, /<MobileTopBar homeHref=\{HOME\}/);
    assert.match(layout, /<TopNav items=\{items\} homeHref=\{HOME\}/);
    assert.match(leer("app/(club)/club/page.tsx"), /safeInternalPath\(params\.get\("next"\), "\/club\/gestion"\)/);
  });
  test("la pantalla se llama Inicio y las secciones no dibujan la tarjeta del club", () => {
    assert.match(leer("app/(club)/club/gestion/page.tsx"), /title="Inicio"/);
    assert.doesNotMatch(leer("app/(club)/_components/club-section.tsx"), /MyClubCard/);
  });
});

describe("la fila de pestañas de Inicio (2026-12-06)", () => {
  test("la sección deja un espacio a la izquierda de las pestañas, antes de ellas", () => {
    const s = leer("app/(club)/_components/club-section.tsx");
    assert.match(s, /export function InTabsRow/);
    assert.match(s, /<div ref=\{setSlot\}[^>]*\/>\s*<div className="min-w-0 flex-1">\s*<Tabs/);
  });
  test("Dashboard y Pagos ponen ahí el MonthPicker, y Pagos ya no tiene el botón de cuota en esa fila ni su fila de mes", () => {
    const dash = leer("app/(club)/club/gestion/_components/dashboard-view.tsx");
    assert.match(dash, /<InTabsRow>\s*<MonthPicker/);
    assert.doesNotMatch(dash, /aria-label="Mes anterior"/, "ya no hay flechas de mes sueltas");
    const pagos = leer("app/(club)/club/gestion/_components/pagos-view.tsx");
    assert.match(pagos, /<InTabsRow>\s*<MonthPicker/);
    assert.doesNotMatch(pagos, /aria-label="Mes anterior"/, "Pagos usa el mismo selector de mes");
    assert.doesNotMatch(pagos, /<InTabsRow>[^]*?Definir cuota[^]*?<\/InTabsRow>/, "«Definir cuota» ya no va en la fila de pestañas");
  });
  test("en Pagos, el card «Recaudado» lleva un lápiz que edita la cuota", () => {
    const pagos = leer("app/(club)/club/gestion/_components/pagos-view.tsx");
    assert.match(pagos, /aria-label="Editar la cuota"[^]*?actionIcons\.edit/);
    assert.match(pagos, /onClick=\{\(\) => setSettingsOpen\(true\)\}\s*aria-label="Editar la cuota"/);
  });
});

describe("MonthPicker (2026-12-06)", () => {
  const mp = leer("_components/month-picker.tsx");
  test("el botón lleva el ícono de calendario del design system y el mes con tres letras", () => {
    assert.match(mp, /import \{ CalendarIcon \} from "\.\/picklist-icons"/);
    assert.match(mp, /<CalendarIcon \/>/);
    assert.match(mp, /const MESES = \["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"\]/);
    assert.match(mp, /\$\{name\}\. \$\{month\.slice\(0, 4\)\}/, "«Dic. 2026»");
  });
  test("el ícono de calendario es uno solo, compartido con el selector de fecha", () => {
    assert.match(leer("_components/picklist-icons.tsx"), /export function CalendarIcon/);
    assert.match(leer("_components/date-picker.tsx"), /<CalendarIcon/);
    assert.doesNotMatch(leer("_components/date-picker.tsx"), /M2\.5 2h11a\.5\.5/, "el DatePicker ya no trae su propio dibujo");
  });
  test("solo se pueden elegir los meses con datos", () => {
    assert.match(mp, /const enabled = available\.has\(month\)/);
    assert.match(mp, /disabled=\{!enabled\}/);
  });
});
