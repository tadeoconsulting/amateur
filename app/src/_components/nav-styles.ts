// El color ÚNICO del ítem activo de las barras de navegación (especificación 020, ajuste del 27/12/2026). Ninguna barra decide su
// propio color: todas usan `navItemColor`, así el activo se ve igual en jugador, delegado (club) y organizador.
//
// - Activo: el token `nav-active` (lima claro `#d6ff94` en el tema «Cancha»; el texto principal en el tema claro).
// - Inactivo: `text-secondary`.
// Es solo color: la forma del ítem (ancho, icono, etiqueta, insignia) la define cada barra.

/** Color del texto y del icono de un ítem de navegación inferior, según esté activo o no. */
export function navItemColor(active: boolean): string {
  return active ? "text-nav-active" : "text-text-secondary";
}
