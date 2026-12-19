import Link from "next/link";
import type { ChampionClub } from "@/_lib/api";
import { ClubCrest } from "./club-crest";
import { display, etiqueta12, metadato, parrafoSecundario, titulo1 } from "@/_components/type-styles";

/** Trofeo (copa con asas). Hereda el color del texto. */
export function TrophyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7 3h10v6a5 5 0 01-10 0V3z" fill="currentColor" />
      <path
        d="M7 5H4.5a.5.5 0 00-.5.5V7a3 3 0 003 3M17 5h2.5a.5.5 0 01.5.5V7a3 3 0 01-3 3M12 14v3M8 21h8M9 17h6l.5 4h-7l.5-4z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FALLBACK_COLOR = "#00CA81";

/**
 * El campeón de un torneo o de una temporada, arriba de su pantalla (especificación 027). Es siempre oscuro, como la
 * landing, en cualquier tema: el color del club campeón entra como degradado y el trofeo y «Campeón» van en dorado.
 * - `nivel="torneo"`: escudo de 64 px (80 px desde 768 px) y el nombre en H1.
 * - `nivel="temporada"`: el campeón global, un nivel arriba: escudo de 80/96 px, el nombre en Display y borde dorado.
 * Entra con una animación breve (ninguna si el sistema pide movimiento reducido). `contexto` dice de qué es el título
 * («Apertura 2026»); con `href`, el bloque lleva a la página del club.
 */
export function ChampionBanner({
  club,
  nivel = "torneo",
  contexto,
  href,
  className = "",
}: {
  club: ChampionClub;
  nivel?: "torneo" | "temporada";
  contexto?: string;
  href?: string;
  className?: string;
}) {
  const temporada = nivel === "temporada";
  const color = club.color || FALLBACK_COLOR;
  const contenido = (
    <>
      {/* El color del club, de la esquina hacia el centro. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(120% 140% at 0% 0%, ${color}80 0%, ${color}26 45%, transparent 75%)` }}
      />
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-8 text-campeon-oro opacity-10">
        <TrophyIcon className={temporada ? "h-48 w-48 md:h-56 md:w-56" : "h-36 w-36 md:h-44 md:w-44"} />
      </span>
      <div className="relative flex items-center gap-4 md:gap-5">
        <span className="shrink-0 rounded-full p-1" style={{ boxShadow: `0 0 0 2px ${temporada ? "var(--color-campeon-oro)" : color}` }}>
          <ClubCrest
            club={club}
            size={temporada ? "h-20 w-20 md:h-24 md:w-24" : "h-16 w-16 md:h-20 md:w-20"}
            textSize={temporada ? "text-xl" : "text-lg"}
          />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`flex items-center gap-1.5 ${etiqueta12} uppercase tracking-wider text-campeon-oro`}>
            <TrophyIcon className="animate-champion-shine h-4 w-4" />
            {temporada ? "Campeón de la temporada" : "Campeón"}
          </p>
          <p className={`mt-1 line-clamp-2 break-words text-campeon-texto ${temporada ? `font-heading font-bold ${display}` : titulo1}`}>
            {club.name}
          </p>
          {contexto && <p className={`mt-1 truncate text-campeon-secundario ${metadato}`}>{contexto}</p>}
        </div>
      </div>
    </>
  );
  const clases = `animate-champion-in relative block overflow-hidden rounded-2xl bg-campeon-fondo px-4 py-5 md:px-6 md:py-6 ${
    temporada ? "border-2 border-campeon-oro" : "border border-campeon-oro/30"
  } ${className}`;
  if (href) {
    return (
      <Link href={href} className={`${clases} transition-opacity hover:opacity-95`} aria-label={`${temporada ? "Campeón de la temporada" : "Campeón"}: ${club.name}`}>
        {contenido}
      </Link>
    );
  }
  return (
    <section className={clases} aria-label={`${temporada ? "Campeón de la temporada" : "Campeón"}: ${club.name}`}>
      {contenido}
    </section>
  );
}

/**
 * Sello «Campeón» para una tarjeta de lista o una cabecera (especificación 027): trofeo de 18 px, escudo de 24 px y el
 * nombre corto del club en 14 px (párrafo secundario), en celular y escritorio. Sin `club`, solo dice «Campeón» (la cabecera del propio club campeón).
 */
export function ChampionSeal({ club, label = "Campeón", className = "" }: { club?: ChampionClub | null; label?: string; className?: string }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full bg-tint-yellow py-1 pr-3 pl-2 ${className}`}>
      <TrophyIcon className="h-[18px] w-[18px] shrink-0 text-oro" />
      {club && <ClubCrest club={club} size="h-6 w-6" textSize="text-[9px]" />}
      <span className={`truncate text-text-primary ${parrafoSecundario}`}>
        <span className="font-semibold">{label}</span>
        {club && <> · {club.shortName || club.name}</>}
      </span>
    </span>
  );
}
