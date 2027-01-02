"use client";

import { AjustesShell, type AjustesGrupo } from "@/_components/ajustes-shell";
import { useAuth } from "@/lib/auth-context";
import { otherProfiles } from "@/lib/profiles";
import { useMyClub } from "@/_lib/use-my-club";
import { MyClubCard } from "../../_components/my-club-card";

// En escritorio, Ajustes tiene el menú a la izquierda y el contenido a la derecha (especificación 031). «Cambiar de perfil»
// y la tarjeta del club, que en el celular están en la lista, van en el menú.
export default function ClubAjustesLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { mine, missing } = otherProfiles(user?.roles ?? [], "CLUB_OWNER");
  const { club } = useMyClub();

  const grupos: AjustesGrupo[] = [
    {
      items: [
        { label: "Mi Ajustes", href: "/club/ajustes/perfil" },
        { label: "Cambiar contraseña", href: "/club/ajustes/contrasena" },
        { label: "Centro de ayuda", href: "/club/ajustes/ayuda" },
        { label: "Términos y condiciones", href: "/club/ajustes/terminos" },
        { label: "Políticas de privacidad", href: "/club/ajustes/privacidad" },
      ],
    },
    ...(mine.length > 0 || missing.length > 0
      ? [{ titulo: "Cambiar de perfil", items: [...mine.map((p) => ({ label: p.label, href: p.href })), ...(missing.length > 0 ? [{ label: "Crear nuevo perfil", href: "/seleccion-perfil" }] : [])] }]
      : []),
    { titulo: "Otros clubes", items: [{ label: "Otro club", href: "/club/ajustes/otro-club" }] },
  ];

  return (
    <AjustesShell basePath="/club/ajustes" grupos={grupos} encabezado={club ? <MyClubCard club={club} /> : undefined}>
      {children}
    </AjustesShell>
  );
}
