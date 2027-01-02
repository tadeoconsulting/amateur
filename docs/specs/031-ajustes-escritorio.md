# 031 · Ajustes en escritorio: menú a la izquierda

**Estado:** implementado (2026-12-31), sin mergear.
**Pedido del usuario:** en escritorio, las opciones de Ajustes deben ir a la izquierda como en el administrador y, al darles clic, mostrar su contenido a la derecha.

## Decisiones (respuestas del usuario, 2026-12-31)
- **Alcance:** los tres ámbitos (jugador, delegado/club y organizador), con un solo componente.
- **Ayuda, Términos y Privacidad:** se muestran **dentro del panel**. Leen el mismo contenido que las páginas públicas (Admin → Contenido); las páginas públicas `/ayuda`, `/terminos` y `/privacidad` siguen existiendo.
- **Rutas:** cada opción tiene su URL (`/ajustes/perfil`, `/ajustes/sedes`…). El menú queda fijo y cambia el panel. Al entrar a la lista (`/ajustes`) en escritorio se abre la primera opción (Mi Perfil).
- **Cerrar sesión:** en escritorio solo en el menú de cuenta de arriba (no se repite en Ajustes).
- **Celular: no cambia nada** (`/ajustes` sigue siendo la lista; ayuda y términos abren las páginas públicas). Medidas solo para escritorio (≥ 768 px).

## Cómo quedó
- `AjustesShell` (`src/_components/ajustes-shell.tsx`), documentado en `/design-system/navigation`. Menú de 240 px (opción activa con la píldora de la superficie inversa, como el administrador) y panel de hasta 576 px; la pantalla pasa a ancho de escritorio (`md:max-w-4xl`).
- Un `layout.tsx` por ámbito (`(organizador)/ajustes`, `(club)/club/ajustes`, `(jugador)/jugador/ajustes`) arma las opciones.
- Rutas nuevas de panel: `ayuda`, `terminos` y `privacidad` en cada ámbito (`src/_components/ajustes-paneles.tsx`).
- El botón «Volver» de las pantallas de primer nivel se oculta en escritorio (`soloCelular`); se mantiene en las anidadas (agregar o editar una sede).
- **Delegado:** la tarjeta del club va sobre el menú y «Cambiar de perfil» / «Otros clubes» son grupos del menú.
- **Jugador:** «Mis equipos» (con su contador de invitaciones) es otra pantalla sin este menú: se abre como enlace normal.

## Por validar
- Organizador no se revisó en el navegador (mismo componente que los otros dos; pendiente de una sesión de organizador).
