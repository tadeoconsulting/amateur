import { Children, type ReactNode } from "react";

/**
 * Una fila de tarjetas que se desliza en horizontal y se ajusta a cada tarjeta (Actividad del jugador: próximos entrenamientos y
 * próximos partidos). Sin flechas ni puntos: la tarjeta siguiente asoma a la derecha para indicar que hay más.
 *
 * Medidas (confirmadas para mobile; en escritorio la fila también se desliza): tarjeta de 296 px, 8 px entre tarjetas y 16 px de
 * margen a los lados. Va dentro de un contenedor con `px-4`: el carrusel se extiende a los bordes de la pantalla (`-mx-4`) y vuelve
 * a dejar los 16 px de margen en la primera tarjeta.
 */
export function Carrusel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4">
      {Children.map(children, (child) => (
        <div className="w-[296px] shrink-0 snap-start">{child}</div>
      ))}
    </div>
  );
}
