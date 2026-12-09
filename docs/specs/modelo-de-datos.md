# Modelo de datos

Fuente: `app/prisma/schema.prisma`. Aquí solo lo que el esquema no dice: **para qué sirve cada cosa y qué reglas deben cumplirse siempre**.

## Mapa

```
User ──< UserRole                     (un usuario, varios roles)
User ──1 PlayerProfile >── Club        (un jugador pertenece a UN club o a ninguno)
User ──< Club (ownerId)                (un usuario puede ser dueño de varios clubes)
User ──< Tournament (organizerId)
Club ──< TeamCategory, StaffMember
Club ──< TournamentTeam >── Tournament (inscripción de un club en un torneo)
Club ──< TournamentRequest >── Tournament (solicitud del club o invitación del organizador)
Tournament ──< Match >── Club (local y visitante)
Match ──< MatchEvent >── PlayerProfile
PlayerProfile ──< PlayerStats >── Tournament   (estadísticas por jugador y torneo)
Club ──< PlayerInvitation                (invitaciones personales)
```

## Entidades y reglas

### User / UserRole
- `email` es único y se guarda en minúscula. Las búsquedas por correo son insensibles a mayúsculas.
- `passwordHash` es un hash de `bcryptjs`. Un valor que no es un hash válido (como `$2b$10$placeholder` del seed) **nunca** autentica.
- Un usuario debería tener al menos un rol: lo hace cumplir la API (registro y quitar rol), no la base de datos. `(userId, role)` sí es único en la base.
- Roles: `ADMIN`, `ORGANIZADOR`, `CLUB_OWNER`, `JUGADOR`, `SPONSOR`, `FAN`. Los dos últimos no tienen funcionalidad todavía.
- **Un administrador es solo administrador:** `ADMIN` no se combina con ningún otro rol (lo hacen cumplir la API de usuarios y de activar perfiles, `_lib/admin-roles.ts`). Entra por `/admin/login`; el login público lo rechaza. `npm run db:make-admin` deja una cuenta solo con `ADMIN` (y se niega si ya tiene torneos, clubes o equipos); `npm run db:remove-admin` le quita el rol a una cuenta con otros perfiles.
- **Eliminar una cuenta** (`DELETE /api/users/:id`, un admin o la propia persona; nunca la de un admin ni la propia desde el panel): se lleva sus fichas de jugador (con estadísticas y alineaciones; en las jugadas queda el registro sin jugador), su pertenencia a staff, las invitaciones y solicitudes que creó y sus roles. **No se elimina** si dirige equipos u organiza torneos: hay que resolver eso antes (`_lib/delete-user.ts`).
- **Cambiar el correo** (`PATCH /api/users/:id` con `email`, solo un admin): es el correo de acceso; se valida el formato y no puede coincidir con otra cuenta (sin distinguir mayúsculas). La contraseña no cambia.
- `organizerSlug`: primer tramo de la URL pública de sus torneos (`/{organizerSlug}/{slug}`). Único; se asigna al crear su primer torneo, a partir de la organización (o de su nombre si no tiene), con sufijo `-2`, `-3`… si ya existe, y nunca es una pantalla de la app (`_lib/slug.ts › RESERVED_SLUGS`). No cambia aunque se edite la organización.

