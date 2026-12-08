// La escala tipográfica de la plataforma (especificación 026, confirmada por el usuario el 2026-11-29). Cada papel tiene UN estilo:
// las pantallas usan estas clases (en un elemento del papel que corresponde) y el design system las muestra desde aquí. Las medidas
// van en px y rem (1 rem = 16 px); «celular» es hasta 767 px y «escritorio» desde 768 px (`md:`).
//
// La landing usa estos mismos estilos para los títulos de 20 a 60 px; conserva `lc-display` para su titular grande (`titularLanding`) y el resto de sus textos de marca.

// Títulos: cinco niveles (confirmados el 2026-11-29), todos en letra de títulos y negrita. El nivel va con el elemento
// (`<h1>`…`<h5>`; `<h6>` usa el H5), salvo el título de una tarjeta, que es un H4 aunque vaya en otro elemento.

/** H1 · título de página: 36 px (2,25 rem) en celular y escritorio · interlineado 1,25. Desde el 2026-12-03 es un solo tamaño (antes 24/32 px). */
export const titulo1 = "font-heading text-4xl font-bold leading-tight";

/**
 * Título de una sección del menú del delegado (Inicio, Seguimiento, Equipo y Torneos): en el celular mide como el H2
 * (20 px) y desde 768 px como el H1 (36 px). Confirmado por el usuario el 2026-12-08. El elemento sigue siendo `<h1>`.
 */
export const tituloSeccionMenu = "font-heading text-xl md:text-4xl font-bold leading-tight";

/** H2 · título de sección: 20 px (1,25 rem) celular · 24 px (1,5 rem) escritorio · interlineado 1,25. */
export const titulo2 = "font-heading text-xl md:text-2xl font-bold leading-tight";

/** H3 · título de bloque: 20 px (1,25 rem) en celular y escritorio · interlineado 1,375. Desde el 2026-12-03 es un solo tamaño (antes 18/20 px). */
export const titulo3 = "font-heading text-xl font-bold leading-snug";

/**
 * H4 · subtítulo y título de tarjeta: 18 px (1,125 rem) en celular y escritorio · negrita · interlineado 1,375. Desde el
 * 2026-11-29 es el único estilo de 18 px en letra de títulos; era de peso normal y el 2026-12-03 pasó a negrita.
 */
export const titulo4 = "font-heading text-lg font-bold leading-snug";

/**
 * H5 · encabezado chico (dentro de una tarjeta o de una lista): 16 px (1 rem) en celular y escritorio · negrita · interlineado 1,375.
 * Desde el 2026-12-03 reemplaza a las versiones de 12 px (`text-xs font-semibold`) y de 14/16 px (`text-sm md:text-base`).
 */
export const titulo5 = "font-heading text-base font-bold leading-snug";

/**
 * Display · cifra grande (marcador, porcentaje, número de un paso): 48 px (3 rem) celular · 60 px (3,75 rem) escritorio ·
 * interlineado 1. Une a `text-5xl` y `text-6xl` (2026-11-29). Desde el 2026-12-03 lleva la familia y el peso
 * (`font-heading font-bold`), también en la landing, donde ya no se usa `lc-display` para esto.
 */
export const display = "font-heading text-5xl md:text-6xl font-bold leading-none";

/**
 * Titular de la landing: de 52 px (3,25 rem) en un celular a 104 px (6,5 rem) en pantallas anchas, según el ancho (11,5 % de la
 * pantalla) · altas y bajas (`normal-case`; `lc-display` pone mayúsculas por omisión), con el interlineado 0,93 y el espaciado -0,015 em de `lc-display`. Desde el 2026-12-03 es el único titular
 * grande de la landing: reemplaza a cinco variantes (`clamp(3rem,9vw,6.5rem)`, `clamp(3rem,8vw,6rem)`, `text-5xl sm:text-7xl` y
 * el cambio `lg:` del hero). Solo la landing lo usa; la plataforma no.
 */
export const titularLanding = "lc-display text-[clamp(3.25rem,11.5vw,6.5rem)] normal-case";

