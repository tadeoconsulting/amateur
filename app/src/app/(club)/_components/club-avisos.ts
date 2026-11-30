"use client";

import { useSyncExternalStore } from "react";
import { getMyRequests } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { notifyChanged, useRefetchOnChange } from "@/_lib/notifications-changed";

// Avisos del club (especificación 028): los clubes que un administrador inscribió directamente en un torneo. «Visto» se
// guarda en el navegador (la fecha del último aviso que se vio): no hay una tabla de notificaciones.
const KEY = "amateur:club-avisos-visto";
const EVENT = "amateur:club-avisos-visto";

function readSeen(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Los avisos de los últimos 30 días, cuántos no se vieron y cómo marcarlos como vistos. */
export function useClubAvisos() {
  const { data: avisos, loading, refetch } = useApi(() => getMyRequests({ avisos: "1" }));
  useRefetchOnChange(refetch);
  const seen = useSyncExternalStore(subscribe, readSeen, () => "");
  const unseen = (avisos ?? []).filter((a) => a.createdAt > seen).length;

  /** Deja vistos todos los avisos de hasta ahora (al abrir la pantalla de notificaciones). */
  const markSeen = () => {
    const last = (avisos ?? []).reduce((max, a) => (a.createdAt > max ? a.createdAt : max), seen);
    if (last === seen) return;
    try {
      window.localStorage.setItem(KEY, last);
    } catch {
      // Sin almacenamiento (ventana privada): la campana sigue contando, no pasa nada más.
    }
    window.dispatchEvent(new Event(EVENT));
    notifyChanged();
  };

  return { avisos: avisos ?? [], loading, unseen, markSeen };
}