### Club
- `ownerId` es obligatorio: todo club tiene un dueño, incluso un equipo temporal (su dueño es el organizador que lo creó).
- `isTemporary`: equipo creado por un organizador para su torneo, sin delegado ni métricas. No aparece en la búsqueda de la comunidad y solo lo puede inscribir su creador (o un admin). Al quitarlo del torneo se borra.
- `shortName` (abreviatura): de **1 a 10 caracteres**, contando espacios, para todos (admin, organizador al crear un equipo temporal, dueño del club): lo valida la API (`_lib/short-name.ts › shortNameError`) y lo limitan los formularios. Una más larga (anterior a la regla) se muestra con sus primeros 10 caracteres y `...` (`displayShortName`); el campo de edición muestra el valor real y exige acortarlo al guardar.
- **Oficializar:** un admin puede pasar un equipo temporal a un delegado con cuenta propia (`POST /api/clubs/:id/oficializar`): cambia el `ownerId`, quita `isTemporary` y da el rol `CLUB_OWNER`. No admite un administrador ni un dueño que ya dirige otro equipo (la app del club trabaja con un equipo por cuenta). El equipo sigue inscrito en sus torneos.
- **Eliminar un equipo** (`DELETE /api/clubs/:id`, solo un admin): no se puede si tiene partidos en algún torneo (primero hay que eliminar el torneo). Sin partidos se va con sus categorías, staff, invitaciones, solicitudes e inscripciones; sus jugadores quedan sin equipo, con su ficha y su cuenta.
- `withoutDelegate`: el club lo creó un admin sin delegado (especificación [009](009-jugadores-provisionales.md), entrega 5). `ownerId` es el admin, solo como dueño técnico, hasta que alguien acepte la invitación de delegado o se lo oficialice (entonces vuelve a `false`). Sale en la búsqueda; no admite solicitudes de jugadores ni co-delegados; su dueño técnico no se muestra a quien no es admin.
- `city`: ciudad del club (texto libre de hasta 60 caracteres, opcional). La edita el delegado o un admin y la ve el admin en Admin → Clubes (especificación [009](009-jugadores-provisionales.md), entrega 6).
- `inviteToken`: link para compartir; único; `null` hasta que se genera; secreto; rotarlo revoca el anterior.
- `delegado*`: datos de contacto del delegado del club (texto libre).

### PlayerProfile
- **Jugador provisional** (especificación [009](009-jugadores-provisionales.md)): una ficha **sin cuenta** (`userId` null) cargada por un admin, con `firstName`, `lastName`, `dni` (único, y solo entre provisionales: una ficha con cuenta lo deja en null y lo guarda en `User`) y `birthDate`, siempre en un club. Sus jugadas y estadísticas cuelgan de la ficha, así que al asignarle una cuenta (entrega 2) no se pierde nada. Un provisional solo está en un equipo. El DNI y la fecha de nacimiento nunca son públicos. El nombre de un jugador, con o sin cuenta, sale de `_lib/player-identity.ts`.
- **`ProfileInvitation`** (especificación [009](009-jugadores-provisionales.md), entrega 3): una invitación para que una persona reclame un perfil provisional. Lleva el perfil (`profileId`, con borrado en cascada), un `email` opcional (sin correo es un enlace para compartir), un `token` secreto y único, el `status` (`pending`, `review`, `accepted`, `cancelled`, `locked`), los `attempts` de DNI equivocado, quién la creó (`invitedBy`) y quién la aceptó, y cuándo vence (7 días). No guarda el DNI.
- **`DelegateInvitation`** (especificación [009](009-jugadores-provisionales.md), entrega 4): una invitación para que una persona pase a ser el delegado de un equipo temporal. Lleva el club (`clubId`, con borrado en cascada), un `email` opcional (sin correo es un enlace para compartir), un `token` secreto y único, el `status` (`pending`, `accepted`, `cancelled`), quién la creó (`invitedBy`) y quién la aceptó, y cuándo vence (7 días). Aceptarla hace lo mismo que *Oficializar*: `Club.ownerId` pasa a la cuenta y `isTemporary` a `false`.
- **`TournamentMesa`** (especificación [011](011-mesa.md)): la asignación de una cuenta con el perfil `MESA` a un torneo (`tournamentId`, `userId`, quién la asignó; única por torneo y cuenta; se borra en cascada). `MESA` es un valor nuevo de `Role` y es exclusivo: una mesa no tiene otros perfiles.
- **Un usuario puede jugar en varios clubes: tiene una ficha (`PlayerProfile`) por club.** `(userId, clubId)` es único. Además puede tener una ficha "libre" (`clubId` null: solo la posición, todavía sin equipo, p. ej. la del registro); al sumarse a un club se usa esa ficha en vez de crear otra. Que haya una sola libre lo cuida el código (`_lib/invite.ts › joinClub`), no la base: en Postgres los `NULL` no chocan en un índice único.
- `categoryId`, `number` y las estadísticas son **de cada ficha** (de cada club). La posición es de la persona: se aplica a todas sus fichas.
- `User.activeClubId`: con qué equipo "sale a la cancha" hoy (el que muestra Actividad). Sin relación a propósito: si ya no es uno de sus equipos, se ignora y se usa el más antiguo (`_lib/player-clubs.ts › resolveActiveClubId`).
- `clubId` es opcional (ficha libre).
- `status` por defecto `"activo"`.

