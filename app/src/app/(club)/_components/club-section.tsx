"use client";

import { tituloPaginaDelegado } from "@/_components/type-styles";
import { createContext, useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tabs } from "@/_components/tabs";

const SlotContext = createContext<HTMLElement | null>(null);

/**
 * Lo que va **a la izquierda de las pestañas**, en la misma fila (el selector de mes de Inicio). El contenido de un tab lo pone
 * ahí con este componente aunque se dibuje más abajo en el árbol; fuera de una `ClubSection`, no dibuja nada.
 */
export function InTabsRow({ children }: { children: ReactNode }) {
  const slot = useContext(SlotContext);
  return slot ? createPortal(children, slot) : null;
}

/**
 * El marco de una sección del delegado con tabs (Seguimiento e Inicio; especificación 023): un solo encabezado (ícono y título) y
 * los tabs de la sección, con el contenido del tab elegido debajo. Sin la tarjeta del club (2026-12-06): el club se ve y se edita
 * desde Ajustes. Las pantallas que antes eran
 * páginas sueltas son ahora el contenido de un tab, sin encabezado propio.
 */
export function ClubSection<K extends string>({
  title,
  icon,
  tabs,
  tab,
  onTab,
  children,
}: {
  title: string;
  icon: ReactNode;
  tabs: readonly { key: K; label: string }[];
  tab: K;
  onTab: (tab: K) => void;
  children: ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <div className="w-full pb-4">
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-text-primary" aria-hidden="true">
            {icon}
          </span>
          <h1 className={`${tituloPaginaDelegado} text-text-primary`}>{title}</h1>
        </div>
      </div>

      {/* Fila de las pestañas: a la izquierda, lo propio del tab (si lo hay: el mes de Inicio) y, al lado, las pestañas, que se desplazan si no caben. */}
      <div className="mt-4 flex items-start gap-2 px-4">
        <div ref={setSlot} className="flex shrink-0 items-center empty:hidden" />
        <div className="min-w-0 flex-1">
          <Tabs label={title} value={tab} onChange={onTab} tabs={[...tabs]} className="pb-1" />
        </div>
      </div>

      <SlotContext.Provider value={slot}>{children}</SlotContext.Provider>
    </div>
  );
}
