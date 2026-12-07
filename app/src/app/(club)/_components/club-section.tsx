"use client";

import type { ReactNode } from "react";
import { Tabs } from "@/_components/tabs";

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
  return (
    <div className="w-full pb-4">
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-text-primary" aria-hidden="true">
            {icon}
          </span>
          <h1 className="font-heading text-4xl font-bold leading-tight text-text-primary">{title}</h1>
        </div>
      </div>

      <Tabs label={title} value={tab} onChange={onTab} tabs={[...tabs]} className="mt-4 px-4 pb-1" />

      {children}
    </div>
  );
}
