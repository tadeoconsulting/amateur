# 026 · Escala tipográfica y tipografías en uso

**Estado:** ✅ **mergeada (PR #200, 2026-11-29).**
**Origen:** el usuario pidió ver **todos los tipos de letra que existen hoy**, en un apartado con pestañas como el de Tabs, para compararlos y unificarlos.
**Toca:** el design system (página nueva), los estilos únicos `src/_components/type-styles.ts`, las pantallas (migración de la escala) y un script. No cambia la API ni la base de datos.

## Qué hay
- **Página** `/design-system/tipografias` («Tipografías en uso», en Foundations).
  - Pestañas `segmented` por **papel** (pedido del usuario, 2026-11-28), con cuántos estilos tiene cada uno: **Títulos**, **Subtítulos**, **Párrafos**, **Clickeables** (botones, enlaces, tabs: todo lo que se toca) y **Etiquetas** (lo que no es ninguno de los anteriores: etiquetas de campo, metadatos, chips, cifras).
  - Arriba de cada papel, la **escala propuesta** (por confirmar), en px y rem, para celular y escritorio.
  - Debajo, los estilos de hoy en ese papel, con filtro de orden (**Más usados** / **Por tamaño**). Cada fila es una combinación real de clases dibujada con esas mismas clases: muestra las clases, el **tamaño y el peso medidos** en el navegador (cambian con el botón de tema y con el ancho), cuántas veces se usa, en cuántos archivos y los tres archivos donde más aparece.
- **Script** `app/scripts/inventario-tipografias.mjs`: recorre `src/` (sin el design system) y genera `src/app/design-system/tipografias/inventario.ts`. Se vuelve a correr cuando cambien los estilos: `node scripts/inventario-tipografias.mjs` desde `app/`.

## Cómo se deduce el papel (en este orden)
1. **Clickeable:** el elemento es `<button>`, `<a>`, `<Link>` o `<summary>`, o las clases tienen `cursor-pointer` / `hover:`, o es un estilo de `button-styles.ts`.
2. **Título:** `<h1>`/`<h2>`, la letra de titulares de la landing, o 20 px o más.
3. **Subtítulo:** `<h3>`…`<h6>`, o `font-heading` de 16 a 18 px.
4. **Párrafo:** `font-body` de 14 px o más (o sin tamaño).
5. **Etiqueta:** lo demás.
Es una deducción para revisar; no se aplica sola.

## Foto al 2026-11-28
77 combinaciones de papel y estilo, 1633 usos: títulos 19 estilos (226 usos), subtítulos 7 (73), párrafos 8 (429), clickeables 25 (353), etiquetas 18 (552). Hay tamaños fuera de la escala (`[10px]`, `[11px]`, `[13px]`, `[22px]`, `[32px]`) y un mismo estilo con papeles distintos (`font-heading text-sm font-bold` es título, subtítulo, botón y etiqueta).

## Escala (confirmada por el usuario el 2026-11-29)
| Papel | Estilo | Celular | Escritorio |
|---|---|---|---|
| Título | **H1** · título de página | 36 px (2,25 rem) | 36 px (2,25 rem) |
| Título | **H2** · título de sección | 20 px (1,25 rem) | 24 px (1,5 rem) |
| Título | **H3** · título de bloque | 20 px (1,25 rem) | 20 px (1,25 rem) |
| Título | **H4** · subtítulo y título de tarjeta · negrita | 18 px (1,125 rem) | 18 px (1,125 rem) |
| Título | **H5** · encabezado chico | 16 px (1 rem) | 16 px (1 rem) |
| Display | **Cifra grande** (marcador, porcentaje, número de un paso) · `display` | 48 px (3 rem) | 60 px (3,75 rem) |
| Párrafo | Párrafo, font-body | 16 px (1 rem) | 16 px |
| Párrafo | Párrafo secundario, font-body | 14 px (0,875 rem) | 14 px |
| Clickeable | Botón, font-heading negrita | 14 px | 16 px |
| Clickeable | Enlace, seminegrita y subrayado | hereda | hereda |
| Clickeable | Tab, font-body negrita | 14 px | 14 px |
| Etiqueta | Etiqueta de campo, font-body seminegrita | 14 px | 14 px |
| Etiqueta | Metadato, font-body | 12 px (0,75 rem), el mínimo | 12 px |

**H2 alineado (2026-11-29):** `font-heading text-xl md:text-2xl font-bold`, `font-heading text-2xl font-bold` (cifras y textos destacados de los dashboards de club y admin, «Estás al día», goleador destacado, el «vs» de la planilla) y `lc-display text-xl sm:text-2xl` (la franja de la landing, y el texto del hero) eran tres estilos para lo mismo. Ahora todos son el H2: 20 px celular, 24 px escritorio (`text-xl md:text-2xl`, con `leading-tight` en la plataforma). 24 px solo existe como escritorio del H2 o celular del H1; lo cuida una prueba.

**Un estilo por tamaño (2026-12-03):** el usuario revisó el inventario y eligió, en cada grupo de estilos parecidos, el que queda; el resto se reemplazó en las pantallas y en la landing:
- **20 px:** `font-heading text-xl font-bold` (H3). Reemplaza a `text-lg font-bold md:text-xl` (18/20 px): 37 usos en 26 archivos.
- **48/60 px:** `font-heading text-5xl font-bold md:text-6xl` (display). Reemplaza a `lc-display text-5xl md:text-6xl` (marcador del hero y números de «Cómo funciona») y suma la familia y el peso al marcador de la planilla.
- **36 px:** `font-heading text-4xl font-bold` (H1). Reemplaza a `text-2xl font-bold md:text-[32px]` (24/32 px, 83 títulos de página), a `text-[32px]` (la selección de perfil) y a `lc-display text-4xl` (los títulos de pasos de la landing). El H1 es ahora un solo tamaño en celular y escritorio, y se quitaron los `@2xl:text-3xl` de la cabecera de club y de torneo.
- **30 px:** `font-heading text-3xl font-bold` y `lc-display text-3xl` se adaptan al H1, `font-heading text-4xl font-bold` (36 px): 15 usos de letra de títulos (cifras de asistencia y pagos del jugador y de la asistencia del club, y los 12 títulos de las páginas del design system) y 2 de la landing (el nombre del torneo en «Torneos en Amateur» y la inicial de los equipos del hero). Quedan en 30 px, sin letra de títulos, el marcador de la ficha del partido y la hora de la planilla (`text-3xl` en letra de texto).
- **H5 en 16 px (2026-12-03):** los títulos de 12 px (`font-heading text-xs font-semibold`) y de 14 px (el H5 de 14/16 px) se reemplazan por una sola versión, `font-heading text-base font-bold` (16 px fijo, interlineado 1,375). Los 9 encabezados de 12 px que había (los títulos de sección de las tarjetas de la ficha del club, de la mesa y de seguimiento, el «En el cuadro» del club, y el encabezado del día de la lista de fechas, que en el organizador iba a 14 px) pasan al H5: pierden las mayúsculas y el espaciado de letras y quedan en negrita. El H5 vale en cualquier elemento salvo `<h1>`, como el H4. Los botones, etiquetas y enlaces de 12 y 14 px en letra de títulos no cambian: son de otros papeles.
- **Etiquetas en tres estilos (2026-12-04):** Etiqueta 16 px, Etiqueta 14 px y Metadato 12 px, los tres en **DM Sans seminegrita**, fijos en celular y escritorio (`etiqueta16`, `etiqueta14` y `etiqueta12` en `type-styles.ts`; `etiquetaCampo` es la de 14 px). El usuario escribió «2 estilos» y enumeró tres; se tomaron los tres. Los rótulos que iban en letra de títulos (`font-heading`) de 12 a 16 px (unos 250 usos: chips de estado, encabezados de columna, nombres de las listas, marcadores y minutos) pasan a DM Sans seminegrita en su tamaño; se descartan los ajustes `cancha:` de tamaño de esos rótulos (el nombre del equipo en la tabla del organizador ya no pasa a 16 px en escritorio ni la franja del partido a 14 px). **El texto de 12 px en regular (fechas, contadores y notas: 289 usos) no cambia**: sigue siendo el párrafo de 12 px regular de la escala de párrafos. No entran las cifras grandes (20 px o más) ni los textos que heredan tamaño. En la lista de un cruce, el ganador conserva su negrita. Segunda pasada (2026-12-04): el usuario pidió que las etiquetas sean **únicamente** esos tres estilos, así que el inventario se ajustó para que la pestaña Etiquetas no traiga nada más: (1) un texto sin tamaño propio (un énfasis dentro de una frase, como el «6 puntos» de la ficha del club) hereda el del texto de al lado y no cuenta como estilo; esos énfasis dejaron la letra de títulos y quedan en `font-semibold` heredando la letra del texto (13 usos); (2) las cifras de 20 px o más son títulos (H1, H2 o display), no etiquetas; (3) el texto en regular de 12 px o menos es el párrafo de 12 px regular; (4) las cifras de datos de 12 y 14 px (horas, DNI, números de fila) pasan a seminegrita (7 usos). Una prueba lee el inventario y falla si aparece otra etiqueta. Lo cuida una prueba.
- **Clickeables en tres estilos (2026-12-04):** botones, tabs, filas y enlaces de acción quedan en **DM Sans** (`font-body`), fijos en celular y escritorio: **18 px negrita, 16 px negrita y 14 px seminegrita** (`clickeable18`, `clickeable16` y `clickeable14` en `type-styles.ts`). El reparto es por cercanía de tamaño: 12 y 14 px pasan a 14 seminegrita (108 usos; los de 12 px, como los enlaces de las tablas del administrador, crecen 2 px); 16 px a 16 negrita; 18 px a 18 negrita. Los botones (`btnSolid`, `btnOutline` y `btnText`), que iban a 14 px en celular y 16 px en escritorio, quedan en 16 px negrita (elección del usuario). Los tabs van a 14 seminegrita, o a 16 negrita con `size="base"`; la barra de abajo y el menú superior a 16 negrita; la barra de abajo del jugador pasó de 12 a 14 px seminegrita y sus ítems de 60 a 72 px de ancho para que quepan. Se descartan los ajustes `cancha:` de tamaño y peso de los clickeables (el organizador usa el mismo estilo). No entran: el enlace dentro de un texto (hereda el tamaño del párrafo), los campos de texto y las opciones de los desplegables (especificación 022). Lo cuida una prueba.
- **Párrafo base (2026-12-04):** `font-body text-base` (16 px), `font-body` sin tamaño y `font-mono text-base` se unieron en `font-body text-base`. Cambiaron tres puntos: el «(tú)» junto al nombre en el panel de delegados (2 usos, que heredaba el tamaño del nombre y ahora es de 16 px) y la contraseña temporal que ve el administrador al restablecerla (antes en letra monoespaciada, ahora en DM Sans con su espaciado de letras). Después se quitó el `font-mono` de 14 px que quedaba (el código de la mesa y la contraseña temporal de la lista de usuarios): ya no hay `font-mono` en la plataforma; solo los bloques de código del design system. Los `font-body` sin tamaño de los tabs, que lo heredan del componente, no cambian.
- **Párrafos en siete tamaños (2026-12-03):** el usuario definió la escala de `font-body`, igual en celular y escritorio: **32, 24, 20 y 16 px en regular y seminegrita; 14, 12 y 10 px solo regular**. Quedan en `type-styles.ts` (`parrafo32`, `parrafo24`, `parrafo20`, `parrafo`, `parrafoSecundario`, `metadato`, `parrafo10` y las versiones `…Semibold`) y en la pestaña Párrafos del design system. `font-bold` y `font-medium` de `font-body` pasan a `font-semibold` (13 usos en 6 archivos: etiquetas de los formularios del administrador, el chip de deuda del jugador y textos de ayuda del design system). No se cambiaron los controles con su propia especificación (los tabs, el menú desplegable y el menú de la cuenta, especificación 024), que siguen en negrita. El mínimo baja a **10 px solo para este párrafo** (`font-body text-[10px]`, regular); 11 y 13 px siguen sin existir, y los títulos, botones y etiquetas en letra de títulos conservan 12 px como mínimo. Los 10 px que se pasaron a 12 px el 2026-11-29 no se revirtieron. Quedan, tal como estaban, `font-body` de 14 y 12 px en seminegrita (etiquetas de campo y enlaces): pertenecen a los papeles Etiqueta y Clickeable, no al párrafo. Lo cuidan dos pruebas.
- **Titular de la landing:** `lc-display text-[clamp(3.25rem,11.5vw,6.5rem)]` (52 px en un celular, hasta 104 px en pantallas anchas). Reemplaza a `clamp(3rem,9vw,6.5rem)` (el cierre), `clamp(3rem,8vw,6rem)` (los roles), `text-5xl sm:text-7xl` («Cómo funciona» y «Torneos en Amateur») y al cambio `lg:text-[clamp(3.5rem,7.6vw,7.5rem)]` del hero. Está en `type-styles.ts` como `titularLanding` y en el design system. La franja grande de `effort` (`clamp(4rem,15vw,10.5rem)`) no estaba en la lista y queda.
- **Altas y bajas:** los dos titulares grandes de la landing (`titularLanding` y la franja de `effort`, 168 px) llevan `normal-case`: `lc-display` los ponía en mayúsculas y el usuario pidió altas y bajas (2026-12-03). El resto de la landing conserva su estilo.
- **H4 en negrita:** `font-heading text-lg` (18 px, peso normal) pasa a `font-heading text-lg font-bold`: 37 usos en 30 archivos (títulos de tarjeta, nombres de club, estados vacíos y encabezados de las listas).
- **24 px:** el H2 `font-heading text-xl font-bold md:text-2xl`, que ya quedó el 2026-12-03 (abajo).
Los titulares de la landing de 72 px y más siguen con `lc-display`. Lo cuida una prueba en `tipografia-escala.test.mjs`.

**H2 único (2026-12-03):** quedaban dos filas para lo mismo, `font-heading text-xl font-bold md:text-2xl` y `lc-display text-xl md:text-2xl` (la franja lima de la landing). El usuario eligió la primera; la franja pasa a `font-heading text-xl md:text-2xl font-bold leading-tight`, igual que el H2 de la plataforma, y por eso pierde las mayúsculas y el interlineado apretado de `lc-display`. Ya no hay ningún `lc-display` de 20/24 px; lo cuida una prueba. En el inventario quedan, como etiquetas, 4 cifras con el mismo estilo (`tabular-nums`).

**18 px único (2026-11-29):** `font-heading text-lg font-bold`, `font-heading text-base md:text-lg font-bold` y `font-heading text-lg` eran tres estilos; el usuario eligió **`font-heading text-lg`** (18 px en celular y escritorio, peso normal) como el único. Es el nuevo **H4** (antes 16/18 px en negrita): títulos de tarjeta, `<h4>` y los 19 usos que quedaban (13 en negrita de 18 px, 6 de 16/18 px). No se pisó el texto «Amateur» de respaldo del logo (lleva `cancha:hidden`). `text-lg font-bold` solo queda como celular del H3. Lo cuida una prueba.

**Sin títulos de 16 px (2026-11-29):** los `font-heading text-base font-bold` que no eran botón ni enlace pasaron al H4 (`font-heading text-lg`, 17 títulos: nombres de club, estados vacíos, encabezados de tarjeta, la celebración de gol, el mes del calendario) y el texto «Amateur» de respaldo del logo también. Los que son **cifras** (marcadores, dorsales, goles: 7) siguen en 16 px negrita con `tabular-nums`: son datos, no títulos, y el inventario los cuenta como etiquetas. Los botones de 16 px no cambian (tienen su propia regla). El inventario ahora lee los tamaños fluidos de la landing (`text-[clamp(…)]`), que antes salían como 16 px, y no cuenta `type-styles.ts`.

**Letra de títulos oficial (2026-11-29):** **Barlow Condensed** (la de `lc-display` y del tema «Cancha») es la letra de títulos (`font-heading`) en **todos los ámbitos**, también los de tema claro (club, jugador, admin, invitaciones, ayuda). Reemplaza a Lexend, que deja de cargarse: `app/layout.tsx` carga Barlow Condensed (400–800) como `--font-barlow-condensed` y `globals.css` la usa en `--f-heading`. También los correos (`email-templates.ts`) y los textos del design system (Buttons, Tokens, Typography). Los tamaños no cambian; como es condensada, ocupa menos ancho que Lexend.

**Etiqueta en letra de títulos (2026-11-29):** `font-heading text-xs font-bold` y `font-heading text-xs font-semibold` eran dos pesos para lo mismo; ahora todo es **seminegrita** (67 cadenas en 40 archivos). Los ajustes `cancha:font-bold` del organizador quedan. Las pruebas del encabezado del día y de la franja del partido conservan los 14 px del organizador y pasan a seminegrita. Lo cuida una prueba.

**Display (2026-11-29):** el usuario pidió que `text-5xl` y `text-6xl` sean uno solo: `text-5xl md:text-6xl leading-none`, en la plataforma (porcentaje del Dashboard del club, marcador de la planilla) y en la landing (marcador del hero, números de «Cómo funciona»). Los titulares de la landing que llegan a 72 px (`text-5xl sm:text-7xl`) son otro estilo y quedan. Lo cuida una prueba en `tipografia-escala.test.mjs`.

**Títulos en cinco niveles (2026-11-29):** el usuario pidió manejar los títulos por niveles, iguales en celular y escritorio en cantidad. Todos en letra de títulos; en negrita salvo el H4. El nivel va con el elemento (`<h1>`…`<h5>`; `<h6>` usa el H5); el título de una tarjeta es un H4 en cualquier elemento. El antiguo «subtítulo» es el H4 y la pestaña «Subtítulos» se unió a «Títulos».

Los estilos viven en **`src/_components/type-styles.ts`** (`titulo1` … `titulo5`, `parrafo`, `parrafoSecundario`, `textoBoton`, `enlace`, `etiquetaCampo`, `metadato`) y el design system los muestra desde ahí (página «Tipografías en uso»). El **título de una tarjeta** (el nombre de un torneo en una lista) es un subtítulo.

## Cómo se aplicó (2026-11-29)
Migración automática sobre `src/` (sin la landing, el design system ni los correos), 500 cadenas en 137 archivos:
- **R1** `<h1>` con letra de títulos → título de página (83).
- **R2** `<h2>` → título de sección (97), salvo las sobrelíneas en mayúsculas.
- **R3** `<h3>`…`<h6>` → subtítulo (39), ídem. Con los cinco niveles, los `<h3>` pasaron al H3 (37) y el `<h4>` quedó en el H4.
- **R4** `<p>` en DM Sans de 14 px sin peso ni color secundario → párrafo de 16 px (101). Los de `text-text-secondary` quedan en 14 px (párrafo secundario).
- **R5** botón o enlace (`<button>`, `<a>`, `<Link>`) con letra de títulos de 14 px → texto de botón, 14 px celular y 16 px escritorio (138). No se tocaron la navegación, los tabs ni los selectores (tienen su medida: especificación 024).
- **R6** 10 y 11 px → 12 px; 13 px → 14 px (73, también contadores e insignias). Las iniciales dentro de un escudo (`textSize` de `ClubCrest`) quedan: son parte del dibujo.
- **No se pisaron** las cadenas con variantes `cancha:`: son ajustes ya decididos para el organizador (por ejemplo «Volver» en DM Sans y el encabezado del día a 14 px, 2026-11-16).
- La landing conserva su estilo (`lc-display`).

La prueba `tests/unit/tipografia-escala.test.mjs` cuida la escala: nada por debajo de 12 px y cada `<h1>`…`<h6>` con letra de títulos con las medidas de su nivel (o del H4, si es el título de una tarjeta).

## Pendiente
- Los estilos que quedan fuera de la escala en el inventario (sobre todo etiquetas y clickeables de letra de títulos chicos, y los de `cancha:`) se revisan con el usuario pantalla por pantalla.

**Títulos de las secciones del menú del delegado (2026-12-08):** Inicio, Seguimiento, Equipo y Torneos usan `tituloSeccionMenu`: **20 px en el celular** (como el H2) y 36 px desde 768 px (como el H1, sin cambio en escritorio).

**Ampliación (2026-12-08):** el mismo estilo, ahora `tituloPaginaDelegado`, va en **todos los títulos de página del delegado** (Pasar lista, Ajustes, Notificaciones, Buscar torneo, categoría de jugadores y demás): 20 px en celular, 36 px en escritorio. En Seguimiento → Asistencia, el filtro por categoría muestra el porcentaje entre paréntesis («Sub 13 (86%)»).