// Párrafos: siete tamaños (2026-12-03), todos en `font-body` y iguales en celular y escritorio. De 32 a 16 px tienen dos pesos, regular y
// seminegrita; 14, 12 y 10 px solo regular. `font-body` no lleva negrita ni peso medio. El interlineado es más cerrado cuanto más grande.

/** Párrafo 32 px (2 rem) · regular · interlineado 1,25. */
export const parrafo32 = "font-body text-[32px] leading-tight";
/** Párrafo 32 px (2 rem) · seminegrita. */
export const parrafo32Semibold = "font-body text-[32px] font-semibold leading-tight";

/** Párrafo 24 px (1,5 rem) · regular · interlineado 1,25. */
export const parrafo24 = "font-body text-2xl leading-tight";
/** Párrafo 24 px (1,5 rem) · seminegrita. */
export const parrafo24Semibold = "font-body text-2xl font-semibold leading-tight";

/** Párrafo 20 px (1,25 rem) · regular · interlineado 1,375. */
export const parrafo20 = "font-body text-xl leading-snug";
/** Párrafo 20 px (1,25 rem) · seminegrita. */
export const parrafo20Semibold = "font-body text-xl font-semibold leading-snug";

/** Párrafo 16 px (1 rem) · regular · interlineado 1,5 (la base para leer). */
export const parrafo = "font-body text-base leading-normal";
/** Párrafo 16 px (1 rem) · seminegrita. */
export const parrafoSemibold = "font-body text-base font-semibold leading-normal";

/** Párrafo secundario (descripciones y ayudas, en `text-text-secondary`): 14 px (0,875 rem) · solo regular · interlineado 1,5. */
export const parrafoSecundario = "font-body text-sm leading-normal";

/** Metadato (fechas, contadores, notas): 12 px (0,75 rem) · solo regular. */
export const metadato = "font-body text-xs";

/** Párrafo mínimo: 10 px (0,625 rem) · solo regular · interlineado 1,5. El único lugar donde se permite 10 px. */
export const parrafo10 = "font-body text-[10px] leading-normal";

// Clickeables (botones, tabs, filas y enlaces de acción): tres estilos, todos en DM Sans (`font-body`) y fijos en celular y escritorio
// (2026-12-04). Un clickeable con otro tamaño se reparte por cercanía: 12 y 14 px a 14 px seminegrita; 16 px a 16 px negrita; 18 px a 18 px negrita.

/** Clickeable 18 px (1,125 rem) · negrita. */
export const clickeable18 = "font-body text-lg font-bold";
/** Clickeable 16 px (1 rem) · negrita: los botones (`button-styles.ts`), el tab del nivel principal y la barra de abajo. */
export const clickeable16 = "font-body text-base font-bold";
/** Clickeable 14 px (0,875 rem) · seminegrita: los tabs, los enlaces de acción y las filas de las tablas. */
export const clickeable14 = "font-body text-sm font-semibold";
/** Botón: es el clickeable de 16 px. Igual que `button-styles.ts`. */
export const textoBoton = clickeable16;

/** Enlace dentro de un texto: hereda el tamaño del texto · seminegrita · subrayado. */
export const enlace = "font-semibold underline underline-offset-2";

// Etiquetas (rótulos de campos, chips, estados, encabezados de columna, cifras chicas): tres estilos, todos en DM Sans y seminegrita, fijos en
// celular y escritorio (2026-12-04). Un rótulo en letra de títulos de 12 a 16 px pasa a DM Sans.

/** Etiqueta 16 px (1 rem) · seminegrita: cifras de una fila (marcadores, minutos) y rótulos destacados. */
export const etiqueta16 = "font-body text-base font-semibold";
/** Etiqueta 14 px (0,875 rem) · seminegrita: la etiqueta de un campo (`labelText` de `label.tsx`), nombres en listas y chips. */
export const etiqueta14 = "font-body text-sm font-semibold";
/** Metadato 12 px (0,75 rem) · seminegrita: chips de estado, encabezados de columna y contadores. El texto en regular de 12 px es `metadato`. */
export const etiqueta12 = "font-body text-xs font-semibold";
/** Etiqueta de campo: es la etiqueta de 14 px. */
export const etiquetaCampo = etiqueta14;
