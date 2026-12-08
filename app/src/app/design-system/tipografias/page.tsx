"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs } from "@/_components/tabs";
import * as tipo from "@/_components/type-styles";
import { fecha, inventario, type EstiloEnUso, type Papel } from "./inventario";
import { Barlow_Condensed } from "next/font/google";
import "../../(landing)/_components/landing.css";

// La misma carga que la landing (`landing-shell.tsx`), para que `lc-display` se vea con su letra.
const landingDisplay = Barlow_Condensed({ variable: "--font-lc-display", subsets: ["latin"], weight: ["600", "700", "800"] });

// Especificación 026. Cada fila es la combinación real de clases que usa la plataforma (sacada del código por
// `scripts/inventario-tipografias.mjs`), agrupada por su papel (título, subtítulo, párrafo, clickeable, etiqueta) y dibujada
// con esas mismas clases para compararlas. Arriba de cada papel va la ESCALA (confirmada el 2026-11-29), con los estilos reales
// de `@/_components/type-styles`.
// Con el botón de tema del design system se ve en «Cancha» y en claro: los dos con Barlow Condensed + DM Sans (2026-11-29).

type Propuesta = { nombre: string; clases: string; medida: string; constante?: string };

const PAPELES: { key: Papel; label: string; que: string; propuesta: Propuesta[] }[] = [
  {
    key: "titulo",
    label: "Títulos",
    que: "Cinco niveles, del título de la página al encabezado chico: <h1>…<h6>, o letra de títulos de 16 px o más. El título de una tarjeta es un H4 y el encabezado chico de una tarjeta o lista, un H5, en cualquier elemento.",
    propuesta: [
      { nombre: "H1 · Título de página", clases: tipo.titulo1, medida: "36 px (2,25 rem) en celular y escritorio · interlineado 1,25" },
      { nombre: "Título de sección del menú (delegado)", clases: tipo.tituloSeccionMenu, medida: "20 px (1,25 rem) celular, como el H2 · 36 px (2,25 rem) escritorio, como el H1 · interlineado 1,25" },
      { nombre: "H2 · Título de sección", clases: tipo.titulo2, medida: "20 px (1,25 rem) · 24 px (1,5 rem) · interlineado 1,25. El único estilo de sección, también en la franja de la landing" },
      { nombre: "H3 · Título de bloque", clases: tipo.titulo3, medida: "20 px (1,25 rem) en celular y escritorio · interlineado 1,375" },
      { nombre: "H4 · Subtítulo y título de tarjeta", clases: tipo.titulo4, medida: "18 px (1,125 rem) en ambos · negrita · interlineado 1,375. El único estilo de 18 px" },
      { nombre: "H5 · Encabezado chico", clases: tipo.titulo5, medida: "16 px (1 rem) en celular y escritorio · negrita · interlineado 1,375. Reemplaza a las versiones de 12 y 14 px" },
      { nombre: "86%", clases: `tabular-nums ${tipo.display}`, medida: "Display · cifra grande: 48 px (3 rem) celular · 60 px (3,75 rem) escritorio · interlineado 1. Une a text-5xl y text-6xl; también en la landing" },
      { nombre: "Fixture", clases: tipo.titularLanding, medida: "Titular de la landing (lc-display): 52 px (3,25 rem) en celular, hasta 104 px (6,5 rem) en pantallas anchas · 11,5 % del ancho · altas y bajas (normal-case). El único titular grande de la landing; solo ella lo usa" },
    ],
  },
  {
    key: "parrafo",
    label: "Párrafos",
    que: "Texto corrido y notas: font-body en siete tamaños (32, 24, 20, 16, 14, 12 y 10 px). De 32 a 16 px en regular y seminegrita; 14, 12 y 10 px solo regular.",
    propuesta: [
      { nombre: "Párrafo 32 px · regular", clases: tipo.parrafo32, medida: "32 px (2 rem) en ambos · interlineado 1,25" },
      { nombre: "Párrafo 32 px · seminegrita", clases: tipo.parrafo32Semibold, medida: "32 px (2 rem) · seminegrita" },
      { nombre: "Párrafo 24 px · regular", clases: tipo.parrafo24, medida: "24 px (1,5 rem) en ambos · interlineado 1,25" },
      { nombre: "Párrafo 24 px · seminegrita", clases: tipo.parrafo24Semibold, medida: "24 px (1,5 rem) · seminegrita" },
      { nombre: "Párrafo 20 px · regular", clases: tipo.parrafo20, medida: "20 px (1,25 rem) en ambos · interlineado 1,375" },
      { nombre: "Párrafo 20 px · seminegrita", clases: tipo.parrafo20Semibold, medida: "20 px (1,25 rem) · seminegrita" },
      { nombre: "Párrafo 16 px · regular", clases: tipo.parrafo, medida: "16 px (1 rem) en ambos · interlineado 1,5 (la base recomendada para leer)" },
      { nombre: "Párrafo 16 px · seminegrita", clases: tipo.parrafoSemibold, medida: "16 px (1 rem) · seminegrita" },
      { nombre: "Párrafo 14 px · regular", clases: tipo.parrafoSecundario, medida: "14 px (0,875 rem) en ambos · descripciones y ayudas largas · solo regular" },
      { nombre: "Párrafo 12 px · regular", clases: tipo.metadato, medida: "12 px (0,75 rem) en ambos · fechas, contadores y notas · solo regular" },
      { nombre: "Párrafo 10 px · regular", clases: tipo.parrafo10, medida: "10 px (0,625 rem) en ambos · el mínimo, solo para párrafos y solo regular" },
    ],
  },
  {
    key: "clickeable",
    label: "Clickeables",
    que: "Todo lo que se toca: <button>, <a>, <Link>, <summary>, o con cursor-pointer / hover:. Solo tres estilos, en DM Sans: 18 px y 16 px en negrita, 14 px en seminegrita.",
    propuesta: [
      { nombre: "Clickeable 18 px · negrita", clases: tipo.clickeable18, medida: "18 px (1,125 rem) en ambos · DM Sans · llamadas grandes" },
      { nombre: "Clickeable 16 px · negrita", clases: tipo.clickeable16, medida: "16 px (1 rem) en ambos · DM Sans · botones (btnSolid, btnOutline, btnText), el tab principal y la barra de abajo · alto mínimo 44 px" },
      { nombre: "Clickeable 14 px · seminegrita", clases: tipo.clickeable14, medida: "14 px (0,875 rem) en ambos · DM Sans · tabs, enlaces de acción y filas de las tablas" },
      { nombre: "Enlace en un texto", clases: `font-body text-base ${tipo.enlace}`, medida: "Hereda el tamaño del texto donde está · seminegrita y subrayado. No entra en los tres estilos" },
    ],
  },
  {
    key: "etiqueta",
    label: "Etiquetas",
    que: "Lo que no es título, párrafo ni clickeable: etiquetas de campo, chips, estados y cifras chicas. Tres estilos, en DM Sans y seminegrita: 16, 14 y 12 px.",
    propuesta: [
      { nombre: "Etiqueta 16 px · seminegrita", clases: tipo.etiqueta16, medida: "16 px (1 rem) en ambos · DM Sans · cifras de una fila (marcadores, minutos) y rótulos destacados" },
      { nombre: "Etiqueta 14 px · seminegrita", clases: tipo.etiqueta14, medida: "14 px (0,875 rem) en ambos · DM Sans · la etiqueta de un campo (el componente Label), nombres en listas y chips" },
      { nombre: "Metadato 12 px · seminegrita", clases: tipo.etiqueta12, medida: "12 px (0,75 rem) en ambos · DM Sans · chips de estado, encabezados de columna y contadores. El texto de 12 px en regular es un párrafo" },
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
        <h1 className="mt-2 font-heading text-4xl font-bold text-text-primary">Tipografías en uso</h1>
        <p className="mt-3 max-w-2xl font-body text-base leading-relaxed text-text-secondary">
          Todas las combinaciones de familia, tamaño y peso que usa hoy la plataforma ({inventario.length} estilos, {total} usos), agrupadas
          por su papel. Arriba de cada papel, la escala confirmada. El papel se deduce del elemento y las clases: revisarlo. Foto del código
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

      <section className={`${landingDisplay.variable} mt-6 rounded-xl border border-verification/60 p-4`}>
        <p className="font-body text-xs font-semibold uppercase tracking-wider text-verification">Escala · confirmada el 2026-11-29</p>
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
