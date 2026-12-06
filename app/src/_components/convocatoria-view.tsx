"use client";

import { ChampionBanner } from "./champion-banner";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  createRequest,
  getClubs,
  getMatches,
  getMyRequests,
  getScorers,
  getStandings,
  getTournament,
  modalityLabel,
  resolveRequest,
  type ClubListItem,
  type TournamentDetail,
} from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { useTournamentRealtime } from "@/_lib/use-tournament-realtime";
import { useAuth, type AuthUser } from "@/lib/auth-context";
import { formatLabel, OPEN_STATUSES } from "@/_lib/tournament-labels";
import { btnOutline, btnSolid, btnText } from "@/_components/button-styles";
import { PageSpinner, Spinner } from "@/_components/spinner";
import { RequestStatusChip } from "@/_components/request-status-chip";
import { Toast } from "@/_components/toast";
import { StandingsTable, ScorersList } from "@/_components/tournament-results";
import { TournamentMatches } from "@/_components/tournament-matches";
import { isKnockoutOnly } from "@/_lib/knockout";
import { MatchesViewToggle } from "@/_components/matches-view-switch";
import { Tabs } from "@/_components/tabs";
import { TournamentLogo } from "@/_components/tournament-logo";
import { TeamsList } from "@/_components/teams-list";
import { parseView, withView } from "@/_lib/share-view";
import { ShareViewButton } from "@/_components/share-view-button";
import { SeasonScorersTabs, SeasonTables } from "@/_components/season-results";
import { STAGE_LABEL } from "@/_lib/season";
import { Label } from "@/_components/label";
import { Picklist } from "@/_components/picklist";

type Notify = (message: string, tone: "success" | "error") => void;
const PUB = { pub: true } as const;
type MainTab = "fixture" | "resultados" | "equipos" | "detalles";
type ResultadosSubTab = "tabla" | "goleadores";

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-brand-200 py-3 last:border-0">
      <dt className="font-body text-xs text-text-secondary">{label}</dt>
      <dd className="font-body text-sm font-semibold text-text-primary">{children}</dd>
    </div>
  );
}

/**
 * Página pública de un torneo (la que se comparte por WhatsApp). `publicPath` es su ruta
 * canónica (/{organizador}/{torneo}, o /convocatoria/{id} en torneos viejos): a ella vuelven
 * quienes inician sesión o se registran desde acá.
 */
