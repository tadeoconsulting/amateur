"use client";

import { TournamentHeader } from "@/_components/tournament-header";
import { CompactStandings } from "@/_components/compact-standings";
import { TournamentMatchCard } from "@/_components/tournament-match-card";
import { PlayerSanctionRow } from "@/_components/player-sanction-row";
import { PlayerListRow } from "@/_components/player-list-row";
import { MatchTimeline } from "@/_components/match-timeline";
import { TopScorerRow } from "@/_components/top-scorer-row";
import { ChampionBanner, ChampionSeal } from "@/_components/champion-banner";
import { BracketRounds } from "@/_components/bracket-rounds";
import { MatchesViewSwitch } from "@/_components/matches-view-switch";
import { TournamentMatches } from "@/_components/tournament-matches";
import type { MatchListItem } from "@/_lib/api";
import { tournaments, standings, matches, playerSanctions, matchEvents, players, clubs } from "@/_lib/mock-data";

/** Club inventado para los ejemplos del campeón (el repo es público: nada de datos reales). */
const campeonEjemplo = { id: "ejemplo", name: "Deportivo Los Halcones", shortName: "HAL", logoUrl: null, color: "#1E88E5" };

/** Un cuadro inventado de 4 equipos (semifinales y final) para los ejemplos de eliminación. */
const cuadroEjemplo: MatchListItem[] = (() => {
  const team = (id: string, name: string, shortName: string, color: string) => ({ id, name, shortName, logoUrl: null, color });
  const [halcones, tigres, lobos, aguilas] = [
    team("h", "Deportivo Los Halcones", "HAL", "#1E88E5"),
    team("t", "Club Tigres del Sur", "TIG", "#FB8C00"),
    team("l", "Lobos FC", "LOB", "#8E24AA"),
    team("a", "Águilas Unidas", "AGU", "#43A047"),
  ];
  const base = { tournamentId: "ejemplo", date: "2026-12-06", time: "16:00", location: "Cancha 1", groupName: null, decisive: true, phase: "regulacion" as const, nextMatchId: null, nextMatchSlot: null, penaltyHomeScore: null, penaltyAwayScore: null, _count: { events: 0 } };
  return [
    { ...base, id: "s1", matchday: 1, status: "finalizado", homeTeamId: "h", awayTeamId: "t", homeScore: 2, awayScore: 1, winnerTeamId: "h", homeTeam: halcones, awayTeam: tigres },
    { ...base, id: "s2", matchday: 1, status: "finalizado", homeTeamId: "l", awayTeamId: "a", homeScore: 1, awayScore: 1, winnerTeamId: "a", penaltyHomeScore: 3, penaltyAwayScore: 4, homeTeam: lobos, awayTeam: aguilas },
    { ...base, id: "f", matchday: 2, status: "programado", homeTeamId: "h", awayTeamId: "a", homeScore: null, awayScore: null, winnerTeamId: null, homeTeam: halcones, awayTeam: aguilas },
  ];
})();

