# 026 · Tipografías en uso (inventario para comparar)

**Estado:** 🟡 **en construcción, solo en local (2026-11-28).** Sin PR hasta que el usuario lo pida.
**Origen:** el usuario pidió ver **todos los tipos de letra que existen hoy**, en un apartado con pestañas como el de Tabs, para compararlos y unificarlos.
**Toca:** solo el design system (página nueva) y un script. No cambia pantallas, la API ni la base de datos.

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

## Escala propuesta (por confirmar con el usuario)
| Papel | Estilo | Celular | Escritorio |
|---|---|---|---|
| Título | Título de página (h1), font-heading negrita | 24 px (1,5 rem) | 32 px (2 rem) |
| Título | Título de sección (h2), font-heading negrita | 20 px (1,25 rem) | 24 px (1,5 rem) |
| Subtítulo | Subtítulo (h3), font-heading negrita | 16 px (1 rem) | 18 px (1,125 rem) |
| Párrafo | Párrafo, font-body | 16 px (1 rem) | 16 px |
| Párrafo | Párrafo secundario, font-body | 14 px (0,875 rem) | 14 px |
| Clickeable | Botón, font-heading negrita | 14 px | 16 px |
| Clickeable | Enlace, seminegrita y subrayado | hereda | hereda |
| Clickeable | Tab, font-body negrita | 14 px | 14 px |
| Etiqueta | Etiqueta de campo, font-body seminegrita | 14 px | 14 px |
| Etiqueta | Metadato, font-body | 12 px (0,75 rem), el mínimo | 12 px |

## Siguiente paso (con el usuario)
Confirmar la escala (cada medida con su ámbito: celular, escritorio o ambos), crear los estilos únicos y migrar las pantallas.
