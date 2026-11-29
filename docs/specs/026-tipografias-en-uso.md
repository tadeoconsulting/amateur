# 026 · Tipografías en uso (inventario para comparar)

**Estado:** 🟡 **en construcción, solo en local (2026-11-28).** Sin PR hasta que el usuario lo pida.
**Origen:** el usuario pidió ver **todos los tipos de letra que existen hoy**, en un apartado con pestañas como el de Tabs, para compararlos y unificarlos.
**Toca:** solo el design system (página nueva) y un script. No cambia pantallas, la API ni la base de datos.

## Qué hay
- **Página** `/design-system/tipografias` («Tipografías en uso», en Foundations).
  - Pestañas `segmented` por familia, con cuántos estilos tiene cada una: **Títulos** (`font-heading`), **Texto** (`font-body`), **Landing** (`lc-display`), **Mono** (`font-mono`).
  - Filtro de orden: **Más usados** o **Por tamaño**.
  - Cada fila es una combinación real de clases (familia + tamaño + peso + cambios por pantalla o tema), dibujada con esas mismas clases. Muestra las clases, el **tamaño y el peso medidos** en el navegador (cambian con el botón de tema y con el ancho), cuántas veces se usa, en cuántos archivos y los tres archivos donde más aparece.
- **Script** `app/scripts/inventario-tipografias.mjs`: recorre `src/` (sin el design system) y genera `src/app/design-system/tipografias/inventario.ts`. Se vuelve a correr cuando cambien los estilos: `node scripts/inventario-tipografias.mjs` desde `app/`.

## Foto al 2026-11-28
56 combinaciones y 1633 usos: **32** de `font-heading`, **15** de `font-body`, **7** de `lc-display` y **2** de `font-mono`. Hay tamaños sueltos fuera de la escala (`[10px]`, `[11px]`, `[13px]`, `[22px]`, `[32px]`) que son los primeros candidatos a unificar.

## Siguiente paso (con el usuario)
Decidir la escala final (cuáles quedan y a qué pasan los demás, con su ámbito: celular, escritorio o ambos) y migrar.
