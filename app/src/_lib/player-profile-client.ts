"use client";

import { useEffect, useState } from "react";
import type { PlayerProfileSummary } from "./player-profile-server";

export type { PlayerProfileSummary, PlayerMatchSummary } from "./player-profile-server";

/** Los partidos del jugador para su perfil (GET /api/me/perfil-jugador): su forma, el próximo partido y la actividad reciente. */
export function usePlayerProfileSummary() {
  const [summary, setSummary] = useState<PlayerProfileSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me/perfil-jugador")
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? "No se pudo cargar");
        return data as PlayerProfileSummary;
      })
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { summary, error, loading: summary === null && !error };
}
