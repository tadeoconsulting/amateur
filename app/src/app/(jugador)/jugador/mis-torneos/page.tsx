"use client";

import Link from "next/link";
import { getMatches, getTournaments } from "@/_lib/api";
import { ChampionSeal } from "@/_components/champion-banner";
import { useApi } from "@/_lib/use-api";
import { useAuth } from "@/lib/auth-context";
import { PageSpinner } from "@/_components/spinner";
import { parrafoSecundario, titulo2, titulo4, tituloPaginaDelegado } from "@/_components/type-styles";

function JugadorMisTorneosContent({ userId }: { userId: string }) {
  // Los torneos del jugador son los de los partidos de su club (mismo dato que "Actividad").
  const { data: matches, loading } = useApi(() => getMatches({ playerId: userId }));
  // Solo para el sello del campeón de los torneos terminados (especificación 027).
  const { data: withChampion } = useApi(() => getTournaments({ playerId: userId, status: "finalizado" }));
  const championOf = new Map((withChampion ?? []).map((t) => [t.id, t.champion]));

  if (loading) return <PageSpinner />;

  const tournaments = [...new Map((matches ?? []).flatMap((m) => (m.tournament ? [[m.tournament.id, m.tournament] as const] : []))).values()].sort(
    (a, b) => a.name.localeCompare(b.name)
  );

  return (
    <div className="w-full pb-8">
      <h1 className={`px-4 pt-4 ${tituloPaginaDelegado} text-text-primary`}>Torneos</h1>

      {tournaments.length === 0 ? (
        <div className="flex flex-col items-center px-6 pt-32 text-center">
          <h2 className={`${titulo2} text-text-primary`}>Sin torneos</h2>
          <p className={`mt-2 ${parrafoSecundario} text-text-secondary`}>Tu equipo todavía no juega ningún torneo.</p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-2 px-4">
          {tournaments.map((t) => (
            <li key={t.id}>
              <Link
                href={`/jugador/torneos/${t.id}`}
                className="flex items-center gap-3 rounded-xl border border-border-primary bg-surface-alt px-4 py-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-invert">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M6 3h12v5a6 6 0 01-12 0V3zM5 4H3a1 1 0 00-1 1v1.5a3 3 0 003 3h.5M19 4h2a1 1 0 011 1v1.5a3 3 0 01-3 3h-.5M8 14v3M16 14v3M7 17h10a1 1 0 011 1v2H6v-2a1 1 0 011-1z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${titulo4} text-text-primary`}>{t.name}</span>
                  {championOf.get(t.id) && <ChampionSeal club={championOf.get(t.id)} className="mt-1" />}
                </span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-text-primary">
                  <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function JugadorMisTorneosPage() {
  const { user, loading: loadingAuth } = useAuth();
  if (loadingAuth || !user) return <PageSpinner />;
  // `key`: ver el comentario en jugador/torneos/page.tsx.
  return <JugadorMisTorneosContent key={user.id} userId={user.id} />;
}
