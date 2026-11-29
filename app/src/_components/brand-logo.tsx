import Image from "next/image";

/** Medidas del logo (1399 × 238). El alto lo da la clase: 20 px en el celular y 24 px desde 768 px (especificación 025). */
const ANCHO = 1399;
const ALTO = 238;
const TAMANO = "h-5 w-auto md:h-6";

/**
 * El logo de Amateur (especificación 025). Por ahora solo existe la versión blanca, para fondos oscuros:
 * - `tono="auto"` (por omisión): en los ámbitos con tema oscuro «Cancha» (`.tema-cancha`) muestra el logo blanco; en los de
 *   tema claro sigue el texto «Amateur» hasta que haya un logo oscuro.
 * - `tono="blanco"`: siempre el logo blanco (la landing, que siempre es oscura).
 * Va dentro del enlace de la barra; el texto alternativo es «Amateur».
 */
export function BrandLogo({ tono = "auto" }: { tono?: "auto" | "blanco" }) {
  const logo = (
    <Image
      src="/brand/amateur-blanco.svg"
      alt="Amateur"
      width={ANCHO}
      height={ALTO}
      loading="eager"
      className={`${TAMANO} ${tono === "auto" ? "hidden cancha:block" : "block"}`}
    />
  );
  if (tono === "blanco") return logo;
  return (
    <>
      {logo}
      <span className="font-heading text-base font-bold text-text-primary md:text-lg cancha:hidden">Amateur</span>
    </>
  );
}