### PlayerStats
- Único por `(playerId, tournamentId)`. Cuenta `goals`, `yellowCards`, `redCards` (las actualizan las jugadas del partido). `assists` y `matchesPlayed` existen pero **nadie los actualiza todavía**.

### Tournament
| Campo | Regla |
|---|---|
| `format` | `liga`, `grupos`, `copa`, `relampago`, `eliminacion` (ver [002](002-crear-torneo-y-equipos.md)) |
| `status` | `draft`, `inscripcion`, `en_curso`, `finalizado` |
| `maxTeams` | entero 2–256; `minTeams` opcional, ≤ `maxTeams` |
| `startDate` / `endDate` | fechas reales; `endDate` ≥ `startDate` |
| `deletedAt` | Cuándo se eliminó; `null` = activo. **Eliminar un torneo lo oculta, no lo borra** (`DELETE /api/tournaments/:id`): desaparece de todas las listas y pantallas (organizador, club, jugador, público) y de las estadísticas del panel, y un organizador ya no lo gestiona. Solo un admin lo ve (`GET /api/tournaments?deleted=1`, Admin → Torneos → Eliminados) para **restaurarlo** (`POST /api/tournaments/:id/restore`, con todos sus equipos, partidos y resultados) o **eliminarlo definitivamente** (`DELETE …?permanent=1`, solo si ya estaba eliminado; ahí sí se borra con su cascada). Los torneos eliminados siguen contando para eliminar al organizador o a un equipo con partidos. |
| `slug` | Segundo tramo de la URL pública (`/{organizerSlug}/{slug}`): sale del nombre al crearlo, con sufijo `-2`, `-3`… si el organizador ya tiene uno igual (único por `(organizerId, slug)`). No cambia al renombrarlo. `null` en torneos anteriores hasta correr `npm run db:backfill-slugs`; mientras tanto se usa `/convocatoria/{id}`. |
| `logoUrl` | Foto del torneo (URL https de Vercel Blob, hasta 500 caracteres); `null` = sin foto. La sube el organizador (asistente, paso *Información*) o el admin (formulario del torneo) con el mismo recorte circular y `/api/upload` que las fotos de equipo y jugador. |
| `deletedAt` | Borrado lógico: un torneo "eliminado" queda con fecha y se oculta para todos menos el admin, que lo ve en *Eliminados* y lo restaura (`POST /api/tournaments/:id/restore`). `?permanent=1` lo borra de verdad. No se pierde ningún dato asociado. Ver [008](008-observaciones-octubre-2026.md). |
| `location` | texto libre: la sede ("nombre, dirección"). **No existe una entidad Sede.** |
| `playoffTeams` | Solo `liga`: cuántos de la tabla pasan a llaves (2, 4, 8 o 16); `null` = la liga termina con la tabla. Se puede cambiar hasta que el cuadro esté armado. Con llaves, la liga no se da por terminada hasta jugarse el cuadro, y la tabla solo cuenta los partidos de la liga (no los `decisive`). |
| `modality`, `gender`, `minutesPerHalf`, `playersPerTeam`, `assignDelegates`, `registrationFee`, `refereeFee`, `rules` | Datos del asistente. Todos opcionales; los torneos anteriores no los tienen. |
| `seasonId` / `seasonStage` | Temporada a la que pertenece y en qué etapa: `apertura`, `clausura` o `final` (único por `(seasonId, seasonStage)`); los dos `null` fuera de una temporada. Un torneo de temporada no se elimina suelto ni cambia de tipo de competencia (`409`), y sus equipos quedan fijos desde que existe el Clausura. Ver [012](012-temporadas.md). |

Ciclo de vida: `inscripcion` → `en_curso` (al generar el fixture) → `finalizado` (al terminar su último partido). Detalle en [003](003-fixture.md) y [004](004-partido-en-vivo.md).

**Llaves en una liga**: cuando todos los partidos de la liga están finalizados, `POST /api/tournaments/:id/fixture` con `{ mode: "bracket" }` arma el cuadro con los primeros `playoffTeams` de la tabla. Sin más datos, los cruces son automáticos (el mejor contra el peor); con `pairs: [[a, b], …]` los cruces son los que eligió el organizador, entre los clasificados.

Si el organizador **edita una sede** (nombre o dirección), el texto nuevo reemplaza al viejo en sus torneos y en los partidos que todavía lo usaban (`PATCH /api/sedes/:id`); un partido con una sede puesta a mano no se toca.

