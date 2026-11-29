"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs } from "@/_components/tabs";
import { fecha, inventario, type EstiloEnUso, type Papel } from "./inventario";
import { Barlow_Condensed } from "next/font/google";
import "../../(landing)/_components/landing.css";

// La misma carga que la landing (`landing-shell.tsx`), para que `lc-display` se vea con su letra.
const landingDisplay = Barlow_Condensed({ variable: "--font-lc-display", subsets: ["latin"], weight: ["600", "700", "800"] });

// Especificación 026. Cada fila es la combinación real de clases que usa la plataforma (sacada del código por
// `scripts/inventario-tipografias.mjs`), agrupada por su papel (título, subtítulo, párrafo, clickeable, etiqueta) y dibujada
// con esas mismas clases para compararlas. Arriba de cada papel va la PROPUESTA de escala (por confirmar con el usuario).
// Con el botón de tema del design system se ve en «Cancha» (Barlow Condensed + DM Sans) y en claro (Lexend + DM Sans).

type Propuesta = { nombre: string; clases: string; medida: string };

const PAPELES: { key: Papel; label: string; que: string; propuesta: Propuesta[] }[] = [
  {
    key: "titulo",
    label: "Títulos",
    que: "Nombran la página o una sección: <h1>, <h2>, o 20 px o más.",
    propuesta: [
      { nombre: "Título de página (h1)", clases: "font-heading text-2xl md:text-[32px] font-bold leading-tight", medida: "24 px (1,5 rem) celular · 32 px (2 rem) escritorio · interlineado 1,2" },
      { nombre: "Título de sección (h2)", clases: "font-heading text-xl md:text-2xl font-bold leading-tight", medida: "20 px (1,25 rem) · 24 px (1,5 rem) · interlineado 1,2" },
    ],
  },
  {
    key: "subtitulo",
    label: "Subtítulos",
    que: "Encabezan un bloque dentro de una sección (tarjeta, grupo): <h3>…<h6>, o font-heading de 16 a 18 px.",
    propuesta: [
      { nombre: "Subtítulo (h3)", clases: "font-heading text-base md:text-lg font-bold leading-snug", medida: "16 px (1 rem) · 18 px (1,125 rem) · interlineado 1,3" },
    ],
  },
  {
    key: "parrafo",
    label: "Párrafos",
    que: "Texto corrido: font-body de 14 px o más.",
    propuesta: [
      { nombre: "Párrafo", clases: "font-body text-base leading-normal", medida: "16 px (1 rem) en ambos · interlineado 1,5 (la base recomendada para leer)" },
      { nombre: "Párrafo secundario", clases: "font-body text-sm leading-normal", medida: "14 px (0,875 rem) en ambos · descripciones y ayudas largas" },
    ],
  },
  {
    key: "clickeable",
    label: "Clickeables",
    que: "Todo lo que se toca: <button>, <a>, <Link>, <summary>, o con cursor-pointer / hover:.",
    propuesta: [
      { nombre: "Botón", clases: "font-heading text-sm md:text-base font-bold", medida: "14 px (0,875 rem) · 16 px (1 rem), como btnSolid hoy · alto mínimo 44 px" },
      { nombre: "Enlace", clases: "font-body text-sm font-semibold underline underline-offset-2", medida: "Hereda el tamaño del texto donde está · seminegrita y subrayado" },
      { nombre: "Tab", clases: "font-body text-sm font-bold", medida: "14 px (0,875 rem), el componente Tabs (especificación 024)" },
    ],
  },
  {
    key: "etiqueta",
    label: "Etiquetas",
    que: "Lo que no es título, párrafo ni clickeable: etiquetas de campo, metadatos, chips, cifras. 12 px o menos, o font-heading chico.",
    propuesta: [
      { nombre: "Etiqueta de campo", clases: "font-body text-sm font-semibold", medida: "14 px (0,875 rem), el componente Label hoy" },
      { nombre: "Metadato", clases: "font-body text-xs", medida: "12 px (0,75 rem) en ambos · el mínimo: nada por debajo de 12 px" },
    ],
  },
];

const ORDEN = [
  { key: "usos", label: "Más usados" },
  { key: "tamano", label: "Por tamaño" },
];

const total = inventario.reduce((s, e) => s + e.usos, 0);

function clases(e: EstiloEnUso) {
  return [e.familia, e.tamano ? `text-${e.tamano}` : "", e.peso !== "normal" ? `font-${e.peso}` : "", e.variantes].filter(Boolean).join(" ");
}

