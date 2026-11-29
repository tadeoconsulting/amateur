"use client";

import { useParams } from "next/navigation";
import { useState, useCallback } from "react";
import Link from "next/link";
import { BackHeader } from "@/_components/back-header";
import { PlayerRosterRow } from "@/_components/player-roster-row";
import { ReleaseDialog } from "@/_components/release-dialog";
import { AssignDialog } from "@/_components/assign-dialog";
import { Toast } from "@/_components/toast";
import { getPlayers } from "@/_lib/api";
import { useApi } from "@/_lib/use-api";
import type { PlayerCategory, PlayerStatus, RosterPlayer } from "@/_lib/types";

export default function CategoryDetailPage() {
  const params = useParams<{ categoryId: string }>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [releasePlayer, setReleasePlayer] = useState<RosterPlayer | null>(null);
  const [assignPlayer, setAssignPlayer] = useState<RosterPlayer | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const { data: allPlayers, loading } = useApi(() => getPlayers());

  const isSinCategoria = params.categoryId === "cat-sin";

  const rawCategoryPlayers = (allPlayers ?? []).filter((p) =>
    isSinCategoria ? !p.category : p.category?.id === params.categoryId
  );

  const categoryName = rawCategoryPlayers[0]?.category?.name ?? null;

  const categoryPlayers: RosterPlayer[] = rawCategoryPlayers.map((p) => ({
    id: p.id,
    firstName: p.user.firstName,
    lastName: p.user.lastName,
    position: p.position ?? "",
    age: 0,
    categoryId: p.category?.id ?? params.categoryId,
    clubId: p.club?.id ?? "",
    status: p.status as PlayerStatus,
    verified: true,
    avatarUrl: p.user.avatarUrl,
  }));

  const togglePlayer = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const hasSelection = selectedIds.size > 0;

  const handleRelease = () => {
    if (selectedIds.size === 1) {
      const player = categoryPlayers.find((p) => p.id === [...selectedIds][0]);
      if (player) setReleasePlayer(player);
    }
  };

  const handleAssign = () => {
    if (selectedIds.size === 1) {
      const player = categoryPlayers.find((p) => p.id === [...selectedIds][0]);
      if (player) setAssignPlayer(player);
    }
  };

  const confirmRelease = () => {
    setReleasePlayer(null);
    setSelectedIds(new Set());
    setToast("Se libero al jugador con exito.");
  };

  const confirmAssign = () => {
    setAssignPlayer(null);
    setSelectedIds(new Set());
    setToast("Se asigno al jugador a la nueva categoria.");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full pb-24">
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}

      <BackHeader />

      {/* Title + Agregar */}
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-text-primary">
            <path
              d="M6 4h12v5a6 6 0 01-12 0V4zM9 14v2M15 14v2M7 16h10a1 1 0 011 1v1H6v-1a1 1 0 011-1z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h1 className="font-heading text-2xl md:text-[32px] font-bold leading-tight text-text-primary">
            {isSinCategoria ? "Sin categoria" : (categoryName ?? "Categoria")}
          </h1>
        </div>
        <Link
          href="/jugadores/invitar"
          className="rounded-lg bg-surface-secondary px-4 py-2 text-sm font-semibold text-text-invert"
        >
          Agregar
        </Link>
      </div>

      {/* Info banner for sin categoria */}
      {isSinCategoria && (
        <div className="mx-4 mt-4 rounded-lg bg-surface-alt p-3">
          <p className="text-sm text-text-secondary">
            Los jugadores pueden ser movidos a otras categorias o liberados, solo debes seleccionarlos.
          </p>
        </div>
      )}

      {/* Player List */}
      <div className={isSinCategoria ? "mt-2" : "mt-4"}>
        {categoryPlayers.map((player) => (
          <PlayerRosterRow
            key={player.id}
            player={player}
            selected={selectedIds.has(player.id)}
            onToggle={() => togglePlayer(player.id)}
          />
        ))}
        {categoryPlayers.length === 0 && (
          <p className="py-12 text-center text-sm text-text-secondary">
            No hay jugadores en esta categoria
          </p>
        )}
      </div>

      {/* Bottom action bar */}
      {(hasSelection || isSinCategoria) && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface-alt px-4 py-4">
          <div className="mx-auto flex max-w-[430px] gap-3">
            <button
              onClick={handleRelease}
              disabled={!hasSelection}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-surface-secondary py-3.5 font-heading text-sm md:text-base font-bold text-text-invert disabled:opacity-40"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 8h12M8 2l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Liberar
            </button>
            <button
              onClick={handleAssign}
              disabled={!hasSelection}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border-primary bg-surface-alt py-3.5 font-heading text-sm md:text-base font-bold text-text-primary disabled:opacity-40"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Asignar
            </button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      {releasePlayer && (
        <ReleaseDialog
          player={releasePlayer}
          onConfirm={confirmRelease}
          onCancel={() => setReleasePlayer(null)}
        />
      )}
      {assignPlayer && (
        <AssignDialog
          player={assignPlayer}
          categories={[] as PlayerCategory[]}
          onConfirm={confirmAssign}
          onCancel={() => setAssignPlayer(null)}
        />
      )}
    </div>
  );
}