### Season
- Una temporada al estilo Liga 1 ([012](012-temporadas.md)): agrupa la Apertura, el Clausura y la fase final de un organizador. `finalFormat`: `llaves`, `liguilla` o `ninguna`; `finalTeams`: cuántos de la General clasifican (`null` con `ninguna`).
- `slug` único por `(organizerId, slug)` y compartido con los torneos: torneos y temporadas del mismo organizador nunca repiten tramo.
- La tabla General, los campeones y el estado **no se guardan**: salen de sus torneos. `deletedAt`: eliminarla la oculta y desvincula sus torneos (no los borra).

### TournamentTeam
- Único por `(tournamentId, clubId)`. `groupName` solo aplica a torneos de formato `grupos`.

### TournamentRequest
- Solicitud de un club para entrar a un torneo (`kind: request`) o invitación del organizador a un club (`kind: invite`). `status`: `pending`, `accepted`, `declined`, `cancelled`.
- **Una fila por par** `(tournamentId, clubId)`: volver a pedir tras un rechazo o una cancelación reabre la misma fila. Aceptar crea el `TournamentTeam` en la misma transacción.
- Índice por `(clubId, status)`. Se borra en cascada con el torneo o el club. Detalle en [006](006-solicitudes-de-equipos.md).

### Match
| Campo | Regla |
|---|---|
| `status` | `programado`, `en_curso`, `finalizado` |
| `homeScore`, `awayScore` | `null` mientras no empezó; nunca `null` en un partido `en_curso` o `finalizado` |
| `date` + `time` | Día (medianoche UTC) y hora de reloj de la cancha (`"HH:MM"`, 24 h, sin zona) |
| `time = ""` | **Partido sin programar** (fixture manual). Su `date` es provisoriamente la fecha de inicio del torneo. |
| `matchday` | Número de fecha, desde 1 |
| `startedAt` | Se fija al empezar; de ahí sale el cronómetro |
| `finishedAt` | Se fija al finalizar y se borra al reabrir; de ahí sale el cierre de la ventana de la mesa ([011](011-mesa.md)) |
| `walkover` | W.O. ([019](019-actualizar-partido-finalizado.md)): nulo si se jugó; `home` o `away` = quien se presentó (gana 3-0); `both` = no se presentó ninguno (0-0, 0 puntos para los dos). El marcador lo pone el servidor y `walkover: null` lo deshace |
| `manualEntry` | Las jugadas se cargan a mano, con el minuto escrito y sin cronómetro ni tiempos: el partido queda `en_curso` con `startedAt` y `period` nulos ([019](019-actualizar-partido-finalizado.md)) |
| `period`, `firstHalfEndedAt`, `secondHalfStartedAt` | Los dos tiempos ([010](010-tiempos-del-partido.md)): `primer_tiempo`, `descanso`, `segundo_tiempo`; `null` en un partido sin empezar o que empezó antes de que existieran los tiempos |

### MatchEvent
- `type`: `gol`, `tarjeta_amarilla`, `tarjeta_roja`, `sustitucion`, `penal`.
- `playerInId`: solo en un cambio (`sustitucion`): el jugador que **entra** (`playerId` es quien sale). Si el jugador se elimina o se une a otra ficha, queda en `null` o se mueve a la ficha que se conserva.
- `recordedById`: quién registró la jugada (organizador, admin o mesa); `null` en las anteriores a [011](011-mesa.md).
- `half`: `1` o `2` según el tiempo en que se registró ([010](010-tiempos-del-partido.md)); `null` en un partido sin tiempos.
- `teamId` no tiene relación declarada con `Club` (se valida en la API que sea uno de los dos equipos del partido).
- Se borra en cascada con el partido.

### ClubFeeSettings / PlayerFeeSetting / MemberFee / FeePayment (especificación 015)
- **Cuotas mensuales de un club.** `ClubFeeSettings` (una fila por club: `monthlyFee` en soles y `dueDay`) y `PlayerFeeSetting` (una por ficha: `monthlyFeeOverride`, `startMonth`, `clubId`) viven en **tablas aparte** para que ninguna lectura del club o de la ficha las arrastre. Los importes son `Decimal(10,2)`.
- `MemberFee`: un mes de un jugador en un club, **único por `playerId, clubId, month`**, con el `amountDue` que se debía al generarse (cambiar la cuota después no lo reescribe).
- `FeePayment`: un abono. **Nunca se borra**: se anula con `voidedAt` y `voidedById`; lo abonado suma los no anulados. Guarda quién lo registró (`createdById`) y la fecha (`paidAt`, automática).
- Privacidad: la deuda de un jugador no sale de `/api/clubs/:id/gestion/**` (solo delegados y admin).

