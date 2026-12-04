// Genera `src/app/design-system/tipografias/inventario.ts`: cada combinación de familia + tamaño + peso que usa la plataforma hoy,
// con su PAPEL (título, subtítulo, párrafo, clickeable o etiqueta), cuántas veces aparece y en qué archivos. Sirve para comparar los
// estilos y unificarlos (especificación 026). Uso: `node scripts/inventario-tipografias.mjs` desde `app/`. No cuenta el design
// system (muestra estilos, no los usa).
//
// El papel se deduce de cada uso, en este orden:
//   1. clickeable: el elemento es <button>, <a>, <Link> o <summary>, o las clases tienen `cursor-pointer` / `hover:`, o es un
//      estilo de botón (`button-styles.ts`).
//   2. título (cinco niveles, H1…H5): <h1>…<h6>, la letra de titulares de la landing, 20 px o más, o `font-heading` de 16 px o más.
//   3. párrafo: `font-body` de 14 px o más (o sin tamaño, que hereda el del texto).
//   4. etiqueta: lo demás (12 px o menos, `font-heading` chico en un <p>/<span>, <label>, campos, cifras y metadatos).
// Es una deducción: el design system la muestra para revisarla, no la aplica.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = "src";
const SALIDA = "src/app/design-system/tipografias/inventario.ts";
const PREFIJO = "(?:(sm|md|lg|xl|cancha):)?";
// También los tamaños fluidos de la landing (`text-[clamp(3rem,8vw,6rem)]`): sin leerlos, el titular parecía de 16 px.
const TAMANO = new RegExp(`^${PREFIJO}text-(xs|sm|base|lg|xl|[2-9]xl|\\[\\d+(?:\\.\\d+)?(?:px|rem)\\]|\\[clamp\\([^\\]]+\\)\\])$`);
const PESO = new RegExp(`^${PREFIJO}font-(thin|light|normal|medium|semibold|bold|extrabold|black)$`);
const FAMILIA = new RegExp(`^${PREFIJO}(font-heading|font-body|font-mono|lc-display)$`);
const CADENA = /(?:`|")([^"`]*\b(?:font-heading|font-body|lc-display|font-mono)\b[^"`]*)/g;
const PX = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60, "7xl": 72, "8xl": 96, "9xl": 128 };
const CLICK = new Set(["button", "a", "Link", "summary"]);

function px(tamano) {
  if (!tamano) return null;
  const m = /^\[(\d+(?:\.\d+)?)(px|rem)\]$/.exec(tamano);
  if (m) return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
  return PX[tamano] ?? null;
}

/**
 * El elemento JSX que lleva la clase: solo si la cadena es el `className` de un elemento (no una constante), es el último
 * `<Etiqueta` antes de ella (hasta 600 caracteres atrás).
 */
function etiqueta(texto, i) {
  if (!/className=\{?\s*(?:`|"|\w+\(\s*["`])?$/.test(texto.slice(Math.max(0, i - 40), i + 1))) return null;
  const todas = [...texto.slice(Math.max(0, i - 600), i).matchAll(/<([A-Za-z][\w.]*)\b/g)];
  return todas.length ? todas[todas.length - 1][1] : null;
}

function papel({ familia, tamano, peso, clasesTexto, tag, archivo }) {
  const n = px(tamano);
  if ((tag && CLICK.has(tag)) || /\b(cursor-pointer|hover:)/.test(clasesTexto) || archivo.endsWith("button-styles.ts")) return "clickeable";
  // Una cifra (marcador, dorsal, goles: `tabular-nums`) no es un título aunque sea grande: es un dato (salvo el display).
  // Una cifra de 20 px o más usa un estilo de título (H1, H2 o display).
  if (/\btabular-nums\b/.test(clasesTexto) && !(n !== null && n >= 20)) return "etiqueta";
  if (/^h[1-6]$/.test(tag ?? "") || familia === "lc-display" || (familia !== "font-body" && n !== null && n >= 20) || (familia === "font-heading" && n !== null && n >= 16)) return "titulo";
  if ((familia === "font-body" || familia === "font-mono") && (n === null || n >= 14) && !["label", "input", "textarea", "select"].includes(tag ?? "")) return "parrafo";
  // El texto en regular de 12 px o menos (fechas, contadores y notas) es el párrafo de 12 px regular de la escala de párrafos (2026-12-04).
  if (familia === "font-body" && peso === "normal" && n !== null && n <= 12 && !["label", "input", "textarea", "select"].includes(tag ?? "")) return "parrafo";
  return "etiqueta";
}

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return p.includes("design-system") ? [] : archivos(p);
    // `type-styles.ts` define la escala (sus comentarios no son usos).
    return /\.tsx?$/.test(n) && n !== "type-styles.ts" ? [p] : [];
  });
}

