# 028 · El administrador vincula equipos a un torneo

**Estado:** ✅ **mergeada (PR #203, 2026-11-30).** Falta la prueba de punta a punta (el administrador vincula y el delegado ve el aviso).
**Origen:** «Como administrador, al crear un torneo necesito vincular los equipos directamente».
**Toca:** la API de inscripción de equipos, las solicitudes (un tipo nuevo, sin migración), la pantalla «Agregar equipo» del torneo, Admin → Torneos, y una campana nueva en el perfil del club con su pantalla de notificaciones. No cambia la base de datos.

## Decisiones del usuario (2026-11-30)
1. **Dónde:** en el detalle del torneo, la misma pantalla «Agregar equipo» del organizador. Se entra desde **Admin → Torneos**, con un botón **«Vincular equipos»** en la fila de cada torneo.
2. **Qué equipos:** **clubes existentes** (oficiales o temporales, de cualquier dueño) y **crear un equipo nuevo** (temporal), que ya existía.
3. **Aviso:** el delegado se entera por una **notificación en la campana de su perfil**.
4. **PR aparte** del campeón destacado (especificación 027).

## Cómo funciona
- En «Agregar equipo → Buscar equipo», el administrador ve **«Vincular»** en cada club que no está inscrito (el organizador sigue viendo «Agregar» en sus clubes e «Invitar» en los demás). Vincular inscribe al club al instante, sin que el delegado tenga que aceptar. Las reglas de siempre siguen: el torneo debe tener las inscripciones abiertas y cupo libre.
- La API (`POST /api/tournaments/[id]/teams`) ya dejaba al administrador inscribir cualquier club. Ahora, cuando lo hace con un club que **no es suyo**, deja registrado el aviso en la misma operación: una fila de `TournamentRequest` con `kind = "vinculo"` y `status = "accepted"` (si había una invitación o solicitud pendiente de ese club, pasa a ser el aviso). No hace falta migración: `kind` es texto.
- Un aviso no se acepta ni se rechaza: nunca está pendiente, así que no aparece en Solicitudes ni admite acciones.

## La campana del club
- El perfil del club tiene una **campana** en la barra de arriba, a la izquierda de la cuenta, como la del organizador. La campana es un componente único, `NotificationsBell` (`_components/notifications-bell.tsx`), que usan los dos perfiles y que está documentado en el design system (Navigation).
- La campana muestra un número con los avisos sin ver más las invitaciones pendientes. «Visto» se guarda en el navegador: al abrir la pantalla de notificaciones, los avisos de hasta ese momento quedan vistos.
- **`/club/notificaciones`** (antes redirigía a Solicitudes) lista:
  - las invitaciones por responder, con un enlace a Torneos → Solicitudes;
  - los avisos de los últimos 30 días: «Amateur inscribió a {club} en {torneo}», con cuándo pasó y el botón «Ver torneo».
- La API `GET /api/tournament-requests/mine?avisos=1` devuelve esos avisos.

## Historial del organizador
Un vínculo del administrador aparece en el historial de notificaciones del organizador del torneo: «Amateur inscribió a {club} en {torneo}».
