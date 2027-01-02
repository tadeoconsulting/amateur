"use client";

import { AjustesShell, type AjustesGrupo } from "@/_components/ajustes-shell";

// En escritorio, Ajustes tiene el menú a la izquierda y el contenido a la derecha (especificación 031).
const grupos: AjustesGrupo[] = [
  {
    items: [
      { label: "Mi Perfil", href: "/ajustes/perfil" },
      { label: "Mis sedes", href: "/ajustes/sedes" },
      { label: "Cambiar contraseña", href: "/ajustes/contrasena" },
      { label: "Centro de ayuda", href: "/ajustes/ayuda" },
      { label: "Términos y condiciones", href: "/ajustes/terminos" },
      { label: "Políticas de privacidad", href: "/ajustes/privacidad" },
    ],
  },
];

export default function AjustesLayout({ children }: { children: React.ReactNode }) {
  return (
    <AjustesShell basePath="/ajustes" grupos={grupos}>
      {children}
    </AjustesShell>
  );
}
