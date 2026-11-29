// Generado por `node scripts/inventario-tipografias.mjs` el 2026-11-28. No editar a mano: volver a correr el script.
// Cada combinación de papel + familia + tamaño + peso que usa la plataforma (sin contar el design system).

export type Papel = "titulo" | "subtitulo" | "parrafo" | "clickeable" | "etiqueta";

export type EstiloEnUso = {
  /** Papel deducido de cada uso (ver el script). */
  rol: Papel;
  familia: "font-heading" | "font-body" | "font-mono" | "lc-display";
  /** Clase de tamaño sin `text-` (`sm`, `[11px]`…); null si lo hereda. */
  tamano: string | null;
  peso: string;
  /** Cambios por pantalla o tema (`md:text-base`, `cancha:font-bold`). */
  variantes: string;
  usos: number;
  nArchivos: number;
  archivos: string[];
};

export const fecha = "2026-11-28";

export const inventario: EstiloEnUso[] = [
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "",
    "usos": 79,
    "nArchivos": 55,
    "archivos": [
      "app/jugador/invitacion/page.tsx",
      "app/staff/invitacion/page.tsx",
      "_components/avatar-cropper.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "md:text-base",
    "usos": 75,
    "nArchivos": 47,
    "archivos": [
      "app/(admin)/admin/clubes/page.tsx",
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(admin)/admin/usuarios/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "",
    "usos": 67,
    "nArchivos": 35,
    "archivos": [
      "app/(organizador)/torneos/[id]/page.tsx",
      "app/(admin)/admin/clubes/page.tsx",
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "",
    "usos": 41,
    "nArchivos": 25,
    "archivos": [
      "app/(admin)/admin/usuarios/page.tsx",
      "app/(admin)/admin/contenido/_components/content-editor.tsx",
      "app/(admin)/admin/jugadores/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "sm",
    "peso": "normal",
    "variantes": "",
    "usos": 16,
    "nArchivos": 12,
    "archivos": [
      "app/(organizador)/torneos/[id]/configurar/[matchId]/page.tsx",
      "app/(organizador)/torneos/[id]/fixture/page.tsx",
      "_components/avatar-cropper.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "",
    "usos": 15,
    "nArchivos": 13,
    "archivos": [
      "app/(admin)/admin/torneos/_components/equipos.tsx",
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "_components/mesa-manager.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "base",
    "peso": "semibold",
    "variantes": "",
    "usos": 9,
    "nArchivos": 9,
    "archivos": [
      "_components/back-header.tsx",
      "app/(club)/_components/club-bottom-nav.tsx",
      "app/(organizador)/_components/bottom-nav.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "lg",
    "peso": "bold",
    "variantes": "",
    "usos": 9,
    "nArchivos": 9,
    "archivos": [
      "_components/convocatoria-view.tsx",
      "_components/public-club-view.tsx",
      "_components/public-match-view.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "normal",
    "variantes": "",
    "usos": 9,
    "nArchivos": 8,
    "archivos": [
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(admin)/admin/clubes/page.tsx",
      "app/(admin)/admin/jugadores/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "base",
    "peso": "bold",
    "variantes": "",
    "usos": 9,
    "nArchivos": 4,
    "archivos": [
      "app/(organizador)/torneos/[id]/_components/match-editor.tsx",
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(organizador)/ajustes/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "medium",
    "variantes": "",
    "usos": 6,
    "nArchivos": 5,
    "archivos": [
      "app/(club)/club/torneos/page.tsx",
      "app/(admin)/admin/layout.tsx",
      "app/(club)/club/seguimiento/_components/forms.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "",
    "usos": 3,
    "nArchivos": 2,
    "archivos": [
      "app/(club)/club/gestion/_components/dashboard-view.tsx",
      "_components/picklist.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/picklist.tsx",
      "_components/tabs.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "normal",
    "variantes": "",
    "usos": 2,
    "nArchivos": 1,
    "archivos": [
      "app/onboarding/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "[13px]",
    "peso": "medium",
    "variantes": "cancha:font-bold cancha:text-sm",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/convocatoria-view.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "base",
    "peso": "normal",
    "variantes": "md:text-sm",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/field-styles.ts"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "base",
    "peso": "semibold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/field-styles.ts"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "cancha:font-bold",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/fixture-tabs.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/picklist.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "[13px]",
    "peso": "medium",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/share-view-button.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": null,
    "peso": "bold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/tabs.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "cancha:text-base",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/top-nav.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "normal",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(jugador)/_components/jugador-bottom-nav.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx"
    ]
  },
  {
    "rol": "clickeable",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "cancha:font-bold",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(organizador)/torneos/[id]/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "normal",
    "variantes": "",
    "usos": 279,
    "nArchivos": 90,
    "archivos": [
      "app/(admin)/admin/_components/import-players-modal.tsx",
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(club)/club/gestion/_components/dashboard-view.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "",
    "usos": 105,
    "nArchivos": 61,
    "archivos": [
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "_components/convocatoria-view.tsx",
      "_components/match-row.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "",
    "usos": 37,
    "nArchivos": 21,
    "archivos": [
      "app/(admin)/admin/clubes/page.tsx",
      "app/(admin)/admin/usuarios/page.tsx",
      "app/(admin)/admin/jugadores/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "",
    "usos": 33,
    "nArchivos": 22,
    "archivos": [
      "_components/match-sheet.tsx",
      "_components/match-detail.tsx",
      "_components/match-row.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "",
    "usos": 24,
    "nArchivos": 21,
    "archivos": [
      "app/crear-torneo/page.tsx",
      "app/(admin)/admin/_components/link-account-modal.tsx",
      "_components/club-page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "[10px]",
    "peso": "semibold",
    "variantes": "",
    "usos": 16,
    "nArchivos": 2,
    "archivos": [
      "_components/tournament-results.tsx",
      "app/(jugador)/jugador/ajustes/perfil/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": null,
    "peso": "bold",
    "variantes": "",
    "usos": 13,
    "nArchivos": 11,
    "archivos": [
      "app/(club)/club/equipo/_components/jugadores-view.tsx",
      "app/(club)/club/equipo/page.tsx",
      "_components/club-crest.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "[10px]",
    "peso": "bold",
    "variantes": "",
    "usos": 8,
    "nArchivos": 6,
    "archivos": [
      "_components/season-stages.tsx",
      "app/(admin)/admin/jugadores/page.tsx",
      "_components/match-detail.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-body",
    "tamano": "[11px]",
    "peso": "normal",
    "variantes": "",
    "usos": 7,
    "nArchivos": 6,
    "archivos": [
      "_components/match-row.tsx",
      "_components/match-sheet.tsx",
      "app/(admin)/admin/layout.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-body",
    "tamano": "[10px]",
    "peso": "normal",
    "variantes": "",
    "usos": 5,
    "nArchivos": 4,
    "archivos": [
      "app/(club)/club/torneos/[id]/page.tsx",
      "_components/match-sheet.tsx",
      "app/(organizador)/dashboard/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "medium",
    "variantes": "",
    "usos": 5,
    "nArchivos": 3,
    "archivos": [
      "app/(admin)/admin/torneos/_components/tournament-modal.tsx",
      "app/(admin)/admin/_components/import-players-modal.tsx",
      "app/(jugador)/_components/my-club-card.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": null,
    "peso": "normal",
    "variantes": "",
    "usos": 4,
    "nArchivos": 3,
    "archivos": [
      "_components/club-page.tsx",
      "_components/live-standings.tsx",
      "_components/match-detail.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "cancha:text-sm",
    "usos": 4,
    "nArchivos": 4,
    "archivos": [
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(organizador)/torneos/[id]/manual/page.tsx",
      "app/(organizador)/torneos/[id]/partido/[matchId]/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-body",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "",
    "usos": 3,
    "nArchivos": 3,
    "archivos": [
      "app/(club)/club/gestion/_components/pagos-view.tsx",
      "app/(club)/club/torneos/buscar/page.tsx",
      "app/(club)/club/torneos/page.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "normal",
    "variantes": "",
    "usos": 3,
    "nArchivos": 2,
    "archivos": [
      "app/(landing)/_components/auth-modal.tsx",
      "app/crear-torneo/_components/mapa-modal.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "normal",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/club-page.tsx",
      "app/(organizador)/torneos/[id]/_components/bracket-view.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "[11px]",
    "peso": "semibold",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/season-stages.tsx",
      "app/(admin)/admin/_components/import-players-modal.tsx"
    ]
  },
  {
    "rol": "etiqueta",
    "familia": "font-heading",
    "tamano": "[11px]",
    "peso": "bold",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "app/(admin)/admin/_components/import-players-modal.tsx",
      "app/(organizador)/partidos/page.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": "sm",
    "peso": "normal",
    "variantes": "",
    "usos": 406,
    "nArchivos": 120,
    "archivos": [
      "app/(admin)/admin/clubes/page.tsx",
      "app/(admin)/admin/jugadores/page.tsx",
      "app/(admin)/admin/_components/import-players-modal.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": "sm",
    "peso": "semibold",
    "variantes": "",
    "usos": 9,
    "nArchivos": 7,
    "archivos": [
      "_components/convocatoria-view.tsx",
      "app/crear-torneo/paso-3/page.tsx",
      "_components/label.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": "base",
    "peso": "normal",
    "variantes": "",
    "usos": 6,
    "nArchivos": 6,
    "archivos": [
      "_components/account-menu.tsx",
      "app/(organizador)/ajustes/page.tsx",
      "app/(organizador)/torneos/[id]/partidos/[matchId]/page.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": null,
    "peso": "normal",
    "variantes": "",
    "usos": 3,
    "nArchivos": 2,
    "archivos": [
      "_components/delegates-panel.tsx",
      "_components/tabs.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-mono",
    "tamano": "sm",
    "peso": "normal",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/mesa-manager.tsx",
      "app/(admin)/admin/usuarios/page.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": "base",
    "peso": "bold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/account-menu.tsx"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-body",
    "tamano": "base",
    "peso": "normal",
    "variantes": "md:text-sm",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/field-styles.ts"
    ]
  },
  {
    "rol": "parrafo",
    "familia": "font-mono",
    "tamano": "base",
    "peso": "normal",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(admin)/admin/_components/reset-password.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "base",
    "peso": "bold",
    "variantes": "",
    "usos": 31,
    "nArchivos": 22,
    "archivos": [
      "app/(organizador)/torneos/[id]/en-vivo/[matchId]/page.tsx",
      "app/(club)/club/equipo/jugadores/buscar/page.tsx",
      "app/(club)/club/gestion/_components/dashboard-view.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "lg",
    "peso": "bold",
    "variantes": "",
    "usos": 19,
    "nArchivos": 16,
    "archivos": [
      "app/(club)/club/equipo/planilla/[id]/page.tsx",
      "app/(organizador)/torneos/[id]/iniciar/page.tsx",
      "app/(organizador)/torneos/[id]/page.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "",
    "usos": 18,
    "nArchivos": 11,
    "archivos": [
      "app/(organizador)/torneos/[id]/fixture/page.tsx",
      "app/(club)/club/torneos/[id]/page.tsx",
      "app/(club)/club/torneos/page.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/club-page.tsx",
      "app/(jugador)/jugador/ajustes/perfil/page.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "base",
    "peso": "bold",
    "variantes": "md:text-lg",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/brand-logo.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "lg",
    "peso": "normal",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/convocatoria-view.tsx"
    ]
  },
  {
    "rol": "subtitulo",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "cancha:text-sm",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "_components/fixture-tabs.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "xl",
    "peso": "bold",
    "variantes": "",
    "usos": 65,
    "nArchivos": 52,
    "archivos": [
      "app/staff/invitacion/page.tsx",
      "app/jugador/invitacion/page.tsx",
      "app/restablecer/restablecer-form.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "lg",
    "peso": "bold",
    "variantes": "",
    "usos": 56,
    "nArchivos": 39,
    "archivos": [
      "app/(jugador)/jugador/mi-club/page.tsx",
      "_components/season-public-view.tsx",
      "app/(admin)/admin/usuarios/page.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "2xl",
    "peso": "bold",
    "variantes": "",
    "usos": 31,
    "nArchivos": 24,
    "archivos": [
      "app/(admin)/admin/_components/import-players-modal.tsx",
      "app/(club)/club/gestion/_components/dashboard-view.tsx",
      "_components/club-page.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "base",
    "peso": "bold",
    "variantes": "",
    "usos": 24,
    "nArchivos": 14,
    "archivos": [
      "app/crear-torneo/paso-3/page.tsx",
      "app/(admin)/admin/page.tsx",
      "app/(organizador)/torneos/temporadas/[id]/page.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "sm",
    "peso": "bold",
    "variantes": "",
    "usos": 20,
    "nArchivos": 13,
    "archivos": [
      "_components/club-page.tsx",
      "_components/match-sheet.tsx",
      "_components/convocatoria-view.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "[22px]",
    "peso": "bold",
    "variantes": "",
    "usos": 5,
    "nArchivos": 5,
    "archivos": [
      "app/(jugador)/jugador/equipos/page.tsx",
      "app/crear-torneo/page.tsx",
      "app/crear-torneo/paso-2/page.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": null,
    "peso": "normal",
    "variantes": "",
    "usos": 4,
    "nArchivos": 4,
    "archivos": [
      "app/(landing)/_components/cta-final.tsx",
      "app/(landing)/_components/effort.tsx",
      "app/(landing)/_components/hero.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "bold",
    "variantes": "",
    "usos": 3,
    "nArchivos": 3,
    "archivos": [
      "_components/club-page.tsx",
      "app/(club)/club/seguimiento/_components/asistencia-view.tsx",
      "app/(club)/club/seguimiento/_components/sesiones-view.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "xs",
    "peso": "semibold",
    "variantes": "",
    "usos": 3,
    "nArchivos": 1,
    "archivos": [
      "_components/mesa-manager.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "3xl",
    "peso": "bold",
    "variantes": "",
    "usos": 3,
    "nArchivos": 2,
    "archivos": [
      "app/(jugador)/jugador/mi-club/page.tsx",
      "app/(club)/club/seguimiento/_components/asistencia-view.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "4xl",
    "peso": "bold",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "_components/club-page.tsx",
      "app/(organizador)/torneos/[id]/partido/[matchId]/page.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "3xl",
    "peso": "normal",
    "variantes": "",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "app/(landing)/_components/hero.tsx",
      "app/(landing)/_components/public-tournaments.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "5xl",
    "peso": "normal",
    "variantes": "sm:text-7xl",
    "usos": 2,
    "nArchivos": 2,
    "archivos": [
      "app/(landing)/_components/how-it-works.tsx",
      "app/(landing)/_components/public-tournaments.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "5xl",
    "peso": "bold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(club)/club/gestion/_components/dashboard-view.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "5xl",
    "peso": "normal",
    "variantes": "sm:text-6xl",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(landing)/_components/hero.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "6xl",
    "peso": "normal",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(landing)/_components/how-it-works.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "4xl",
    "peso": "normal",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(landing)/_components/how-it-works.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "lc-display",
    "tamano": "xl",
    "peso": "normal",
    "variantes": "sm:text-2xl",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/(landing)/_components/marquee.tsx"
    ]
  },
  {
    "rol": "titulo",
    "familia": "font-heading",
    "tamano": "[32px]",
    "peso": "bold",
    "variantes": "",
    "usos": 1,
    "nArchivos": 1,
    "archivos": [
      "app/seleccion-perfil/page.tsx"
    ]
  }
];