export default function TournamentComponentsPage() {
  const tournament = tournaments[0];
  const finishedMatch = matches.find((m) => m.status === "finalizado")!;
  const scheduledMatch = matches.find((m) => m.status === "programado")!;
  const events = matchEvents.filter((e) => e.matchId === finishedMatch.id);

  return (
    <>
      <header className="mb-10">
        <p className="text-xs font-semibold tracking-[0.08em] text-verification uppercase">
          Components
        </p>
        <h1 className="mt-2 font-heading text-4xl font-bold text-text-primary">
          Tournament
        </h1>
        <p className="mt-3 max-w-xl font-body text-base leading-relaxed text-text-secondary">
          Componentes reutilizables para torneos, partidos y jugadores.
          Importados desde <code className="rounded bg-brand-300 px-1 text-xs">@/_components/</code>.
          Usados en las pantallas de detalle de torneo y partido.
        </p>
      </header>

      {/* Campeón (especificación 027) */}
      <Section title="ChampionBanner y ChampionSeal (campeón)">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Bloque de torneo · escudo 64/80 px · nombre en H1 (24/32 px) · siempre oscuro, con el color del club y el oro
          </p>
          <div className="mx-auto max-w-[430px] md:max-w-2xl">
            <ChampionBanner club={campeonEjemplo} contexto="Copa de Verano 2026" />
          </div>
          <p className="mt-6 mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Bloque de temporada (campeón global) · escudo 80/96 px · nombre en Display (48/60 px) · borde dorado
          </p>
          <div className="mx-auto max-w-[430px] md:max-w-2xl">
            <ChampionBanner club={campeonEjemplo} nivel="temporada" contexto="Temporada 2026" />
          </div>
          <p className="mt-6 mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Sello para listas y cabeceras · texto 14 px · trofeo 18 px · escudo 24 px
          </p>
          <div className="flex flex-wrap gap-2">
            <ChampionSeal club={campeonEjemplo} />
            <ChampionSeal club={campeonEjemplo} label="Campeón de la temporada" />
            <ChampionSeal />
          </div>
        </div>
        <CodeRef
          component="ChampionBanner, ChampionSeal"
          path="@/_components/champion-banner.tsx"
          props={[
            "ChampionBanner: club: ChampionClub, nivel?: \"torneo\" | \"temporada\", contexto?: string, href?: string",
            "ChampionSeal: club?: ChampionClub | null, label?: string",
          ]}
        />
      </Section>

      {/* Eliminación (especificación 029) */}
      <Section title="TournamentMatches, MatchesViewSwitch y BracketRounds (eliminación)">
        <div className="rounded-xl border border-brand-200 bg-surface-primary p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Eliminación y relámpago: sin tabla, y Partidos y Llaves en una sola pestaña con dos vistas · Cuadro (por omisión) y Lista
          </p>
          <div className="mx-auto max-w-[430px] md:max-w-2xl">
            <TournamentMatches format="eliminacion" matches={cuadroEjemplo} standings={[]} qualifyCount={null} onViewFullTable={() => {}} />
          </div>
        </div>
        <p className="font-body text-sm text-text-secondary">
          Con liga, copa y los demás formatos, <code className="rounded bg-brand-300 px-1 text-xs">TournamentMatches</code> muestra el fixture por fechas con la
          tabla al lado. El selector de vista es el par de íconos <code className="rounded bg-brand-300 px-1 text-xs">ViewToggle</code> (cuadrícula y lista), que en las pantallas va en la fila de pestañas; aquí se dibuja arriba del contenido.
        </p>
        <div className="rounded-xl border border-brand-200 bg-surface-primary p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            MatchesViewSwitch con BracketRounds (el cuadro de solo lectura, con los cruces del club Halcones resaltados)
          </p>
          <div className="mx-auto max-w-[430px] md:max-w-2xl">
            <MatchesViewSwitch
              cuadro={<BracketRounds matches={cuadroEjemplo} highlightClubId="h" />}
              lista={<p className="px-4 py-8 text-center font-body text-sm text-text-secondary">Aquí va el fixture por fechas.</p>}
            />
          </div>
        </div>
        <CodeRef
          component="TournamentMatches, MatchesViewSwitch, BracketRounds"
          path="@/_components/tournament-matches.tsx"
          props={[
            "TournamentMatches: format: string, matches, standings, qualifyCount, hrefFor?, highlightClubId?, onEdit?, onAdd?, onViewFullTable, bleed?, syncUrl?, cuadro?",
            "MatchesViewSwitch: cuadro: ReactNode, lista: ReactNode, syncUrl?: boolean, toggle?: \"inline\" | \"external\"  // ?modo=cuadro|lista",
            "BracketRounds: matches, hrefFor?, highlightClubId?",
          ]}
        />
      </Section>

      {/* TournamentHeader */}
      <Section title="TournamentHeader">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Card de informacion del torneo
          </p>
          <div className="mx-auto max-w-[430px]">
            <TournamentHeader tournament={tournament} />
          </div>
        </div>
        <CodeRef
          component="TournamentHeader"
          path="@/_components/tournament-header.tsx"
          props={["tournament: Tournament"]}
        />
      </Section>

      {/* CompactStandings */}
      <Section title="CompactStandings">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Tabla de posiciones compacta (top 3)
          </p>
          <div className="mx-auto max-w-[430px]">
            <CompactStandings rows={standings} onViewFull={() => {}} />
          </div>
        </div>
        <CodeRef
          component="CompactStandings"
          path="@/_components/compact-standings.tsx"
          props={["rows: StandingsRow[]", "onViewFull?: () => void"]}
        />
      </Section>

      {/* TournamentMatchCard */}
      <Section title="TournamentMatchCard">
        <div className="rounded-xl border border-brand-200 bg-white p-6">
          <p className="mb-3 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Partido finalizado
          </p>
          <div className="mx-auto max-w-[430px]">
            <TournamentMatchCard match={finishedMatch} />
          </div>
          <p className="mb-3 mt-6 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Proximo partido con CTA
          </p>
          <div className="mx-auto max-w-[430px]">
            <TournamentMatchCard match={scheduledMatch} showDefineLineup />
          </div>
        </div>
        <CodeRef
          component="TournamentMatchCard"
          path="@/_components/tournament-match-card.tsx"
          props={["match: Match", "showDefineLineup?: boolean"]}
        />
      </Section>

      {/* PlayerSanctionRow */}
      <Section title="PlayerSanctionRow">
        <div className="rounded-xl border border-brand-200 bg-white">
          <p className="px-6 pt-4 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Estados: habilitado y suspendido
          </p>
          <div className="mx-auto max-w-[430px]">
            {playerSanctions.slice(0, 2).map((s) => (
              <PlayerSanctionRow key={s.id} sanction={s} />
            ))}
          </div>
        </div>
        <CodeRef
          component="PlayerSanctionRow"
          path="@/_components/player-sanction-row.tsx"
          props={["sanction: PlayerSanction"]}
        />
      </Section>

      {/* PlayerListRow */}
      <Section title="PlayerListRow">
        <div className="rounded-xl border border-brand-200 bg-white">
          <p className="px-6 pt-4 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Fila de jugador inscrito
          </p>
          <div className="mx-auto max-w-[430px]">
            <PlayerListRow name="Alfonso Franci" position="Back central" />
            <PlayerListRow name="Mohammed Hassan" position="Mediocampista" />
            <PlayerListRow name="Jaydon Korsgaard" position="Extremo" />
          </div>
        </div>
        <CodeRef
          component="PlayerListRow"
          path="@/_components/player-list-row.tsx"
          props={["name: string", "position: string"]}
        />
      </Section>

      {/* MatchTimeline */}
      <Section title="MatchTimeline">
        <div className="rounded-xl border border-brand-200 bg-white">
          <p className="px-6 pt-4 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Timeline de eventos (goles, tarjetas)
          </p>
          <div className="mx-auto max-w-[430px]">
            <MatchTimeline
              events={events}
              homeTeamId={finishedMatch.homeTeam.id}
              status="finalizado"
            />
          </div>
        </div>
        <CodeRef
          component="MatchTimeline"
          path="@/_components/match-timeline.tsx"
          props={[
            "events: MatchEvent[]",
            "homeTeamId: string",
            "status: MatchStatus",
          ]}
        />
      </Section>

      {/* TopScorerRow */}
      <Section title="TopScorerRow">
        <div className="rounded-xl border border-brand-200 bg-white">
          <p className="px-6 pt-4 text-xs font-medium text-text-secondary uppercase tracking-wider">
            Primer lugar (featured) y posiciones regulares
          </p>
          <div className="mx-auto max-w-[430px]">
            {players
              .filter((p) => p.goals > 0)
              .sort((a, b) => b.goals - a.goals)
              .slice(0, 4)
              .map((p, i) => {
                const club = clubs.find((c) => c.id === p.clubId);
                return (
                  <TopScorerRow
                    key={p.id}
                    position={i + 1}
                    name={`${p.firstName} ${p.lastName}`}
                    club={club?.name ?? ""}
                    goals={p.goals}
                    featured={i === 0}
                  />
                );
              })}
          </div>
        </div>
        <CodeRef
          component="TopScorerRow"
          path="@/_components/top-scorer-row.tsx"
          props={[
            "position: number",
            "name: string",
            "club: string",
            "goals: number",
            "featured?: boolean",
          ]}
        />
      </Section>

      {/* Anatomy */}
      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-text-primary">Anatomia</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-brand-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-brand-200 text-[10px] text-text-secondary uppercase tracking-wider">
                <th className="px-4 py-2.5 font-medium">Componente</th>
                <th className="px-4 py-2.5 font-medium">Archivo</th>
                <th className="px-4 py-2.5 font-medium">Usado en</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-200 text-xs">
              {[
                ["TournamentHeader", "tournament-header.tsx", "/torneos/[id]"],
                ["CompactStandings", "compact-standings.tsx", "/torneos/[id]"],
                ["TournamentMatchCard", "tournament-match-card.tsx", "/torneos/[id]"],
                ["PlayerSanctionRow", "player-sanction-row.tsx", "/torneos/[id] (Amonestados)"],
                ["PlayerListRow", "player-list-row.tsx", "/torneos/[id] (Inscritos)"],
                ["MatchTimeline", "match-timeline.tsx", "/torneos/[id]/partidos/[matchId]"],
                ["TopScorerRow", "top-scorer-row.tsx", "/torneos/[id] (Goleadores)"],
              ].map(([comp, file, used]) => (
                <tr key={comp}>
                  <td className="px-4 py-2.5 font-medium text-text-primary">{comp}</td>
                  <td className="px-4 py-2.5 font-mono text-text-secondary">{file}</td>
                  <td className="px-4 py-2.5 text-text-secondary">{used}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-heading text-xl font-bold text-text-primary">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function CodeRef({ component, path, props }: { component: string; path: string; props: string[] }) {
  return (
    <div className="mt-3 rounded-lg bg-brand-900 p-4 text-xs text-brand-200 font-mono overflow-x-auto">
      <p className="text-brand-500">{"// Import"}</p>
      <p>{`import { ${component} } from "${path}";`}</p>
      <p className="mt-2 text-brand-500">{"// Props"}</p>
      {props.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}
