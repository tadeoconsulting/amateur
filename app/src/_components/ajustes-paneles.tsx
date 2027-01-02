import Link from "next/link";
import { getContent } from "@/_lib/content-server";
import { LegalContenido } from "@/_components/legal-document";
import { HelpCenter } from "@/app/ayuda/_components/help-center";
import { titulo1 } from "@/_components/type-styles";

// Los textos de Ayuda, Términos y Privacidad dentro del panel de Ajustes en escritorio (especificación 031). Salen del mismo
// contenido que las páginas públicas (Admin → Contenido) y se leen en cada visita. En el celular no se enlazan (la lista
// abre las páginas públicas), pero si se abren llevan un «Volver» a la lista.

function Volver({ href }: { href: string }) {
  return (
    <div className="px-4 py-3 md:hidden">
      <Link href={href} className="font-body text-base font-bold text-text-primary">← Volver</Link>
    </div>
  );
}

export async function PanelAyuda({ volverHref }: { volverHref: string }) {
  const { sections } = await getContent("AYUDA");
  return (
    <>
      <Volver href={volverHref} />
      <section className="px-4 pt-4">
        <h1 className={`${titulo1} text-text-primary`}>Centro de ayuda</h1>
        <HelpCenter sections={sections} />
      </section>
    </>
  );
}

export async function PanelLegal({ kind, volverHref }: { kind: "TERMINOS" | "POLITICAS"; volverHref: string }) {
  const { sections } = await getContent(kind);
  return (
    <>
      <Volver href={volverHref} />
      <LegalContenido title={kind === "TERMINOS" ? "Términos y condiciones" : "Políticas de privacidad"} sections={sections} />
    </>
  );
}
