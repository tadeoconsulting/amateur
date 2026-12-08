# 023 · Delegado: «Equipo» unificado, «Seguimiento» nuevo y «Gestión» más corta

**Estado:** 🟡 **en construcción, solo en local (2026-11-22).** Sin PR hasta que el usuario lo pida.
**Origen:** idea del usuario para el perfil de delegado (club): Jugadores y Equipo tienen muchos puntos en común y pueden ser una sola sección con tabs por dentro; Gestión se mantiene con Pagos y Dashboard; y una opción nueva en la barra, **Seguimiento**, junta el seguimiento del equipo (de inicio, Asistencias y Sesiones).
**Toca:** la navegación y las pantallas del club en `src/app/(club)/`. **Solo se reordena lo que ya existe**: sin API, base de datos ni migración, y sin funciones nuevas.

## Decisiones (tomadas por el usuario, 2026-11-22)
| # | Pregunta | Decisión |
|---|---|---|
| 1 | Sección única | **«Equipo»** con los tabs **Jugadores · Categorías · Planilla · Delegados**. |
| 2 | Gestión | Queda con **Dashboard y Pagos, como tabs**. Asistencia y Sesiones salen de ahí. |
| 3 | Seguimiento | **Solo mover y reordenar** lo que ya existe: tabs **Sesiones** y **Asistencia**, con las pantallas de hoy. |
| 4 | Enlaces viejos | **Nadie los tiene guardados**: las direcciones cambian sin redirecciones. |

## La barra del delegado
Antes: Torneos · Jugadores · Equipo · Gestión · Ajustes. **Ahora: Torneos · Equipo · Seguimiento · Gestión · Ajustes** (siguen siendo cinco). La insignia de invitaciones pendientes se queda en Equipo.

## Pantallas y direcciones
| Sección | Dirección | Tabs |
|---|---|---|
| Equipo | `/club/equipo` (`?tab=jugadores\|categorias\|planilla\|delegados`) | Jugadores (con sus tabs de género, la búsqueda y la invitación) · Categorías · Planilla · Delegados |
| Jugadores de una categoría | `/club/equipo/jugadores/[categoryId]` | — |
| Buscar e invitar jugadores | `/club/equipo/jugadores/buscar` · `/club/equipo/jugadores/invitar` | — |
| Seguimiento | `/club/seguimiento` (`?tab=sesiones\|asistencia`) | Sesiones (con Calendario, Horarios y Lugares) · Asistencia (con sus promedios) |
| Asistencia de una sesión | `/club/seguimiento/asistencia/[sessionId]` | — |
| Gestión | `/club/gestion` (`?tab=dashboard\|pagos`) | Dashboard · Pagos |

- Cada sección tiene **un solo encabezado** (título, notificaciones y ajustes) y sus tabs debajo; las pantallas que antes eran páginas sueltas pasan a ser el contenido de un tab.
- El tab elegido va en la dirección (`?tab=`): se puede volver a él desde una pantalla de detalle y sobrevive a recargar.
- Los tabs usan `SubTabs`, el mismo componente de siempre. Los tabs que ya tenían por dentro (género, Calendario…) se mantienen dentro del contenido.
- Se eliminan `/club/jugadores`, `/club/gestion/asistencia`, `/club/gestion/sesiones`, `/club/gestion/dashboard` y `/club/gestion/pagos` como páginas propias.

## Fuera de alcance
Resumen de asistencia por jugador, pantalla de inicio de Seguimiento con números rápidos, o cualquier función nueva: quedan para una entrega posterior de Seguimiento.

## Pruebas
- Unitarias: la barra del delegado (orden, direcciones, qué ítem queda activo en cada ruta) y que no queden enlaces a las direcciones eliminadas.
- Revisión visual en el navegador, en celular y escritorio, con un delegado de prueba.

## Actualización 2026-12-06: orden del menú del delegado
La barra del delegado (abajo en el celular, arriba en escritorio; es la misma lista, `clubNavItems`) queda en este orden: **Inicio · Seguimiento · Equipo · Torneos**. «Inicio» es la antigua sección **Gestión** con otro nombre en el menú: la dirección sigue siendo `/club/gestion` y sus pestañas (Dashboard y Pagos) no cambian. Aplica igual en celular y escritorio.

