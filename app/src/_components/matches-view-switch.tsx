"use client";

import { useState, type ReactNode } from "react";
import { Tabs } from "./tabs";

type Vista = "cuadro" | "lista";
const PARAM = "modo";

function fromUrl(): Vista | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get(PARAM);
  return v === "cuadro" || v === "lista" ? v : null;
}

/**
 * Partidos de un torneo de eliminación (especificación 029): los partidos y las llaves son lo mismo, así que van en una sola
 * pestaña con dos vistas, **Cuadro** (por omisión) y **Lista** (los partidos por fecha). Es el tab `segmented` de segundo nivel.
 * Con `syncUrl` la vista va en la URL (`?modo=lista`): un enlace compartido abre donde estaba quien lo compartió.
 */
export function MatchesViewSwitch({ cuadro, lista, syncUrl = false, className = "" }: { cuadro: ReactNode; lista: ReactNode; syncUrl?: boolean; className?: string }) {
  const [vista, setVista] = useState<Vista>(() => (syncUrl ? fromUrl() : null) ?? "cuadro");

  function pick(next: Vista) {
    setVista(next);
    if (syncUrl) {
      const params = new URLSearchParams(window.location.search);
      params.set(PARAM, next);
      window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}${window.location.hash}`);
    }
  }

  return (
    <div className={className}>
      <Tabs
        variant="segmented"
        label="Vista de los partidos"
        value={vista}
        onChange={pick}
        tabs={[
          { key: "cuadro", label: "Cuadro" },
          { key: "lista", label: "Lista" },
        ]}
        className="mb-4 px-4"
      />
      {vista === "cuadro" ? cuadro : lista}
    </div>
  );
}
