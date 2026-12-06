# 029 · Eliminación sin tabla: partidos y llaves en una sola pestaña

**Estado:** 🟢 **en PR (2026-12-01).**
**Origen:** «Los torneos por eliminación no deben tener tablas: no suman puntos, es por llaves y no hay acumulado. Partidos y llaves son lo mismo: un tipo de vista los diferencia, pero son parte del mismo tab».
**Toca:** las cuatro pantallas de un torneo (organizador, página pública, club y jugador), la página del club dentro del torneo, un componente nuevo y el design system. No cambia la API ni la base de datos.

## Decisiones del usuario (2026-12-01)
1. **Qué formatos:** solo **eliminación directa y relámpago** (`isKnockoutOnly` en `_lib/knockout.ts`). La **Copa** (fase de grupos con puntos) y la **liga con llaves** siguen como hoy: tienen tabla y su pestaña Llaves.
2. **Vista:** un selector de dos opciones, **Cuadro** (por omisión) y **Lista**, que va en la URL (`?modo=cuadro|lista`). Es el tab `segmented` de segundo nivel de la especificación 024: no se agrega ninguna medida nueva.
3. **Alrededor de la tabla:**
   - se quita la tabla que va junto al fixture en escritorio;
   - en la página del club dentro del torneo, «Posición en la tabla» se reemplaza por **«En el cuadro»**: la ronda en la que está el club («Juega semifinal», «Avanzó a final», «Eliminado en cuartos de final» o «Campeón»);
   - en Resultados (página pública y club) desaparece la sub-pestaña Tabla y queda solo Goleadores.
4. **Perfiles:** organizador, página pública, club y jugador.

## Qué cambia en un torneo de eliminación
| Antes | Ahora |
|---|---|
| Pestañas: Partidos · Llaves · Tabla · Goleadores · Equipos | **Partidos** (con la vista Cuadro / Lista) · Goleadores · Equipos |
| Tabla de posiciones junto al fixture | Sin tabla |
| «Equipos» con puntos y PJ de cada uno | Solo el escudo y el nombre |
| Resultados: Tabla y Goleadores | Resultados: Goleadores |
| Club: «1.º de 8, 3 puntos» | Club: «En el cuadro: Juega semifinal» |

Cada cruce del cuadro lleva el día y la hora (o «Por definir»), arriba a la derecha, en el mismo 12 px del estado; los penales van junto al estado (2026-12-01).

El organizador sigue armando y editando desde la misma pestaña: la vista Cuadro lleva el armado de llaves, y la vista Lista el «+» para agregar un partido y el lápiz para editar.

## Componentes
- `TournamentMatches` (`_components/tournament-matches.tsx`): la pestaña de partidos de las cuatro pantallas. Con liga, copa y los demás formatos es el fixture con su tabla de al lado (como antes); con eliminación es el selector Cuadro / Lista.
- `MatchesViewSwitch`: la vista (Cuadro o Lista) según el estado compartido `_lib/matches-view.ts` (`?modo=` en la dirección).
- `MatchesViewToggle` / `ViewToggle` (`_components/view-toggle.tsx`, documentado en el design system → Tabs): el selector, **desde 2026-12-06** un par de botones con íconos (cuadrícula = Cuadro, dos franjas = Lista), de 44 × 44 px unidos en una pieza con borde, **iguales en celular y escritorio**. Va en la **fila de pestañas**, a la derecha: junto a «Acciones» en el organizador (`trailing` de `Tabs`), junto a «Compartir» en jugador y en la página pública, y a la derecha de las pestañas «Torneo» (y del título «Todos los partidos») en el club. Solo en eliminación y relámpago, y solo en la pestaña Partidos. Reemplaza al tab `segmented` «Cuadro / Lista» que iba debajo. Estados: default, hover, active (presionado), selected (lima, `aria-pressed`), focus y disabled. Una pantalla sin esa fila puede usar `TournamentMatches` con `viewToggle="inline"` (por omisión), que lo dibuja arriba del contenido a la derecha.
- `BracketRounds`: el cuadro de solo lectura, ronda por ronda, que antes vivía solo en el organizador. Ahora lo usan los cuatro perfiles; un cruce sin rival no es un enlace.
- `clubBracketStatus` (`_lib/knockout.ts`): dónde está un club en el cuadro.
- Los tres están documentados en el design system (Tournament) con un cuadro de ejemplo inventado, y clasificados en `registro.ts`.

## Datos existentes
No hay migración: los torneos de eliminación que ya tienen una tabla calculada simplemente dejan de mostrarla. El campeón sigue saliendo de la final (especificación 027).
