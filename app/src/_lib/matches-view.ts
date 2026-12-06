"use client";

import { useSyncExternalStore } from "react";

/**
 * La vista de los partidos de un torneo de eliminación (especificación 029): **Cuadro** (por omisión) o **Lista**.
 *
 * El selector (`MatchesViewToggle`) vive en la fila de pestañas de cada pantalla, junto a «Acciones» o «Compartir», y la
 * vista (`MatchesViewSwitch`) en el contenido de más abajo: no comparten un padre cercano, así que la elección se guarda en un
 * estado compartido del módulo. Con `syncUrl` también va en la dirección (`?modo=lista`): un enlace compartido abre donde
 * estaba quien lo compartió.
 */
export type MatchesVista = "cuadro" | "lista";
const PARAM = "modo";

let current: MatchesVista = "cuadro";
let readFromUrl = false;
const listeners = new Set<() => void>();

function parse(): MatchesVista | null {
  const v = new URLSearchParams(window.location.search).get(PARAM);
  return v === "cuadro" || v === "lista" ? v : null;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): MatchesVista {
  // La primera lectura en el navegador toma la vista de la dirección, si la trae.
  if (!readFromUrl && typeof window !== "undefined") {
    readFromUrl = true;
    current = parse() ?? current;
  }
  return current;
}

function getServerSnapshot(): MatchesVista {
  return "cuadro";
}

/** Cambia la vista; con `syncUrl` la escribe en la dirección sin agregar una entrada al historial. */
export function setMatchesView(next: MatchesVista, syncUrl = false) {
  current = next;
  readFromUrl = true;
  if (syncUrl && typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    params.set(PARAM, next);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}${window.location.hash}`);
  }
  listeners.forEach((cb) => cb());
}

/** Vuelve a la vista por omisión (o a la de la dirección) al entrar a otro torneo. */
export function resetMatchesView(syncUrl = false) {
  const next = (syncUrl && typeof window !== "undefined" ? parse() : null) ?? "cuadro";
  if (next === current && readFromUrl) return;
  current = next;
  readFromUrl = true;
  listeners.forEach((cb) => cb());
}

export function useMatchesView(): MatchesVista {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