export default function TipografiasPage() {
  const [papel, setPapel] = useState<string>("titulo");
  const [orden, setOrden] = useState("usos");
  const lista = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState<Record<string, { px: number; peso: string }>>({});

  const filas = inventario.filter((e) => e.rol === papel);
  const actual = PAPELES.find((p) => p.key === papel)!;
  const usosPapel = filas.reduce((s, e) => s + e.usos, 0);
  if (orden === "tamano") filas.sort((a, b) => (medida[clases(b)]?.px ?? 0) - (medida[clases(a)]?.px ?? 0) || b.usos - a.usos);

  // El tamaño (px) y el peso reales (cambia con el tema y con el ancho de pantalla), medido del texto de muestra.
  useEffect(() => {
    const medir = () => {
      const nuevo: Record<string, { px: number; peso: string }> = {};
      lista.current?.querySelectorAll<HTMLElement>("[data-clases]").forEach((el) => {
        const estilo = getComputedStyle(el);
        nuevo[el.dataset.clases!] = { px: Math.round(parseFloat(estilo.fontSize) * 10) / 10, peso: estilo.fontWeight };
      });
      setMedida(nuevo);
    };
    medir();
    const obs = new MutationObserver(medir);
    const main = document.querySelector("main");
    if (main) obs.observe(main, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", medir);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [papel]);

  return (
    <>
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-[0.08em] text-verification uppercase">Foundations</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-text-primary">Tipografías en uso</h1>
        <p className="mt-3 max-w-2xl font-body text-base leading-relaxed text-text-secondary">
          Todas las combinaciones de familia, tamaño y peso que usa hoy la plataforma ({inventario.length} estilos, {total} usos), agrupadas
          por su papel. Arriba de cada papel, la escala propuesta. El papel se deduce del elemento y las clases: revisarlo. Foto del código
          al {fecha}; se actualiza con{" "}
          <code className="rounded bg-brand-300 px-1 text-xs">node scripts/inventario-tipografias.mjs</code>.
        </p>
      </header>

      <Tabs
        variant="segmented"
        label="Papel"
        value={papel}
        onChange={setPapel}
        tabs={PAPELES.map((p) => ({ key: p.key, label: p.label, count: inventario.filter((e) => e.rol === p.key).length }))}
      />
      <p className="mt-4 max-w-2xl font-body text-sm text-text-secondary">{actual.que}</p>

      <section className="mt-6 rounded-xl border border-verification/60 p-4">
        <p className="font-body text-xs font-semibold uppercase tracking-wider text-verification">Propuesta · por confirmar</p>
        <div className="mt-3 space-y-4">
          {actual.propuesta.map((p) => (
            <div key={p.nombre} className="grid gap-2 md:grid-cols-[1fr_260px] md:items-center">
              <p className={`${p.clases} text-text-primary`}>{p.nombre}</p>
              <div className="font-body text-xs text-text-secondary">
                <p className="font-mono text-[11px] text-text-primary">{p.clases}</p>
                <p className="mt-1">{p.medida}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-bold text-text-primary">
          Hoy: {filas.length} estilos, {usosPapel} usos
        </h2>
        <Tabs variant="filters" label="Orden" value={orden} onChange={setOrden} tabs={ORDEN} />
      </div>

      <div ref={lista} className={`${landingDisplay.variable} mt-4 divide-y divide-brand-200 overflow-hidden rounded-xl border border-brand-200`}>
        {filas.map((e) => {
          const c = clases(e);
          return (
            <div key={c} className="grid gap-3 p-4 md:grid-cols-[1fr_260px] md:items-center">
              <p data-clases={c} className={`${c} truncate text-text-primary`}>
                Clausura 2026 · Fecha 3
              </p>
              <div className="font-body text-xs text-text-secondary">
                <p className="font-mono text-[11px] text-text-primary">{c}</p>
                <p className="mt-1">
                  {medida[c] ? `${medida[c].px} px · peso ${medida[c].peso}` : "…"} ·{" "}
                  <span className="font-semibold text-text-primary">{e.usos} usos</span> en {e.nArchivos} {e.nArchivos === 1 ? "archivo" : "archivos"}
                </p>
                <p className="mt-1 truncate" title={e.archivos.join("\n")}>
                  {e.archivos.map((a) => a.replace(/^app\//, "").replace(/\/page\.tsx$/, "")).join(" · ")}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
