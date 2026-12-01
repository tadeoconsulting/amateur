# 027 · Campeón destacado

**Estado:** 🟡 **en construcción, solo en local (2026-11-30).** Sin PR hasta que el usuario lo pida.
**Origen:** el usuario vio un torneo terminado con campeón que no se destacaba: «debemos destacarlo para que la experiencia de fútbol sea ideal».
**Toca:** las API de torneos (detalle y lista), un componente nuevo (`ChampionBanner` y `ChampionSeal`), las pantallas del organizador, la página pública, el club y el jugador, y el design system. No cambia la base de datos.

## Decisiones del usuario (2026-11-30)
1. **Cada torneo terminado destaca a su campeón.** En una temporada (especificación 012), el campeón de la temporada es el **campeón global**, un nivel por encima del de la Apertura o el Clausura.
2. **Pantallas:** el detalle del torneo del organizador, la página pública, las listas de torneos, y el club y el jugador (el detalle del torneo, sus listas de torneos y la página del club dentro del torneo).
3. **Cómo:** un **bloque de campeón arriba** (debajo de la tarjeta del torneo y antes de las pestañas), con el escudo grande, el trofeo, «Campeón» y el nombre del club, y una animación breve al entrar (sin animación si el sistema pide movimiento reducido).
4. **Color:** el del club campeón (degradado sobre el fondo) y el trofeo y la palabra «Campeón» en dorado (`--color-yellow`, #F8E294, ya existente).

## Medidas (confirmadas para celular y escritorio, 2026-11-30)
| Pieza | Celular | Escritorio |
|---|---|---|
| Bloque de torneo: escudo | 64 px | 80 px |
| Bloque de torneo: nombre del club | H1, 24 px | H1, 32 px |
| Bloque de temporada: escudo | 80 px | 96 px |
| Bloque de temporada: nombre del club | Display, 48 px | Display, 60 px |
| Bloque de temporada: borde y trofeo | dorados | dorados |
| Sello «Campeón» en listas y cabeceras: texto | 14 px (párrafo secundario) | 14 px |
| Sello «Campeón»: trofeo y escudo | 18 y 24 px | 18 y 24 px |

El sello empezó en 12 px (metadato); el usuario pidió el siguiente tamaño del design system, 14 px en celular y escritorio (2026-11-30).

## Quién es el campeón
Se reutiliza la regla de la especificación 012 (`tournamentChampion` en `_lib/season.ts`), ahora para cualquier torneo:
- Solo un torneo **finalizado** tiene campeón.
- Liga sin llaves: el primero de la tabla.
- Con cuadro (liga con llaves, eliminación, relámpago, copa): quien ganó la final (el partido decisivo que no alimenta a otro).
- Campeón de la temporada: el de la fase final o, sin fase final, el primero de la General (sin cambios).

`_lib/champion-server.ts` calcula el campeón de un torneo (y de varios a la vez para las listas). La API de detalle (`GET /api/tournaments/[id]`) y la de lista (`GET /api/tournaments`) devuelven `champion` (el club: id, nombre, nombre corto, escudo y color) o `null`.

## Dónde se ve
| Pantalla | Qué muestra |
|---|---|
| Organizador · detalle del torneo | Bloque de torneo |
| Organizador · detalle de la temporada | Bloque de temporada (campeón global) |
| Organizador · lista de torneos y de temporadas | Sello «Campeón» en la tarjeta |
| Página pública del torneo | Bloque de torneo |
| Página pública de la temporada | Bloque de temporada; las etapas con su sello |
| Club y jugador · detalle del torneo | Bloque de torneo |
| Club y jugador · listas de torneos | Sello «Campeón» |
| Página del club dentro del torneo | Sello «Campeón» en la cabecera, si ese club ganó |

## Design system
`ChampionBanner` (niveles `torneo` y `temporada`) y `ChampionSeal` se documentan en la página **Tournament** del design system con los componentes reales, y quedan clasificados en `registro.ts`.
