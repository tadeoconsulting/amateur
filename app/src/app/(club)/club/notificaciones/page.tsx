"use client";

import { metadato, parrafo, parrafoSecundario, titulo2, tituloPaginaDelegado } from "@/_components/type-styles";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { getMyRequests } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { useRefetchOnChange } from "@/_lib/notifications-changed";
import { timeAgo } from "@/_lib/time-ago";
import { PageSpinner } from "@/_components/spinner";
import { btnOutline } from "@/_components/button-styles";
import { useClubAvisos } from "../../_components/club-avisos";
import { StaffInvitations } from "../../_components/staff-invitations";

/**
 * Notificaciones del club (especificación 028), lo que abre la campana: las invitaciones a torneos por responder (se
 * responden en Torneos → Solicitudes), las invitaciones a sumarse al staff de un club (se responden acá) y los avisos de los últimos 30 días, como «Amateur inscribió a tu equipo en un torneo». Al
 * abrirla, los avisos quedan vistos y la campana deja de contarlos.
 */
export default function ClubNotificacionesPage() {
  const { avisos, loading, markSeen } = useClubAvisos();
  const { data: requests, refetch } = useApi(() => getMyRequests());
  useRefetchOnChange(refetch);
  const invites = (requests ?? []).filter((r) => r.kind === "invite");

  // Marca vistos los avisos una vez cargados (con la función de este render: el ref evita volver a registrar el efecto).
  const markSeenRef = useRef(markSeen);
  useEffect(() => {
    markSeenRef.current = markSeen;
  });
  useEffect(() => {
    if (!loading) markSeenRef.current();
  }, [loading, avisos.length]);

  if (loading || !requests) return <PageSpinner />;

  return (
    <div className="w-full px-4 pt-4 pb-8">
      <h1 className={`${tituloPaginaDelegado} text-text-primary`}>Notificaciones</h1>

      {invites.length > 0 && (
        <section className="mt-6" aria-labelledby="por-responder">
          <h2 id="por-responder" className={`${titulo2} text-text-primary`}>
            Por responder
          </h2>
          <div className="mt-3 rounded-xl border border-border-primary p-4">
            <p className={`${parrafo} text-text-primary`}>
              {invites.length === 1 ? "Tienes 1 invitación a un torneo." : `Tienes ${invites.length} invitaciones a torneos.`}
            </p>
            <Link href="/club/torneos?tab=solicitudes" className={`${btnOutline} mt-3 w-full`}>
              Ver solicitudes
            </Link>
          </div>
        </section>
      )}

      {/* Invitaciones para sumarse al staff de un club (delegado, DT, asistente): se aceptan o rechazan acá mismo. */}
      <StaffInvitations title="Invitaciones a un club" className="mt-6" />

      <section className="mt-6" aria-labelledby="avisos">
        <h2 id="avisos" className={`${titulo2} text-text-primary`}>
          Avisos
        </h2>
        {avisos.length === 0 ? (
          <p className={`mt-3 ${parrafoSecundario} text-text-secondary`}>No tienes avisos en los últimos 30 días.</p>
        ) : (
          <ul className="mt-3 flex flex-col">
            {avisos.map((a) => (
              <li key={a.id} className="flex items-start gap-3 border-b border-brand-200 py-3 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className={`${parrafo} text-text-primary`}>
                    Amateur inscribió a <span className="font-semibold">{a.club.name}</span> en{" "}
                    <span className="font-semibold">{a.tournament.name}</span>
                  </p>
                  <p className={`mt-0.5 ${metadato} text-text-secondary`}>{timeAgo(a.createdAt)}</p>
                </div>
                <Link href={`/club/torneos/${a.tournament.id}`} className={`${btnOutline} shrink-0`}>
                  Ver torneo
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
