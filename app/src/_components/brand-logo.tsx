import Image from "next/image";

/** Medidas del logo (1399 × 238). El alto lo da la clase: 20 px en el celular y 24 px desde 768 px (especificación 025). */
const ANCHO = 1399;
const ALTO = 238;
const TAMANO = "h-5 w-auto md:h-6";
/** Versión grande, para las pantallas de ingreso (el del administrador): 40 px de alto. */
const TAMANO_GRANDE = "h-10 w-auto";

/**
 * El logo de Amateur (especificación 025). Por ahora solo existe la versión blanca, para fondos oscuros:
 * - `tono="auto"` (por omisión): en los ámbitos con tema oscuro «Cancha» (`.tema-cancha`) muestra el logo blanco; en los de
 *   tema claro sigue el texto «Amateur» hasta que haya un logo oscuro.
 * - `tono="blanco"`: siempre el logo blanco (la landing, que siempre es oscura).
 * - `grande`: 40 px de alto en celular y escritorio (la pantalla de ingreso del administrador).
 * Va dentro del enlace de la barra; el texto alternativo es «Amateur».
 */
export function BrandLogo({ tono = "auto", grande = false }: { tono?: "auto" | "blanco"; grande?: boolean }) {
  const logo = (
    <Image
      src="/brand/amateur-blanco.svg"
      alt="Amateur"
      width={ANCHO}
      height={ALTO}
      loading="eager"
      className={`${grande ? TAMANO_GRANDE : TAMANO} ${tono === "auto" ? "hidden cancha:block" : "block"}`}
    />
  );
  if (tono === "blanco") return logo;
  return (
    <>
      {logo}
      <span className="font-heading text-lg font-bold text-text-primary cancha:hidden">Amateur</span>
    </>
  );
}

/**
 * El isotipo (las tres piezas del logo, sin el nombre). Toma el color del texto (`currentColor`), así sirve de ícono:
 * es el de «Inicio» en el menú del delegado. Es decorativo; el nombre lo pone quien lo usa.
 */
export function BrandIsotype({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="8 -61 360 360" fill="currentColor" aria-hidden="true">
      <path d="M145.583 6.1547C147.775 2.64264 151.623 0.508579 155.763 0.508576L232.565 0.508561C241.944 0.508555 247.698 10.7858 242.795 18.7816L190.517 104.035C188.26 107.716 184.199 109.9 179.884 109.755L103.744 107.197C94.5078 106.887 89.0742 96.6899 93.9677 88.8498L145.583 6.1547Z" />
      <path d="M363.853 190.243C368.636 198.255 362.847 208.421 353.516 208.395L271.37 208.167C267.22 208.156 263.371 206.001 261.192 202.47L207.534 115.54C205.2 111.758 205.147 106.997 207.396 103.164L248.915 32.4012C253.531 24.533 264.892 24.4897 269.568 32.3224L363.853 190.243Z" />
      <path d="M72.3642 123.394C74.6394 119.79 78.6548 117.664 82.9138 117.807L159.237 120.372C168.456 120.682 173.893 130.844 169.035 138.685L111.019 232.32C108.831 235.852 104.973 238 100.818 238L21.7689 238C12.3188 238 6.57692 227.584 11.6222 219.593L72.3642 123.394Z" />
    </svg>
  );
}
