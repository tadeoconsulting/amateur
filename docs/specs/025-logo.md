# 025 · Logo de Amateur (versión blanca, para el tema oscuro)

**Estado:** 🟡 **en construcción, solo en local (2026-11-28).** Sin PR hasta que el usuario lo pida.
**Origen:** el usuario entregó el logo blanco (`AmateurWhite.svg`) para la versión oscura.
**Toca:** `src/_components/` (componente nuevo `BrandLogo`), las barras de la plataforma y la landing; el design system. No cambia la API ni la base de datos.

## Decisiones (tomadas por el usuario, 2026-11-28)
| # | Pregunta | Decisión |
|---|---|---|
| 1 | Dónde va | **Plataforma y landing:** barra de escritorio (`TopNav`) y barra del celular (`MobileTopBar`) de los ámbitos con tema «Cancha», y la barra y el pie de la landing. |
| 2 | Tamaño | **20 px de alto en el celular, 24 px en escritorio** (desde 768 px). El ancho sale de la proporción (1399 × 238): unos 118 y 141 px. |

## Cómo funciona
- El archivo vive en `public/brand/amateur-blanco.svg` (relleno `#F2F2F2`).
- `BrandLogo` (`src/_components/brand-logo.tsx`), con `tono`:
  - `auto` (por omisión): dentro de `.tema-cancha` muestra el logo blanco; en los ámbitos que siguen en tema claro (club, jugador, admin) muestra el texto «Amateur» como antes, **hasta que haya un logo oscuro**.
  - `blanco`: siempre el logo blanco. Lo usa la landing, que siempre es oscura. Reemplaza «Amateur.» de la barra y la «a» + «amateur» del pie.
- Texto alternativo «Amateur»; el enlace a la portada del rol no cambia.
- Documentado en el design system, página **Navigation** → «BrandLogo (logo)».

## Pendiente
- Logo en versión oscura para el tema claro (cuando el usuario lo entregue): entra como un `tono` más y reemplaza el texto de `auto`.