## Actualización 2026-12-06: Inicio, tema Cancha y tarjeta del club
- **Inicio** (la antigua Gestión): el título de la pantalla también pasa a «Inicio». Es la **pantalla de entrada del delegado**: el logo (barra de arriba, celular y escritorio) y el ingreso (`/club` sin `next`) llevan a `/club/gestion`, ya no a Torneos.
- **La tarjeta del club se oculta en Inicio y Seguimiento** (`ClubSection` ya no la dibuja ni recibe `club`). El club se ve y se edita desde **Ajustes** («Mi perfil y ajustes»); la tarjeta sigue en Equipo y en Ajustes.
- **El delegado adopta el sistema visual «Cancha»** (especificación 020), el mismo del organizador: `ClubLayout` aplica `tema-cancha` y carga Barlow Condensed y DM Sans; por eso la barra muestra el logo blanco de Amateur y toda el área del club se ve en el tema oscuro con lima. Aplica en celular y escritorio. Las pantallas se heredan por tokens; lo que tenga colores propios se revisa pantalla por pantalla.

## Actualización 2026-12-06: la fila de pestañas de Inicio
El **mes** de Inicio es un botón, el `MonthPicker` (`_components/month-picker.tsx`, documentado en el design system → Inputs), que va **a la izquierda de las pestañas, en la misma fila** (`InTabsRow` de `ClubSection`), en Dashboard y en Pagos (decisión del usuario):
- **El botón:** el ícono de calendario del design system (`CalendarIcon`, el mismo del selector de fecha, ahora un solo componente) a la izquierda y el mes como **«Dic. 2026»**: siempre las tres primeras letras del mes, con punto, y el año; igual en celular y escritorio. Mientras carga se ve desactivado y dice «Mes».
- **El panel:** al tocar el botón se abre un panel de 288 px con el año (‹ 2026 ›) y los doce meses. Solo se pueden elegir los meses con datos (los demás, desactivados; las flechas del año se desactivan si ese año no tiene meses); el mes elegido va en lima y el de hoy con borde. Cierra con Escape, al elegir o al tocar fuera.
- **Pagos:** se quita el botón «Definir cuota» de la fila y la fila «‹ mes ›» de más abajo (usa el mismo botón de mes). La cuota se edita con un **lápiz a la derecha del card «Recaudado»**, que abre el mismo formulario de «Definir cuota». Sin cuota definida sigue el botón «Definir cuota» del estado vacío.
- **Medidas:** en celular el botón (113 px) y las dos pestañas caben en la fila de 343 px; si no cupieran, las pestañas se desplazan.
Se quita el selector «‹ mes ›» con flechas y el texto «mes en curso».

## Actualización 2026-12-08: el detalle del Dashboard en tabs
Debajo de los tres cuadros de cifras del mes, el Dashboard reparte el detalle en tres tabs (`Tabs`, variante `segmented`), en celular y escritorio (decisión del usuario):

| Tab | Contenido, de arriba abajo |
|---|---|
| Entrenamientos (el que abre) | Realizados, cancelados, sin marcar y próximos del mes |
| Pagos | Cobro por mes y, debajo, Morosos |
| Asistencias | Asistencia por semana, Menor asistencia y Asistencia por categoría (las dos últimas solo si hay asistencia marcada en el mes) |

En **Pagos**, el cuadro «Recaudado» muestra además la **cuota del mes elegido** («Cuota del mes: S/ 80 por jugador»), en celular y escritorio. Quien tiene un monto propio lo sigue mostrando en su fila.
En ese cuadro, el **porcentaje va a la derecha de la barra** de progreso y los valores de abajo se separan con «|» (pagaron | por cobrar | vencidos).

El ícono de **Inicio** en el menú del delegado es el **isotipo de la marca** (`BrandIsotype`, 24 px), que toma el color del menú (activo o no).

La hoja compartida (`Sheet`: detalle de pagos del jugador, cuota del club, formularios de Seguimiento y «Actualizar partido finalizado») ocupa el **100% del ancho en celular** (menos de 768 px), con su X para cerrar; en escritorio sigue centrada con tope de 512 px.
Márgenes interiores de la hoja: **24 px** a los lados, arriba y abajo, en celular y escritorio (múltiplos de 4); el ícono de la X queda alineado a esos 24 px.
El mismo isotipo va junto al título «Inicio» de la página (celular y escritorio).
