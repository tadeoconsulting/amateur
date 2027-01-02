"use client";

import { AjustesShell, type AjustesGrupo } from "@/_components/ajustes-shell";
import { usePendingInvitations } from "@/_lib/use-pending-invitations";

// En escritorio, Ajustes tiene el menú a la izquierda y el contenido a la derecha (especificación 031).
// «Mis equipos» es otra pantalla (sin este menú): se abre como un enlace normal.
export default function JugadorAjustesLayout({ children }: { children: React.ReactNode }) {
  const invitesPending = usePendingInvitations();
  const grupos: AjustesGrupo[] = [
    {
      items: [
        { label: "Mi Perfil", href: "/jugador/ajustes/perfil" },
        { label: "Mis equipos", href: "/jugador/equipos", badge: invitesPending },
        { label: "Cambiar contraseña", href: "/jugador/ajustes/contrasena" },
        { label: "Centro de ayuda", href: "/jugador/ajustes/ayuda" },
        { label: "Términos y condiciones", href: "/jugador/ajustes/terminos" },
        { label: "Políticas de privacidad", href: "/jugador/ajustes/privacidad" },
      ],
    },
  ];
  return (
    <AjustesShell basePath="/jugador/ajustes" grupos={grupos}>
      {children}
    </AjustesShell>
  );
}
