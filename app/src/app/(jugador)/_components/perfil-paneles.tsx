"use client";

import Link from "next/link";
import { getClubPlayers } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import { formatTime12, formatWhenDate } from "@/_lib/match-format";
import { formatSolesAmount } from "@/_lib/club-fees";
import { peruToday, relativeDayLabel, timeRange } from "@/_lib/club-training";
import { achievements, formLabel, sumStats, type FormEntry, type StatsRow } from "@/_lib/player-profile";
import type { PlayerMatchSummary } from "@/_lib/player-profile-client";
import type { ClubProgress } from "@/_lib/club-progress-client";
import type { UserDetail } from "@/_lib/api";
import { btnOutline } from "@/_components/button-styles";
import { Chip } from "@/_components/chip";
import { ClubCrest } from "@/_components/club-crest";
import { PlayerAvatar } from "@/_components/player-avatar";
import { PageSpinner } from "@/_components/spinner";
import { StatTile } from "@/_components/stat-tile";
import { etiqueta12, etiqueta14, metadato, parrafoSecundario, titulo3, titulo5 } from "@/_components/type-styles";

type RecentMatch = PlayerMatchSummary & FormEntry;
type TournamentStats = UserDetail["playerProfiles"][number]["stats"][number];

const RESULT = { G: { label: "Ganó", tone: "exito" }, E: { label: "Empató", tone: "neutral" }, P: { label: "Perdió", tone: "error" } } as const;

