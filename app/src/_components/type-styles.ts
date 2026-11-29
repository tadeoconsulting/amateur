// La escala tipográfica de la plataforma (especificación 026, confirmada por el usuario el 2026-11-29). Cada papel tiene UN estilo:
// las pantallas usan estas clases (en un elemento del papel que corresponde) y el design system las muestra desde aquí. Las medidas
// van en px y rem (1 rem = 16 px); «celular» es hasta 767 px y «escritorio» desde 768 px (`md:`).
//
// La landing conserva su propio estilo (`lc-display`) y no usa esta escala.

/** Título de página (`<h1>`): 24 px (1,5 rem) celular · 32 px (2 rem) escritorio · negrita · interlineado 1,25. */
export const tituloPagina = "font-heading text-2xl md:text-[32px] font-bold leading-tight";

/** Título de sección (`<h2>`): 20 px (1,25 rem) celular · 24 px (1,5 rem) escritorio · negrita · interlineado 1,25. */
export const tituloSeccion = "font-heading text-xl md:text-2xl font-bold leading-tight";

/** Subtítulo (`<h3>`…`<h6>`): 16 px (1 rem) celular · 18 px (1,125 rem) escritorio · negrita · interlineado 1,375. */
export const subtitulo = "font-heading text-base md:text-lg font-bold leading-snug";

/** Párrafo: 16 px (1 rem) en ambos · interlineado 1,5. */
export const parrafo = "font-body text-base leading-normal";

/** Párrafo secundario (descripciones y ayudas, en `text-text-secondary`): 14 px (0,875 rem) en ambos · interlineado 1,5. */
export const parrafoSecundario = "font-body text-sm leading-normal";

/** Botón o acción con letra de títulos: 14 px (0,875 rem) celular · 16 px (1 rem) escritorio · negrita. Igual que `button-styles.ts`. */
export const textoBoton = "font-heading text-sm md:text-base font-bold";

/** Enlace dentro de un texto: hereda el tamaño del texto · seminegrita · subrayado. */
export const enlace = "font-semibold underline underline-offset-2";

/** Etiqueta de campo: 14 px (0,875 rem) en ambos · seminegrita. Es `labelText` de `label.tsx`. */
export const etiquetaCampo = "font-body text-sm font-semibold";

/** Metadato (fechas, contadores, notas): 12 px (0,75 rem) en ambos. Es el mínimo: nada por debajo de 12 px. */
export const metadato = "font-body text-xs";
