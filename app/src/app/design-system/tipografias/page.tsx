"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs } from "@/_components/tabs";
import { fecha, inventario, type EstiloEnUso } from "./inventario";
import { Barlow_Condensed } from "next/font/google";
import "../../(landing)/_components/landing.css";

// La misma carga que la landing (`landing-shell.tsx`), para que `lc-display` se vea con su letra.
const landingDisplay = Barlow_Condensed({ variable: "--font-lc-display", subsets: ["latin"], weight: ["600", "700", "800"] });

// Especificación 026. Cada fila es la combinación real de clases que usa la plataforma (sacada del código por
// `scripts/inventario-tipografias.mjs`), dibujada con esas mismas clases para compararlas lado a lado. Con el botón de tema
// del design system se ve cómo queda en «Cancha» (Barlow Condensed + DM Sans) y en el tema claro (Lexend + DM Sans).

const FAMILIAS: { key: EstiloEnUso["familia"]; label: string; que: string }[] = [
  { key: "font-heading", label: "Títulos", que: "font-heading: Barlow Condensed en «Cancha», Lexend en el tema claro. Títulos, botones, etiquetas, cifras." },
  { key: "font-body", label: "Texto", que: "font-body: DM Sans en todos los ámbitos. Párrafos, descripciones, datos secundarios." },
  { key: "lc-display", label: "Landing", que: "lc-display: la letra de titulares de la landing (siempre en mayúsculas)." },
  { key: "font-mono", label: "Mono", que: "font-mono: código o identificadores." },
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
  const [familia, setFamilia] = useState<string>("font-heading");
  const [orden, setOrden] = useState("usos");
  const lista = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState<Record<string, { px: number; peso: string }>>({});

  const filas = inventario.filter((e) => e.familia === familia);
  const fam = FAMILIAS.find((f) => f.key === familia)!;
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
  }, [familia]);

  return (
    <>
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-[0.08em] text-verification uppercase">Foundations</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-text-primary">Tipografías en uso</h1>
        <p className="mt-3 max-w-2xl font-body text-base leading-relaxed text-text-secondary">
          Todas las combinaciones de familia, tamaño y peso que usa hoy la plataforma ({inventario.length} estilos, {total} usos), para
          compararlas y decidir cuáles quedan. Foto del código al {fecha}; se actualiza con{" "}
          <code className="rounded bg-brand-300 px-1 text-xs">node scripts/inventario-tipografias.mjs</code>.
        </p>
      </header>

      <Tabs
        variant="segmented"
        label="Familia"
        value={familia}
        onChange={setFamilia}
        tabs={FAMILIAS.map((f) => ({ key: f.key, label: f.label, count: inventario.filter((e) => e.familia === f.key).length }))}
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl font-body text-sm text-text-secondary">{fam.que}</p>
        <Tabs variant="filters" label="Orden" value={orden} onChange={setOrden} tabs={ORDEN} />
      </div>

      <div ref={lista} className={`${landingDisplay.variable} mt-6 divide-y divide-brand-200 overflow-hidden rounded-xl border border-brand-200`}>
        {filas.map((e) => {
          const c = clases(e);
          return (
            <div key={c} className="grid gap-3 p-4 md:grid-cols-[1fr_260px] md:items-center">
              <p data-clases={c} className={`${c} truncate text-text-primary ${familia === "lc-display" ? "lc-display" : ""}`}>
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