/** «2026-12-06» → «06/12». */
const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border-primary px-4 py-8 text-center">
      <p className={`${parrafoSecundario} text-text-secondary`}>{children}</p>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className={`${titulo3} text-text-primary`}>{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

// ─── Resumen ────────────────────────────────────────────────────────────────

export function PanelResumen({ totals, next, recent, attendancePercent }: { totals: StatsRow; next: PlayerMatchSummary | null; recent: RecentMatch[]; attendancePercent: number | null }) {
  // De izquierda a derecha, del más antiguo al más reciente.
  const form = recent.slice(0, 5).reverse();
  const logros = achievements({ totals, form: recent, attendancePercent });

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        <StatTile label="Partidos" value={totals.matchesPlayed} />
        <StatTile label="Goles" value={totals.goals} highlight />
        <StatTile label="Asistencias" value={totals.assists} />
      </div>

      <Block title="Próximo partido">
        {next ? (
          <div className="rounded-xl border border-border-primary bg-surface-alt p-4">
            <div className="flex items-center justify-between gap-3">
              <TeamName team={next.home} />
              <span className="shrink-0 text-center">
                <span className={`block ${etiqueta14} text-brand-700`}>{formatWhenDate({ date: next.date, time: next.time })}</span>
                <span className={`block ${etiqueta12} text-text-primary`}>{formatTime12(next.time)}</span>
              </span>
              <TeamName team={next.away} />
            </div>
            <p className={`mt-3 text-center ${metadato} text-text-secondary`}>
              {next.tournamentName} · Fecha {next.matchday} · {next.location}
            </p>
          </div>
        ) : (
          <Empty>Tu club todavía no tiene un próximo partido programado.</Empty>
        )}
      </Block>

      <Block title="Mi forma">
        {form.length === 0 ? (
          <Empty>Cuando juegues tus primeros partidos, aquí vas a ver cómo te fue en cada uno.</Empty>
        ) : (
          <div className="rounded-xl border border-border-primary bg-surface-alt p-4">
            <div className="flex justify-between gap-2">
              {form.map((e) => (
                <div key={e.matchId} className="flex flex-col items-center gap-1.5">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${etiqueta14} ${formClass(e)}`}>{e.played ? formLabel(e) : "·"}</span>
                  <span className={`${metadato} text-text-secondary`}>{shortDate(e.date)}</span>
                </div>
              ))}
            </div>
            <p className={`mt-3 ${metadato} text-text-secondary`}>G: goles · TA: tarjeta amarilla · TR: tarjeta roja · –: jugó sin jugadas · ·: no jugó. Últimos {form.length} partidos.</p>
          </div>
        )}
      </Block>

      <Block title="Logros">
        {logros.length === 0 ? (
          <Empty>Tus logros aparecen aquí a medida que juegues y entrenes.</Empty>
        ) : (
          <div className="flex flex-wrap gap-2">
            {logros.map((l) => (
              <Chip key={l} tone="marca">
                {l}
              </Chip>
            ))}
          </div>
        )}
      </Block>
    </div>
  );
}

function formClass(e: FormEntry) {
  if (!e.played) return "border border-border-primary text-text-secondary";
  if (e.goals > 0) return "bg-surface-secondary text-text-invert";
  if (e.redCards > 0) return "bg-red/20 text-text-primary";
  if (e.yellowCards > 0) return "bg-tint-yellow text-text-primary";
  return "bg-btn-regular text-text-primary";
}

function TeamName({ team }: { team: PlayerMatchSummary["home"] }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
      <ClubCrest club={team} size="h-10 w-10" textSize="text-xs" />
      <span className={`${etiqueta14} line-clamp-2 text-text-primary`}>{team?.name ?? "Por definir"}</span>
    </span>
  );
}

// ─── Partidos ───────────────────────────────────────────────────────────────

export function PanelPartidos({ recent }: { recent: RecentMatch[] }) {
  if (recent.length === 0) return <Empty>Todavía no hay partidos jugados por tu club.</Empty>;
  return (
    <ul className="flex flex-col gap-3">
      {recent.map((m) => (
        <li key={m.matchId}>
          <Link href={`/jugador/torneos/${m.tournamentId}/partido/${m.matchId}`} className="block overflow-hidden rounded-xl border border-border-primary bg-surface-alt">
            <div className="flex items-center justify-between gap-2 border-b border-border-primary bg-btn-regular px-4 py-2">
              <span className={`${etiqueta12} truncate text-text-primary`}>
                {m.tournamentName} · Fecha {m.matchday}
              </span>
              <span className={`${metadato} shrink-0 text-text-secondary`}>{shortDate(m.date)}</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <ScoreRow team={m.home} score={m.homeScore} />
                <ScoreRow team={m.away} score={m.awayScore} />
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <Chip tone={RESULT[m.result].tone}>{RESULT[m.result].label}</Chip>
                {m.goals > 0 && (
                  <Chip tone="marca">
                    {m.goals} {m.goals === 1 ? "gol" : "goles"}
                  </Chip>
                )}
                {m.yellowCards > 0 && <Chip tone="aviso">Amarilla</Chip>}
                {m.redCards > 0 && <Chip tone="error">Roja</Chip>}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ScoreRow({ team, score }: { team: PlayerMatchSummary["home"]; score: number | null }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2">
        <ClubCrest club={team} size="h-6 w-6" textSize="text-[10px]" />
        <span className={`${etiqueta14} truncate text-text-primary`}>{team?.name ?? "Por definir"}</span>
      </span>
      <span className={`${etiqueta14} tabular-nums text-text-primary`}>{score ?? "-"}</span>
    </div>
  );
}

// ─── Estadísticas ───────────────────────────────────────────────────────────

export function PanelEstadisticas({ stats }: { stats: TournamentStats[] }) {
  if (stats.length === 0) return <Empty>Todavía no tienes estadísticas. En cuanto tu club te convoque a un torneo, tus goles y tarjetas van a aparecer aquí.</Empty>;
  const totals = sumStats(stats);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        <StatTile label="Partidos" value={totals.matchesPlayed} />
        <StatTile label="Goles" value={totals.goals} highlight />
        <StatTile label="Asistencias" value={totals.assists} />
        <StatTile label="Amarillas" value={totals.yellowCards} />
        <StatTile label="Rojas" value={totals.redCards} />
        <StatTile label="Torneos" value={stats.length} />
      </div>
      <Block title="Por torneo">
        <ul className="flex flex-col gap-3">
          {stats.map((s) => (
            <li key={s.tournament.id} className="rounded-xl border border-border-primary bg-surface-alt p-4">
              <h4 className={`${titulo5} text-text-primary`}>{s.tournament.name}</h4>
              <dl className="mt-3 grid grid-cols-5 gap-2 text-center">
                {(
                  [
                    ["PJ", s.matchesPlayed],
                    ["G", s.goals],
                    ["A", s.assists],
                    ["TA", s.yellowCards],
                    ["TR", s.redCards],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <dd className={`${titulo3} tabular-nums ${label === "G" ? "text-brand-700" : "text-text-primary"}`}>{value}</dd>
                    <dt className={`${metadato} text-text-secondary`}>{label}</dt>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}

// ─── Club ───────────────────────────────────────────────────────────────────

export function PanelClub({ progress, playerId, club }: { progress: ClubProgress | null; playerId: string | null; club: { id: string; name: string; shortName: string; color: string | null; logoUrl: string | null } | null }) {
  if (!club) return <Empty>Únete a un equipo para ver aquí tu club, tus entrenamientos y a tus compañeros.</Empty>;
  const today = peruToday(new Date());
  const nextSession = progress?.sessions.find((s) => s.status === "programada") ?? null;
  const pay = progress?.payments;

  return (
    <div>
      <div className="flex items-center gap-3 rounded-xl border border-border-primary bg-surface-alt p-4">
        <ClubCrest club={club} size="h-12 w-12" textSize="text-sm" />
        <div className="min-w-0">
          <p className={`${titulo5} truncate text-text-primary`}>{club.name}</p>
          <p className={`${metadato} text-text-secondary`}>{progress?.categoryName ? `Categoría ${progress.categoryName}` : "Todo el club"}</p>
        </div>
      </div>

      {progress && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-border-primary bg-surface-alt p-4">
            <p className={`${etiqueta12} text-text-secondary`}>Asistencia ({progress.attendance.windowDays} días)</p>
            <p className={`${titulo3} mt-1 text-brand-700`}>{progress.attendance.percent === null ? "Sin datos" : `${progress.attendance.percent}%`}</p>
          </div>
          <div className="rounded-xl border border-border-primary bg-surface-alt p-4">
            <p className={`${etiqueta12} text-text-secondary`}>Cuota</p>
            <p className="mt-1.5">
              {!pay?.defined ? <Chip>Sin cuotas</Chip> : pay.owed > 0 ? <Chip tone={pay.overdue > 0 ? "error" : "aviso"}>Debes {formatSolesAmount(pay.owed)}</Chip> : <Chip tone="exito">Al día</Chip>}
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-border-primary bg-surface-alt p-4">
            <p className={`${etiqueta12} text-text-secondary`}>Próximo entrenamiento</p>
            {nextSession ? (
              <p className={`${etiqueta14} mt-1 text-text-primary`}>
                {relativeDayLabel(nextSession.date, today)} · {timeRange(nextSession.time, nextSession.durationMin).replace("–", " a ")}
              </p>
            ) : (
              <p className={`${parrafoSecundario} mt-1 text-text-secondary`}>Tu club todavía no programó entrenamientos.</p>
            )}
          </div>
        </div>
      )}

      <Link href="/jugador/mi-club" className={`${btnOutline} mt-3 w-full`}>
        Ver Mi club
      </Link>

      <Companeros clubId={club.id} playerId={playerId} />
    </div>
  );
}

function Companeros({ clubId, playerId }: { clubId: string; playerId: string | null }) {
  const { data, loading } = useApi(() => getClubPlayers(clubId));
  const mates = (data ?? []).filter((p) => p.id !== playerId && p.status === "activo").slice(0, 8);
  return (
    <Block title="Compañeros de equipo">
      {loading ? (
        <PageSpinner />
      ) : mates.length === 0 ? (
        <Empty>Tu club todavía no tiene más jugadores en la plantilla.</Empty>
      ) : (
        <ul className="rounded-xl border border-border-primary bg-surface-alt">
          {mates.map((p) => (
            <li key={p.id} className="flex items-center gap-3 border-b border-border-primary px-4 py-3 last:border-0">
              <PlayerAvatar avatarUrl={p.user.avatarUrl} size="h-10 w-10" />
              <span className="min-w-0 flex-1">
                <span className={`${etiqueta14} block truncate text-text-primary`}>
                  {p.user.firstName} {p.user.lastName}
                </span>
                <span className={`${metadato} block text-text-secondary`}>{[p.number ? `Dorsal ${p.number}` : null, p.position].filter(Boolean).join(" · ") || "Sin posición"}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}
