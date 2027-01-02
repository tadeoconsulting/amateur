"use client";

/**
 * La flecha «Volver» de las pantallas de detalle. `soloCelular` la oculta desde 768 px: en las pantallas de Ajustes el
 * escritorio ya tiene el menú lateral y no necesita volver.
 */
export function BackHeader({ onBack, label, soloCelular = false }: { onBack?: () => void; label?: string; soloCelular?: boolean }) {
  return (
    <header className={`px-4 py-3 ${soloCelular ? "md:hidden" : ""}`.trim()}>
      <button
        onClick={onBack ?? (() => window.history.back())}
        className="flex items-center gap-1 font-body text-base font-bold max-md:text-sm text-text-primary"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="rotate-180">
          <path d="M7.5 4L13.5 10L7.5 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label ?? "Volver"}
      </button>
    </header>
  );
}