export function ConvocatoriaView({ tournamentId, publicPath }: { tournamentId: string; publicPath: string }) {
  const { user, loading: loadingAuth } = useAuth();
  // Es una pantalla pública (OBS-58): sus lecturas pueden guardarse unos segundos en la caché de borde (`pub`).
  const { data: tournament, error, refetch } = useApi(() => getTournament(tournamentId, PUB));
  const { data: matchesData, loading: loadingMatches, refetchSilently: refetchMatches } = useApi(() => getMatches({ tournamentId: tournamentId }, PUB));
  const { data: standingsData, refetchSilently: refetchStandings } = useApi(() => getStandings(tournamentId, PUB));
  const { data: scorersData, refetchSilently: refetchScorers } = useApi(() => getScorers(tournamentId, PUB));
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  // null = todavía no eligió: abre en el fixture, o en los detalles si el torneo aún no tiene partidos
  // (una convocatoria abierta no tiene nada que seguir todavía, sí tiene bases y cupos).
  // La sección y la pestaña de resultados salen de la URL si la trae (un enlace compartido abre donde estaba quien lo compartió).
  const [pickedTab, setPickedTab] = useState<MainTab | null>(() => (typeof window !== "undefined" ? parseView(window.location.search).vista : null));
  const [resultadosTab, setResultadosTab] = useState<ResultadosSubTab>(() => (typeof window !== "undefined" ? (parseView(window.location.search).sub ?? "tabla") : "tabla"));
  const notify: Notify = (message, tone) => setToast({ message, tone });

  // Cada equipo de las tablas lleva a su página dentro de este torneo.
  const clubHref = (clubId: string) => `${publicPath}/equipo/${clubId}`;
  const matches = matchesData ?? [];
  const standings = standingsData ?? [];
  // Cuántos de la tabla pasan a llaves; solo una liga puede tenerlas.
  const llaves = tournament?.format === "liga" ? (tournament.playoffTeams ?? null) : null;
  // Eliminación y relámpago (especificación 029): sin tabla; Partidos y Llaves van juntos.
  const knockoutOnly = isKnockoutOnly(tournament?.format ?? "");
  const topScorers = scorersData ?? [];
  // El fan que abre el link ve el seguimiento del torneo — no solo la convocatoria — así que
  // esta pantalla también se suscribe a tiempo real, igual que las de organizador y club (ver
  // el comentario en useTournamentRealtime: hay que escuchar los partidos programados desde
  // antes de que arranquen, no solo los que ya están en_curso).
  const watchMatchIds = matches.filter((m) => m.status !== "finalizado").map((m) => m.id);
  // Las tablas de temporada (otras etapas y la General) se piden aparte: este número les avisa que hay novedades.
  const [liveVersion, setLiveVersion] = useState(0);
  useTournamentRealtime(watchMatchIds, () => {
    refetchMatches();
    refetchStandings();
    refetchScorers();
    setLiveVersion((v) => v + 1);
  });

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center px-6 text-center">
        <h1 className="font-heading text-4xl font-bold leading-tight text-text-primary">Esta convocatoria no existe</h1>
        <p className="mt-2 font-body text-sm text-text-secondary">
          El link puede estar incompleto o el torneo se eliminó. Pídele al organizador que te lo envíe de nuevo.
        </p>
        <Link href="/" className={`${btnOutline} mt-6`}>
          Ir al inicio
        </Link>
      </main>
    );
  }
  if (!tournament || loadingAuth || loadingMatches) return <PageSpinner />;
  const mainTab: MainTab = pickedTab ?? (matches.length > 0 ? "fixture" : "detalles");

  // Elegir una sección o una pestaña la deja también en la URL (los demás parámetros se conservan).
  function writeView(vista: MainTab, sub: ResultadosSubTab) {
    const query = withView(window.location.search.slice(1), { vista, sub });
    window.history.replaceState(null, "", `${window.location.pathname}?${query}${window.location.hash}`);
  }
  function pickTab(tab: MainTab) {
    setPickedTab(tab);
    writeView(tab, resultadosTab);
  }
  function pickResultados(sub: ResultadosSubTab) {
    setResultadosTab(sub);
    writeView("resultados", sub);
  }

  // El Clausura y la fase final de una temporada nacen con sus equipos y no reciben más (especificación 012).
  const seasonLocked = tournament.seasonStage === "clausura" || tournament.seasonStage === "final";
  const isOpen = OPEN_STATUSES.includes(tournament.status) && !seasonLocked;
  const teams = tournament._count.teams;
  const max = tournament.maxTeams;
  const free = max === null ? null : Math.max(0, max - teams);
  const percent = max ? Math.min(100, Math.round((teams / max) * 100)) : 0;
  // `?unirme=1` es la intención de quien llegó por el botón de pedir unirse: al volver de iniciar
  // sesión, registrarse o crear su equipo, la solicitud se envía sola (ver JoinPanel).
  const nextPath = `${publicPath}?unirme=1`;
  const format = [formatLabel(tournament.format), modalityLabel(tournament.modality)].filter(Boolean).join(" · ");

  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface-primary">
      {toast && <Toast message={toast.message} tone={toast.tone} onDismiss={() => setToast(null)} />}

      {/* La columna (430 px en el celular, más ancha en escritorio) es solo del contenido: la barra de acción de abajo ocupa todo el ancho. */}
      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col md:max-w-4xl lg:max-w-6xl">
      <header className="flex items-center justify-between px-4 py-3">
        <Link href="/" className="font-body text-lg font-bold text-text-primary">
          Amateur
        </Link>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${isOpen ? "bg-yellow/30 text-text-primary" : "bg-brand-300 text-brand-700"}`}
        >
          {isOpen ? "Inscripciones abiertas" : "Inscripciones cerradas"}
        </span>
      </header>

      {/* `@container`: lo de adentro se adapta al ancho de esta columna (una sola en el celular; más anchas en escritorio). */}
      <main className="@container flex-1 px-4 pb-6">
        <section className="rounded-2xl bg-surface-secondary p-5 text-text-invert @2xl:flex @2xl:items-end @2xl:justify-between @2xl:gap-10 @2xl:p-8">
          <div>
          <div className="flex items-center gap-3">
            {tournament.logoUrl && <TournamentLogo logoUrl={tournament.logoUrl} size="h-14 w-14" />}
            <div className="min-w-0">
              <p className="font-body text-xs text-brand-200">Convocatoria</p>
              <h1 className="mt-1 font-heading text-4xl font-bold leading-tight">{tournament.name}</h1>
            </div>
          </div>
          <p className="mt-2 font-body text-base leading-normal text-brand-200">
            {[tournament.category || "Libre", format].join(" · ")}
          </p>
          {/* Un torneo de temporada (especificación 012) lleva a la página de la temporada: campeones, General y goleador. */}
          {tournament.season && tournament.organizer.organizerSlug && (
            <Link
              href={`/${tournament.organizer.organizerSlug}/${tournament.season.slug}`}
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-700 px-3 font-body text-sm font-semibold text-text-invert transition-colors hover:bg-brand-500"
            >
              {tournament.seasonStage ? `${STAGE_LABEL[tournament.seasonStage]} de ` : ""}
              {tournament.season.name}
              <span aria-hidden="true">→</span>
            </Link>
          )}
          </div>

          <div className="mt-5 @2xl:mt-0 @2xl:w-80 @2xl:shrink-0">
            <div className="flex items-baseline justify-between font-body text-sm">
              <span>
                <strong className="font-heading text-lg font-bold">{teams}</strong>
                {max !== null && <span className="text-brand-200"> de {max} equipos</span>}
              </span>
              {free !== null && (
                <span className="text-brand-200">{free === 0 ? "Sin cupos" : `${free} ${free === 1 ? "cupo libre" : "cupos libres"}`}</span>
              )}
            </div>
            {max !== null && (
              <div
                role="progressbar"
                aria-label="Equipos inscritos"
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Math.min(teams, max)}
                className="mt-2 h-2 w-full rounded-full bg-brand-700"
              >
                <div className="h-2 rounded-full bg-verification transition-[width] duration-300" style={{ width: `${percent}%` }} />
              </div>
            )}
          </div>
        </section>

        {/* Campeón (especificación 027): lo primero que busca el fan de un torneo terminado. */}
        {tournament.champion && (
          <ChampionBanner club={tournament.champion} contexto={tournament.name} href={clubHref(tournament.champion.id)} className="mt-4" />
        )}

        {/* Un fan que abre este link no solo viene a inscribir un equipo: quiere seguir el
         * torneo — fixture, tabla, goleadores — igual que lo ve un organizador o un club. */}
        <div className="mt-4 flex items-center gap-1.5">
        <div className="no-scrollbar flex min-w-0 gap-1 overflow-x-auto sm:gap-1.5">
          {([
            { key: "fixture", label: "Fixture" },
            { key: "resultados", label: "Resultados" },
            { key: "equipos", label: "Equipos" },
            // Para el fan esta pestaña se llama "Detalles" (no "Torneo", como en organizador y
            // club) y va al final: lo primero que busca es el seguimiento.
            { key: "detalles", label: "Detalles" },
          ] as { key: MainTab; label: string }[]).map((t) => (
            <button
              key={t.key}
              onClick={() => pickTab(t.key)}
              className={`shrink-0 cursor-pointer rounded-lg px-[7px] py-2 font-body text-sm font-semibold transition-colors sm:px-3 ${
                mainTab === t.key ? "bg-surface-secondary text-text-invert" : "border border-border-primary text-text-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
          {/* Fuera de la fila que se desplaza: en el celular queda siempre a la vista (solo el ícono); donde hay espacio, con texto y pegado a "Detalles". */}
          {/* Eliminación, pestaña Partidos: el par Cuadro / Lista va junto a «Compartir». */}
          {knockoutOnly && mainTab === "fixture" && <MatchesViewToggle />}
          <ShareViewButton title={tournament.name} publicPath={publicPath} view={{ vista: mainTab, sub: resultadosTab }} />
        </div>

        {mainTab === "detalles" && (
          <div className="@2xl:grid @2xl:grid-cols-2 @2xl:items-start @2xl:gap-x-10">
            <dl className="mt-4">
              <Detail label="Inicio">{longDate(tournament.startDate)}</Detail>
              <Detail label="Sede">{tournament.location}</Detail>
              {tournament.gender && <Detail label="Género">{tournament.gender}</Detail>}
              {tournament.minutesPerHalf && <Detail label="Duración">2 tiempos de {tournament.minutesPerHalf} minutos</Detail>}
              <Detail label="Organizador">
                {tournament.organizer.firstName} {tournament.organizer.lastName}
              </Detail>
            </dl>

            {(tournament.registrationFee || tournament.refereeFee || tournament.rules.length > 0) && (
              <section className="mt-6 @2xl:mt-4">
                <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">Bases del torneo</h2>
                {(tournament.registrationFee || tournament.refereeFee) && (
                  <dl className="mt-2">
                    {tournament.registrationFee && <Detail label="Costo de inscripción">{tournament.registrationFee}</Detail>}
                    {tournament.refereeFee && <Detail label="Arbitraje">{tournament.refereeFee}</Detail>}
                  </dl>
                )}
                {tournament.rules.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 font-body text-sm text-text-primary">
                    {tournament.rules.map((rule, i) => (
                      <li key={i}>{rule}</li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {tournament.sponsors.length > 0 && (
              <section className="mt-6 @2xl:col-span-2">
                <h2 className="font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary">Con el auspicio de</h2>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {tournament.sponsors.map((s) => {
                    const logo = s.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- logo de sponsor: URL externa arbitraria.
                      <img src={s.logoUrl} alt={s.name} className="h-12 max-w-[140px] rounded-lg border border-border-primary bg-white object-contain p-1.5" />
                    ) : (
                      <div className="flex h-12 items-center rounded-lg border border-border-primary px-3 font-body text-sm font-semibold text-text-primary">
                        {s.name}
                      </div>
                    );
                    return s.website ? (
                      <a key={s.id} href={s.website} target="_blank" rel="noreferrer" aria-label={s.name}>
                        {logo}
                      </a>
                    ) : (
                      <span key={s.id}>{logo}</span>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {mainTab === "equipos" && (
          <div className="-mx-4">
            <TeamsList teams={tournament.teams} standings={knockoutOnly ? [] : standings} clubHref={clubHref} />
          </div>
        )}

        {mainTab === "fixture" && (
          <div className="mt-4">
            <TournamentMatches
              format={tournament.format}
              bleed
              syncUrl
              viewToggle="external"
              matches={matches}
              standings={standings}
              qualifyCount={llaves}
              hrefFor={(m) => `${publicPath}/partido/${m.id}`}
              clubHref={clubHref}
              onViewFullTable={() => pickTab("resultados")}
            />
          </div>
        )}

        {mainTab === "resultados" && (
          <div className="mt-4">
            {/* Eliminación (especificación 029): no hay tabla, solo goleadores. */}
            {!knockoutOnly && (
              <Tabs
                label="Resultados"
                className="pb-1 @2xl:hidden"
                value={resultadosTab}
                onChange={pickResultados}
                tabs={[
                  { key: "tabla", label: "Tabla" },
                  { key: "goleadores", label: "Goleadores" },
                ]}
              />
            )}

            {/* Celular: una pestaña a la vez. Escritorio: la tabla y los goleadores, uno junto al otro. */}
            <div className="@2xl:grid @2xl:grid-cols-5 @2xl:items-start @2xl:gap-8">
              {!knockoutOnly && (
              <div className={`mt-4 @2xl:col-span-3 ${resultadosTab === "tabla" ? "" : "hidden @2xl:block"}`}>
                <h2 className="mb-3 hidden font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary @2xl:block">Posiciones</h2>
                <SeasonTables tournament={tournament} clubHref={clubHref} version={liveVersion} className="pb-3" pub>
                  <StandingsTable standings={standings} qualifyCount={llaves} clubHref={clubHref} />
                </SeasonTables>
              </div>
              )}
              <div className={`mt-4 ${knockoutOnly ? "@2xl:col-span-5" : `@2xl:col-span-2 ${resultadosTab === "goleadores" ? "" : "hidden @2xl:block"}`}`}>
                <h2 className="mb-3 hidden font-heading text-xl md:text-2xl font-bold leading-tight text-text-primary @2xl:block">Goleadores</h2>
                <SeasonScorersTabs tournament={tournament} clubHref={clubHref} version={liveVersion} className="pb-3" pub>
                  <ScorersList scorers={topScorers} clubHref={clubHref} />
                </SeasonScorersTabs>
              </div>
            </div>
          </div>
        )}
      </main>

      </div>

      {/* Acción: fija abajo, a todo el ancho de la pantalla, respetando el área segura del celular. Su contenido sigue la columna. */}
      <footer className="sticky bottom-0 border-t border-brand-200 bg-surface-primary pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {/* Celular: las acciones a todo lo ancho. Escritorio: la barra se reparte — a la izquierda el contexto (torneo y cupos), a la derecha las acciones. */}
        <div className="mx-auto w-full max-w-[430px] px-4 md:flex md:max-w-none md:items-center md:justify-between md:gap-8 md:px-8">
        <div className="hidden min-w-0 items-center gap-3 md:flex">
          {tournament.logoUrl && <TournamentLogo logoUrl={tournament.logoUrl} size="h-10 w-10" />}
          <div className="min-w-0">
            <p className="truncate font-body text-sm font-semibold text-text-primary">{tournament.name}</p>
            <p className="truncate font-body text-xs text-text-secondary">
              {teams}
              {max !== null && ` de ${max}`} equipos
              {free !== null && ` · ${free === 0 ? "Sin cupos" : `${free} ${free === 1 ? "cupo libre" : "cupos libres"}`}`}
            </p>
          </div>
        </div>
        <div className="md:w-96 md:shrink-0">
        {!user ? (
          <div className="flex flex-col gap-2">
            <p className="font-body text-xs text-text-secondary">Para pedir unirte, entra con la cuenta de tu equipo o crea una: al terminar, tu solicitud se envía sola.</p>
            <div className="flex gap-2">
              <Link href={`/?auth=login&next=${encodeURIComponent(nextPath)}`} className={`${btnSolid} flex-1`}>
                Iniciar sesión
              </Link>
              <Link href={`/?auth=register&rol=CLUB_OWNER&next=${encodeURIComponent(nextPath)}`} className={`${btnOutline} flex-1`}>
                Crear cuenta
              </Link>
            </div>
          </div>
        ) : (
          <JoinPanel user={user} tournament={tournament} isOpen={isOpen} nextPath={nextPath} onChanged={refetch} notify={notify} />
        )}
        </div>
        </div>
      </footer>
    </div>
  );
}

/** Lo que puede hacer quien tiene sesión. Se monta ya con la sesión, para consultar una sola vez. */
function JoinPanel({
  user,
  tournament,
  isOpen,
  nextPath,
  onChanged,
  notify,
}: {
  user: AuthUser;
  tournament: TournamentDetail;
  isOpen: boolean;
  nextPath: string;
  onChanged: () => void;
  notify: Notify;
}) {
  const { data: clubs } = useApi(() => getClubs({ delegateId: user.id }));
  const { data: mine, refetch: refetchMine } = useApi(() => getMyRequests({ tournamentId: tournament.id }));
  const [chosen, setChosen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const enrolledIds = useMemo(() => new Set(tournament.teams.map((t) => t.club.id)), [tournament.teams]);

  // Quien vino a pedir unirse (`?unirme=1`, que dejan los botones de iniciar sesión / crear cuenta /
  // crear mi equipo de esta misma pantalla) no debería tener que volver a tocar "Solicitar unirme"
  // después de registrarse o crear su equipo: con un solo equipo, la solicitud se envía sola. El
  // organizador sigue decidiendo si entra. Con varios equipos no se adivina cuál: se elige abajo.
  const autoRequested = useRef(false);
  useEffect(() => {
    if (autoRequested.current || !clubs || !mine) return;
    if (new URLSearchParams(window.location.search).get("unirme") !== "1") return;
    autoRequested.current = true;
    window.history.replaceState(null, "", window.location.pathname); // la intención se usa una sola vez

    const only = clubs.length === 1 ? clubs[0] : null;
    const isFull = tournament.maxTeams !== null && tournament._count.teams >= tournament.maxTeams;
    if (!only || !isOpen || isFull || user.id === tournament.organizerId) return;
    if (enrolledIds.has(only.id) || mine.some((r) => r.club.id === only.id)) return;

    void (async () => {
      const result = await createRequest(tournament.id, only.id);
      if (!result.ok) {
        notify(result.error ?? "No se pudo enviar la solicitud", "error");
        onChanged();
        return;
      }
      notify(`Solicitud enviada con ${only.name}. El organizador la revisará.`, "success");
      refetchMine();
    })();
  }, [clubs, mine, isOpen, user.id, tournament, enrolledIds, notify, onChanged, refetchMine]);

  if (user.id === tournament.organizerId) {
    return (
      <div className="flex items-center justify-between gap-3">
        <p className="font-body text-base leading-normal text-text-primary">Este es tu torneo.</p>
        <Link href={`/torneos/${tournament.id}`} className={btnOutline}>
          Administrar
        </Link>
      </div>
    );
  }
  if (!clubs || !mine) {
    return (
      <div className="flex min-h-11 items-center justify-center text-brand-500">
        <Spinner />
      </div>
    );
  }
  if (!isOpen) {
    return <p className="font-body text-sm text-text-secondary">Las inscripciones de este torneo ya cerraron.</p>;
  }
  if (clubs.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <p className="font-body text-xs text-text-secondary">Para pedir unirte necesitas un equipo. Crearlo toma un minuto.</p>
        <Link href={`/club?next=${encodeURIComponent(nextPath)}`} className={`${btnSolid} w-full`}>
          Crear mi equipo
        </Link>
      </div>
    );
  }

  const club: ClubListItem = clubs.find((c) => c.id === chosen) ?? clubs.find((c) => !enrolledIds.has(c.id)) ?? clubs[0];
  const req = mine.find((r) => r.club.id === club.id);
  const isFull = tournament.maxTeams !== null && tournament._count.teams >= tournament.maxTeams;

  async function send() {
    setBusy(true);
    const result = await createRequest(tournament.id, club.id);
    setBusy(false);
    if (!result.ok) {
      notify(result.error ?? "No se pudo enviar la solicitud", "error");
      onChanged();
      return;
    }
    notify("Solicitud enviada. El organizador la revisará.", "success");
    refetchMine();
  }

  async function cancel(requestId: string) {
    setBusy(true);
    const result = await resolveRequest(requestId, "cancel");
    setBusy(false);
    if (!result.ok) {
      notify(result.error ?? "No se pudo cancelar", "error");
      refetchMine();
      return;
    }
    notify("Cancelaste tu solicitud.", "success");
    refetchMine();
  }

  return (
    <div className="flex flex-col gap-2">
      {clubs.length > 1 && (
        <div>
          <Label htmlFor="club-select" className="mb-1 block">
            Solicitar con el equipo
          </Label>
          <Picklist id="club-select" value={club.id} onChange={(v) => setChosen(v)}>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Picklist>
        </div>
      )}

      {enrolledIds.has(club.id) ? (
        <p role="status" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-verification/20 font-body text-sm font-semibold text-text-primary">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {club.name} ya está inscrito
        </p>
      ) : req?.kind === "request" ? (
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <RequestStatusChip status="pending" />
            <span className="font-body text-sm text-text-primary">Solicitud enviada</span>
          </span>
          <button onClick={() => cancel(req.id)} disabled={busy} className={btnText}>
            {busy && <Spinner size={16} label="Cancelando" />}
            Cancelar
          </button>
        </div>
      ) : req?.kind === "invite" ? (
        <div className="flex items-center justify-between gap-2">
          <span className="font-body text-sm font-semibold text-text-primary">Este torneo invitó a tu equipo</span>
          <Link href="/club/torneos?tab=solicitudes" className={btnSolid}>
            Responder
          </Link>
        </div>
      ) : (
        <button onClick={send} disabled={busy || isFull} className={`${isFull ? btnOutline : btnSolid} min-h-12 w-full`}>
          {busy && <Spinner size={16} label="Enviando" />}
          {isFull ? "Sin cupos" : "Solicitar unirme"}
        </button>
      )}
    </div>
  );
}