### TrainingPlace / TrainingSchedule / TrainingSession / Attendance (especificación 015, entrega 2)
- `TrainingPlace`: un lugar de entrenamiento **del club** (no de una persona). Con horarios o sesiones se archiva (`archivedAt`); sin uso se borra.
- `TrainingSchedule`: horario semanal (`weekday` 0 a 6, `startTime` HH:MM en hora de Lima, `durationMin`, `placeId`, `startDate`/`endDate` AAAA-MM-DD de vigencia, nulas solo en los horarios anteriores). `categoryId` null = todo el club. `active` false = quitado.
- `TrainingSession`: un entrenamiento concreto, con `startsAt` en UTC. Sale de un horario (`scheduleId`) o es suelto (null). **Única por `scheduleId, startsAt`** (así generar es idempotente). `status`: `programada` o `cancelada`. `movedManually` evita que editar el horario la pise.
- `Attendance`: `presente`, `ausente` o `justificado` de un jugador en una sesión, único por `sessionId, playerId`. **Sin fila = sin marcar.** Guarda quién la marcó y cuándo. Se borra en cascada con la sesión o la ficha.
- Privacidad: la asistencia de un jugador no sale de `/api/clubs/:id/gestion/**` (solo delegados y admin).

### ContentItem (especificación 016)
- Una **sección** de un documento editable por el admin: `kind` (`AYUDA`, `TERMINOS` o `POLITICAS`), `category` (solo Ayuda), `title` (la pregunta en Ayuda; opcional en los otros), `body` (texto plano) y `position` (el orden dentro del tipo). **Único por `kind, position`.** Sin llaves hacia otras tablas: `updatedById` guarda quién la editó, sin relación.
- Un tipo **sin filas** no está vacío: la página pública muestra el texto de partida del código. El admin reemplaza **todas** las secciones de un tipo de una vez (transacción).

### PlayerInvitation
- Invitación personal (a un correo). `status`: `pending`, `accepted`, `declined`. Vence a los 7 días. `token` único.
- El link general del club **no** usa esta tabla (usa `Club.inviteToken`).

## Reglas que cruzan entidades

1. Solo se inscriben o quitan equipos mientras el torneo está en `draft` o `inscripcion`, y hay cupo.
2. Un torneo con partidos no se puede reiniciar si algún partido ya empezó o tiene jugadas.
3. El torneo pasa a `finalizado` cuando **todos** sus partidos están `finalizado`, y vuelve a `en_curso` si se reabre uno.
4. Las tablas de posiciones cuentan solo partidos `finalizado`, por eso un partido terminado nunca tiene marcador vacío.
5. Un jugador con un club no se puede llevar a otro sin su consentimiento.

## Deuda del modelo (ver también [pendientes](pendientes-y-decisiones.md))
- Los estados y formatos son `String`, no enums de base de datos: los valores válidos se hacen cumplir en la API, no en Postgres.
- Sin entidad `Sede`: cada torneo y cada partido guardan un texto.
- **Índices (octubre 2026, auditoría hallazgo 2):** Prisma no crea índices para las claves foráneas, así que las consultas más frecuentes (los partidos de un torneo, las jugadas de un partido, los jugadores y los torneos de un club) hacían lectura completa de la tabla. Se agregaron 14: `Match(tournamentId, status)`, `Match(homeTeamId)`, `Match(awayTeamId)`, `MatchEvent(matchId)`, `MatchEvent(playerId)`, `PlayerProfile(clubId)`, `PlayerStats(tournamentId)`, `TournamentTeam(clubId)`, `Club(ownerId)`, `StaffMember(clubId)`, `TeamCategory(clubId)`, `PlayerInvitation(clubId)`, `StaffInvitation(clubId)` y `Sede(organizerId)`. Al agregar una relación que se consulta mucho, hay que declarar su `@@index`.
- `MatchEvent.teamId` sin relación con `Club`.
