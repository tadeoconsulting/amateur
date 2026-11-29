// Genera `src/app/design-system/tipografias/inventario.ts`: cada combinación de familia + tamaño + peso que usa la plataforma hoy,
// con cuántas veces aparece y en qué archivos. Sirve para comparar los estilos y unificarlos (especificación 026).
// Uso: `node scripts/inventario-tipografias.mjs` desde `app/`. No cuenta el design system (muestra estilos, no los usa).
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = "src";
const SALIDA = "src/app/design-system/tipografias/inventario.ts";
const PREFIJO = "(?:(sm|md|lg|xl|cancha):)?";
const TAMANO = new RegExp(`^${PREFIJO}text-(xs|sm|base|lg|xl|[2-9]xl|\\[\\d+(?:\\.\\d+)?(?:px|rem)\\])$`);
const PESO = new RegExp(`^${PREFIJO}font-(thin|light|normal|medium|semibold|bold|extrabold|black)$`);
const FAMILIA = new RegExp(`^${PREFIJO}(font-heading|font-body|font-mono|lc-display)$`);
const CADENA = /(?:`|")([^"`]*\b(?:font-heading|font-body|lc-display|font-mono)\b[^"`]*)/g;

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return p.includes("design-system") ? [] : archivos(p);
    return /\.tsx?$/.test(n) ? [p] : [];
  });
}

const combos = new Map();
for (const archivo of archivos(SRC)) {
  const rel = relative(SRC, archivo);
  for (const m of readFileSync(archivo, "utf8").matchAll(CADENA)) {
    let familia = null, tamano = null, peso = null;
    const variantes = [];
    for (const t of m[1].split(/\s+/)) {
      const f = FAMILIA.exec(t), s = TAMANO.exec(t), w = PESO.exec(t);
      if (f && !f[1]) familia = f[2];
      else if (s && !s[1]) tamano = s[2];
      else if (w && !w[1]) peso = w[2];
      else if (s || w) variantes.push(t);
    }
    if (!familia) continue;
    const clave = [familia, tamano ?? "", peso ?? "normal", variantes.sort().join(" ")].join("|");
    const c = combos.get(clave) ?? { familia, tamano, peso: peso ?? "normal", variantes: variantes.join(" "), usos: 0, archivos: new Map() };
    c.usos++;
    c.archivos.set(rel, (c.archivos.get(rel) ?? 0) + 1);
    combos.set(clave, c);
  }
}

const filas = [...combos.values()]
  .map((c) => ({
    familia: c.familia,
    tamano: c.tamano,
    peso: c.peso,
    variantes: c.variantes,
    usos: c.usos,
    nArchivos: c.archivos.size,
    archivos: [...c.archivos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a),
  }))
  .sort((a, b) => a.familia.localeCompare(b.familia) || b.usos - a.usos);

const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
writeFileSync(
  SALIDA,
  `// Generado por \`node scripts/inventario-tipografias.mjs\` el ${hoy}. No editar a mano: volver a correr el script.
// Cada combinación de familia + tamaño + peso que usa la plataforma (sin contar el design system).

export type EstiloEnUso = {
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
console.log(`${filas.length} combinaciones, ${filas.reduce((s, f) => s + f.usos, 0)} usos → ${SALIDA}`);
