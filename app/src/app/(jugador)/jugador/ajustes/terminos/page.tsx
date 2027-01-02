import { PanelLegal } from "@/_components/ajustes-paneles";

// El texto lo edita el admin (Admin → Contenido): se lee en cada visita.
export const dynamic = "force-dynamic";
export const metadata = { title: "Términos y condiciones · Amateur" };

export default function TerminosAjustesPage() {
  return <PanelLegal kind="TERMINOS" volverHref="/jugador/ajustes" />;
}
