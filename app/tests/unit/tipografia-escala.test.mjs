// La escala tipográfica (especificación 026): los títulos usan uno de los cinco niveles y nada baja del mínimo de 12 px.
// Recorre `src/` sin la landing (tiene su propio estilo), el design system (muestra estilos) ni los correos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { titulo1, titulo2, titulo3, titulo4, titulo5, titularLanding, clickeable14, clickeable16, clickeable18 } from "../../src/_components/type-styles.ts";

const src = fileURLToPath(new URL("../../src/", import.meta.url));
const FUERA = ["design-system", "(landing)", "email-templates.ts", "type-styles.ts"];

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (FUERA.some((f) => p.includes(f))) return [];
    if (statSync(p).isDirectory()) return archivos(p);
    return /\.tsx?$/.test(n) ? [p] : [];
  });
}

const fuentes = archivos(src).map((p) => ({ archivo: relative(src, p), texto: readFileSync(p, "utf8") }));
/** Los tokens de tamaño, peso e interlineado de un estilo (sin la familia). */
const medidas = (estilo) => estilo.split(" ").filter((t) => /(^|:)text-|font-(bold|semibold|medium|normal)|leading-/.test(t));

// Mínimo: 12 px, salvo el párrafo de 10 px (2026-12-03): `font-body text-[10px]` en regular, sin letra de títulos ni negrita. 11 y 13 px no existen.
test("nada por debajo de 12 px ni en 11 o 13 px, salvo el párrafo de 10 px (font-body regular)", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    // Las iniciales dentro de un escudo (`textSize` de ClubCrest) son parte del dibujo, no texto para leer.
    for (const m of texto.matchAll(/(textSize="\s*)?text-\[(10|11|13)px\]/g)) {
      if (m[1]) continue;
      if (m[2] === "10") {
        const ini = texto.lastIndexOf('"', m.index);
        const fin = texto.indexOf('"', m.index);
        const clases = texto.slice(ini + 1, fin).split(/\s+/);
        const regular = clases.includes("font-body") && !clases.includes("font-heading") && !clases.some((c) => /^font-(bold|semibold|medium)$/.test(c));
        if (regular) continue;
      }
      malos.push(`${archivo}: ${m[0]}`);
    }
  }
  assert.deepEqual(malos, [], "usa text-xs (12 px, metadato) o text-sm (14 px); 10 px solo como font-body text-[10px] regular (parrafo10)");
});

// Los pesos de `font-body` (2026-12-03): regular o seminegrita; ni negrita ni peso medio. Los controles con su propia especificación
// (los tabs, el menú desplegable y el menú de la cuenta, especificación 024) conservan su negrita.
const CONTROLES = ["_components/tabs.tsx", "_components/picklist.tsx", "_components/account-menu.tsx"];
test("font-body no lleva font-bold ni font-medium: solo regular o font-semibold", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    if (CONTROLES.includes(archivo)) continue;
    for (const m of texto.matchAll(/["`]([^"`]*)["`]/g)) {
      const c = m[1].split(/\s+/);
      // La negrita de `font-body` solo existe en los clickeables de 16 y 18 px (2026-12-04); el peso medio, en ningún lado.
      if (c.includes("font-body") && (c.includes("font-medium") || (c.includes("font-bold") && !c.includes("text-base") && !c.includes("text-lg")))) malos.push(`${archivo}: ${m[1].slice(0, 80)}`);
    }
  }
  assert.deepEqual(malos, [], "usa font-semibold");
});

// 18 px en letra de títulos: un solo estilo, el H4 `font-heading text-lg font-bold` (igual en celular y escritorio). Era sin
// negrita hasta el 2026-12-03, cuando el usuario pidió que fuera negrita. Los ajustes `cancha:` quedan.
test("18 px en letra de títulos es el H4: font-heading text-lg font-bold", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    for (const m of texto.matchAll(/["`]([^"`]*)["`]/g)) {
      const c = m[1].split(/\s+/);
      if (!c.includes("font-heading") || c.some((t) => t.startsWith("cancha:"))) continue;
      const lgSinNegrita = c.includes("text-lg") && !c.includes("font-bold");
      const baseALg = c.includes("text-base") && c.includes("md:text-lg");
      if (lgSinNegrita || baseALg) malos.push(`${archivo}: ${m[1].slice(0, 80)}`);
    }
  }
  // Por líneas, además: un texto con comillas dentro (`"¡Gooooolll!"`) descompone el emparejamiento de arriba y se colaba (2026-12-04).
  for (const { archivo, texto } of fuentes) {
    for (const linea of texto.split("\n")) {
      const c = linea.split(/[\s"`{}=<>]+/);
      if (c.includes("font-heading") && c.includes("text-lg") && !c.includes("font-bold") && !c.some((t) => t.startsWith("cancha:"))) malos.push(`${archivo}: ${linea.trim().slice(0, 80)}`);
    }
  }
  assert.deepEqual(malos, [], "usa titulo4 (font-heading text-lg font-bold) de @/_components/type-styles");
});

