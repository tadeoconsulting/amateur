"use client";

import { useEffect, type ReactNode } from "react";
import { resetMatchesView, setMatchesView, useMatchesView, type MatchesVista } from "@/_lib/matches-view";
import { GridIcon, ListIcon, ViewToggle } from "./view-toggle";

/**
 * El par de botones **Cuadro / Lista** (especificación 029): cuadrícula y lista de dos franjas. Va en la fila de pestañas de la
 * pantalla, junto a «Acciones» o «Compartir» (`trailing` de `Tabs`), y cambia la vista de `MatchesViewSwitch`. Con `syncUrl`
 * la vista va en la dirección (`?modo=lista`).
 */
export function MatchesViewToggle({ syncUrl = true, className = "" }: { syncUrl?: boolean; className?: string }) {
  const vista = useMatchesView();
  return (
    <ViewToggle<MatchesVista>
      label="Vista de los partidos"
      value={vista}
      onChange={(next) => setMatchesView(next, syncUrl)}
      className={className}
      options={[
        { key: "cuadro", label: "Cuadro", icon: <GridIcon /> },
        { key: "lista", label: "Lista", icon: <ListIcon /> },
      ]}
    />
  );
}

/**
 * Partidos de un torneo de eliminación (especificación 029): los partidos y las llaves son lo mismo, así que van en una sola
 * pestaña con dos vistas, **Cuadro** (por omisión) y **Lista** (los partidos por fecha). El selector (`MatchesViewToggle`) va
 * en la fila de pestañas de la pantalla (`toggle="external"`); con `toggle="inline"` (por omisión) se dibuja arriba del
 * contenido, alineado a la derecha, para las pantallas que no tienen esa fila.
 */
export function MatchesViewSwitch({
  cuadro,
  lista,
  syncUrl = false,
  toggle = "inline",
  className = "",
}: {
  cuadro: ReactNode;
  lista: ReactNode;
  syncUrl?: boolean;
  toggle?: "inline" | "external";
  className?: string;
}) {
  const vista = useMatchesView();
  // Al entrar a un torneo, la vista parte de la dirección (si trae `modo`) o de «Cuadro»; no arrastra la del torneo anterior.
  useEffect(() => {
    resetMatchesView(syncUrl);
  }, [syncUrl]);

  return (
    <div className={className}>
      {toggle === "inline" && (
        <div className="mb-4 flex justify-end px-4">
          <MatchesViewToggle syncUrl={syncUrl} />
        </div>
      )}
      {vista === "cuadro" ? cuadro : lista}
    </div>
  );
}