const combos = new Map();
for (const archivo of archivos(SRC)) {
  const rel = relative(SRC, archivo);
  const texto = readFileSync(archivo, "utf8");
  for (const m of texto.matchAll(CADENA)) {
    let familia = null, tamano = null, peso = null;
    const variantes = [];
    for (const t of m[1].split(/\s+/)) {
      const f = FAMILIA.exec(t), s = TAMANO.exec(t), w = PESO.exec(t);
      if (f && !f[1]) familia = f[2];
      else if (s && !s[1]) tamano = s[2];
      else if (w && !w[1]) peso = w[2];
      else if (s || w || t === "normal-case") variantes.push(t); // `normal-case`: los titulares de la landing en altas y bajas (2026-12-03)
    }
    if (!familia) continue;
    // Sin tamaño propio hereda el del texto de al lado (un énfasis en línea, una cifra dentro de otra): no cuenta como estilo.
    if (!tamano && (familia === "font-heading" || familia === "font-body")) continue;
    const rol = papel({ familia, tamano, peso: peso ?? "normal", clasesTexto: m[1], tag: etiqueta(texto, m.index), archivo: rel });
    const clave = [rol, familia, tamano ?? "", peso ?? "normal", variantes.sort().join(" ")].join("|");
    const c = combos.get(clave) ?? { rol, familia, tamano, peso: peso ?? "normal", variantes: variantes.join(" "), usos: 0, archivos: new Map() };
    c.usos++;
    c.archivos.set(rel, (c.archivos.get(rel) ?? 0) + 1);
    combos.set(clave, c);
  }
}

const filas = [...combos.values()]
  .map((c) => ({
    rol: c.rol,
    familia: c.familia,
    tamano: c.tamano,
    peso: c.peso,
    variantes: c.variantes,
    usos: c.usos,
    nArchivos: c.archivos.size,
    archivos: [...c.archivos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a),
  }))
  .sort((a, b) => a.rol.localeCompare(b.rol) || b.usos - a.usos);

const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
writeFileSync(
  SALIDA,
  `// Generado por \`node scripts/inventario-tipografias.mjs\` el ${hoy}. No editar a mano: volver a correr el script.
// Cada combinación de papel + familia + tamaño + peso que usa la plataforma (sin contar el design system).

export type Papel = "titulo" | "parrafo" | "clickeable" | "etiqueta";

export type EstiloEnUso = {
  /** Papel deducido de cada uso (ver el script). */
  rol: Papel;
  familia: "font-heading" | "font-body" | "font-mono" | "lc-display";
  /** Clase de tamaño sin \`text-\` (\`sm\`, \`[11px]\`…); null si lo hereda. */
  tamano: string | null;
  peso: string;
  /** Cambios por pantalla o tema (\`md:text-base\`, \`cancha:font-bold\`). */
  variantes: string;
  usos: number;
  nArchivos: number;
  archivos: string[];
};

export const fecha = "${hoy}";

export const inventario: EstiloEnUso[] = ${JSON.stringify(filas, null, 2)};
`
);
const porRol = filas.reduce((acc, f) => ({ ...acc, [f.rol]: [(acc[f.rol]?.[0] ?? 0) + 1, (acc[f.rol]?.[1] ?? 0) + f.usos] }), {});
console.log(`${filas.length} combinaciones, ${filas.reduce((s, f) => s + f.usos, 0)} usos → ${SALIDA}`);
console.log(Object.entries(porRol).map(([r, [n, u]]) => `${r}: ${n} estilos, ${u} usos`).join("\n"));