// Etiqueta en letra de títulos (2026-11-29): «font-heading text-xs» va siempre en seminegrita, nunca en negrita. Los ajustes
// `cancha:font-bold` del organizador quedan.
test("font-heading text-xs va en seminegrita", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    for (const m of texto.matchAll(/["`]([^"`]*)["`]/g)) {
      const clases = m[1].split(/\s+/);
      if (clases.includes("font-heading") && clases.includes("text-xs") && clases.includes("font-bold")) malos.push(`${archivo}: ${m[1].slice(0, 80)}`);
    }
  }
  assert.deepEqual(malos, [], "usa font-heading text-xs font-semibold");
});

// Display (2026-11-29): 48 y 60 px son un solo estilo, `text-5xl md:text-6xl`, también en la landing. Los titulares de la
// landing que llegan a 72 px (`text-5xl sm:text-7xl`) son otro estilo y quedan.
test("las cifras grandes usan el display único (48 px celular, 60 px escritorio)", () => {
  const raiz = fileURLToPath(new URL("../../src/", import.meta.url));
  const todos = (dir) =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      if (p.includes("design-system") || p.endsWith("type-styles.ts")) return [];
      if (statSync(p).isDirectory()) return todos(p);
      return /\.tsx?$/.test(n) ? [p] : [];
    });
  const malos = [];
  for (const p of todos(raiz)) {
    for (const linea of readFileSync(p, "utf8").split("\n")) {
      const clases = linea.split(/[\s"`{}]+/);
      const sueltoSeis = clases.some((c) => /^(sm:|lg:|xl:)?text-6xl$/.test(c));
      const cinco = clases.includes("text-5xl");
      const conPar = clases.includes("md:text-6xl") || clases.includes("sm:text-7xl");
      if (sueltoSeis || (cinco && !conPar)) malos.push(`${relative(raiz, p)}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], "usa `display` de @/_components/type-styles: font-heading text-5xl md:text-6xl font-bold leading-none");
});

// H2 único (2026-12-03): `lc-display text-xl md:text-2xl` (la franja de la landing) era un segundo estilo para lo mismo que
// `font-heading text-xl font-bold md:text-2xl`; el estilo de sección es uno solo, en la plataforma y en la landing.
test("no hay un segundo estilo de sección: `lc-display` no lleva text-xl ni md:text-2xl", () => {
  const raiz = fileURLToPath(new URL("../../src/", import.meta.url));
  const todos = (dir) =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      if (p.includes("design-system")) return [];
      if (statSync(p).isDirectory()) return todos(p);
      return /\.tsx?$/.test(n) ? [p] : [];
    });
  const malos = [];
  for (const p of todos(raiz)) {
    for (const linea of readFileSync(p, "utf8").split("\n")) {
      const clases = linea.split(/[\s"`{}]+/);
      if (clases.includes("lc-display") && (clases.includes("text-xl") || clases.includes("md:text-2xl"))) malos.push(`${relative(raiz, p)}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], "el H2 es font-heading text-xl font-bold md:text-2xl");
});

// Escala de títulos (2026-12-03): el H1 es `font-heading text-4xl font-bold` (36 px fijo), el H3 `font-heading text-xl font-bold` (20 px
// fijo), el display `font-heading text-5xl md:text-6xl font-bold` y el H2 sigue en `text-xl md:text-2xl`. Ya no existen los
// tamaños 24/32 px del H1 ni 18/20 px del H3, ni una versión `lc-display` de estos estilos.
test("los estilos de título son uno por nivel: sin 24/32 px del H1 ni 18/20 px del H3, y sin `lc-display` de 36 a 60 px", () => {
  const raiz = fileURLToPath(new URL("../../src/", import.meta.url));
  const todos = (dir) =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      if (p.includes("design-system") || p.includes("/dev/") || p.endsWith("type-styles.ts")) return [];
      if (statSync(p).isDirectory()) return todos(p);
      return /\.tsx?$/.test(n) ? [p] : [];
    });
  const malos = [];
  for (const p of todos(raiz)) {
    for (const linea of readFileSync(p, "utf8").split("\n")) {
      const clases = linea.split(/[\s"`{}]+/);
      const h1Viejo = clases.includes("md:text-[32px]") || clases.includes("text-[32px]") || clases.includes("sm:text-2xl") || (clases.includes("text-2xl") && !clases.includes("md:text-2xl"));
      const h3Viejo = clases.includes("font-heading") && clases.includes("text-lg") && clases.includes("md:text-xl");
      const lcViejo = clases.includes("lc-display") && (clases.includes("text-4xl") || (clases.includes("text-5xl") && clases.includes("md:text-6xl")));
      // 30 px (2026-12-03): `font-heading text-3xl font-bold` y `lc-display text-3xl` se unieron al H1 de 36 px.
      const treinta = clases.includes("text-3xl") && (clases.includes("font-heading") || clases.includes("lc-display"));
      if (h1Viejo || h3Viejo || lcViejo || treinta) malos.push(`${relative(raiz, p)}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], "usa titulo1 (text-4xl), titulo3 (text-xl) o display de @/_components/type-styles");
});

// El nivel va con el elemento; el título de una tarjeta es un H4 en cualquier elemento salvo <h1>.
for (const [etiqueta, estilo, nombre] of [
  ["h1", titulo1, "titulo1"],
  ["h2", titulo2, "titulo2"],
  ["h3", titulo3, "titulo3"],
  ["h4", titulo4, "titulo4"],
  ["h5", titulo5, "titulo5"],
  ["h6", titulo5, "titulo5"],
]) {
  test(`los <${etiqueta}> con letra de títulos usan ${nombre}`, () => {
    // El H4 (título de tarjeta) y el H5 (encabezado chico, 16 px desde el 2026-12-03) valen en cualquier elemento salvo <h1>.
    const esTarjeta = (clases) =>
      etiqueta !== "h1" && [titulo4, titulo5].some((e) => medidas(e).every((t) => clases.includes(t))) && !clases.some((c) => c.startsWith("md:text-"));
    const malos = [];
    const re = new RegExp(`<${etiqueta}\\b[^>]*?className=\\{?["\`]([^"\`]*font-heading[^"\`]*)["\`]`, "g");
    for (const { archivo, texto } of fuentes) {
      for (const m of texto.matchAll(re)) {
        const clases = m[1].split(/\s+/);
        if (clases.includes("uppercase")) continue; // sobrelínea: es una etiqueta, no un título
        // Un ajuste con `cancha:` es una decisión ya tomada para el organizador (p. ej. el encabezado del día, 2026-11-16).
        if (clases.some((c) => c.startsWith("cancha:"))) continue;
        if (esTarjeta(clases)) continue;
        const faltan = medidas(estilo).filter((t) => !clases.includes(t));
        if (faltan.length) malos.push(`${archivo}: <${etiqueta}> sin ${faltan.join(" ")}`);
      }
    }
    assert.deepEqual(malos, [], `usa las medidas de ${nombre} (@/_components/type-styles)`);
  });
}

// Titular de la landing (2026-12-03): cinco variantes (`clamp(3rem,9vw,6.5rem)`, `clamp(3rem,8vw,6rem)`, `text-5xl sm:text-7xl`, el `lg:` del
// hero y la elegida) quedaron en una sola, `titularLanding` de type-styles. La franja `effort` (más grande, 168 px) es aparte.
test("los titulares grandes de la landing usan el titularLanding de type-styles", () => {
  const dir = fileURLToPath(new URL("../../src/app/(landing)/_components/", import.meta.url));
  const malos = [];
  for (const n of readdirSync(dir)) {
    if (!n.endsWith(".tsx") || n === "effort.tsx") continue;
    for (const linea of readFileSync(join(dir, n), "utf8").split("\n")) {
      const clases = linea.split(/[\s"`{}]+/);
      const grande = clases.some((c) => /^(sm:|lg:)?text-\[clamp\(/.test(c)) || clases.includes("sm:text-7xl");
      if (grande && !linea.includes(titularLanding)) malos.push(`${n}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], `usa ${titularLanding}`);
});

// Los titulares grandes de la landing van en altas y bajas (2026-12-03): `lc-display` pone mayúsculas, así que llevan `normal-case`.
test("los titulares grandes de la landing van en altas y bajas (normal-case)", () => {
  const dir = fileURLToPath(new URL("../../src/app/(landing)/_components/", import.meta.url));
  const malos = [];
  for (const n of readdirSync(dir)) {
    if (!n.endsWith(".tsx")) continue;
    for (const linea of readFileSync(join(dir, n), "utf8").split("\n")) {
      const clases = linea.split(/[\s"`{}]+/);
      if (clases.includes("lc-display") && clases.some((c) => /^text-\[clamp\(/.test(c)) && !clases.includes("normal-case")) malos.push(`${n}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], "agrega normal-case al titular");
});

// Párrafo base (2026-12-04): `font-body text-base`, `font-body` sin tamaño y `font-mono text-base` se unieron en `font-body text-base`.
test("los párrafos van todos en font-body: sin font-mono ni font-body suelto en «(tú)»", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    for (const linea of texto.split("\n")) {
      const c = linea.split(/[\s"`{}=<>]+/);
      // Ni `font-mono`: los párrafos, incluidos los códigos y contraseñas que se muestran, van en la misma letra (2026-12-04).
      if (c.includes("font-mono")) malos.push(`${archivo}: ${linea.trim().slice(0, 80)}`);
      // Un `font-body font-normal` sin ningún tamaño heredaba el del texto de al lado: lleva text-base.
      if (c.includes("font-body") && c.includes("font-normal") && !c.some((t) => /^text-(xs|sm|base|lg|xl|[2-9]xl|\[)/.test(t))) malos.push(`${archivo}: ${linea.trim().slice(0, 80)}`);
    }
  }
  assert.deepEqual(malos, [], "usa font-body text-base (parrafo de @/_components/type-styles)");
});

// Clickeables (2026-12-04): tres estilos, siempre en DM Sans: 18 px negrita, 16 px negrita y 14 px seminegrita. Se revisa por líneas los
// elementos que se tocan (`cursor-pointer`) con letra de títulos o de texto; las excepciones son las que heredan el tamaño o lo toman de otro
// lugar de la misma clase (sin tamaño propio en la línea).
test("los clickeables usan uno de los tres estilos en DM Sans (18 y 16 px negrita, 14 px seminegrita)", () => {
  const permitidos = [clickeable18, clickeable16, clickeable14].map((e) => e.split(" "));
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    if (archivo === "_components/field-styles.ts") continue; // las opciones de los desplegables son parte de los campos (especificación 022)
    for (const linea of texto.split("\n")) {
      const c = linea.split(/[\s"`{}=<>]+/);
      if (!c.includes("cursor-pointer")) continue;
      if (!(c.includes("font-heading") || c.includes("font-body"))) continue;
      const tamanos = c.filter((t) => /^text-(xs|sm|base|lg|xl|2xl)$/.test(t));
      if (tamanos.length === 0) continue;
      const esUno = permitidos.some((p) => p.every((t) => c.includes(t)));
      if (!esUno) malos.push(`${archivo}: ${linea.trim().slice(0, 100)}`);
    }
  }
  assert.deepEqual(malos, [], "usa clickeable18, clickeable16 o clickeable14 de @/_components/type-styles");
});

// Etiquetas (2026-12-04): tres estilos en DM Sans y seminegrita (16, 14 y 12 px). Un rótulo de 12 o 14 px ya no va en letra de títulos: solo los
// encabezados `<h1>`…`<h6>` (que tienen su propio nivel) llevan `font-heading` en esos tamaños.
test("los rótulos de 12 y 14 px van en DM Sans, no en letra de títulos", () => {
  const malos = [];
  for (const { archivo, texto } of fuentes) {
    for (const linea of texto.split("\n")) {
      const c = linea.split(/[\s"`{}=<>]+/);
      if (!c.includes("font-heading") || !(c.includes("text-xs") || c.includes("text-sm"))) continue;
      if (/<h[1-6]\b/.test(linea) || c.includes("text-xl") || c.includes("text-2xl")) continue;
      malos.push(`${archivo}: ${linea.trim().slice(0, 90)}`);
    }
  }
  assert.deepEqual(malos, [], "usa etiqueta14 o etiqueta12 de @/_components/type-styles (font-body font-semibold)");
});

// Etiquetas, solo tres (2026-12-04): el inventario (que regenera `scripts/inventario-tipografias.mjs`) no puede traer otra combinación.
test("el inventario de Etiquetas tiene solo tres estilos: DM Sans seminegrita de 16, 14 y 12 px", async () => {
  const { inventario } = await import("../../src/app/design-system/tipografias/inventario.ts");
  const malos = inventario
    .filter((e) => e.rol === "etiqueta")
    .filter((e) => !(e.familia === "font-body" && e.peso === "semibold" && ["base", "sm", "xs"].includes(e.tamano) && e.variantes === ""))
    .map((e) => `${e.familia} ${e.tamano} ${e.peso} ${e.variantes} (${e.archivos[0]})`);
  assert.deepEqual(malos, [], "una etiqueta es etiqueta16, etiqueta14 o etiqueta12 de @/_components/type-styles; vuelve a correr el inventario");
});
