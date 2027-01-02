import { PanelLegal } from "@/_components/ajustes-paneles";

// El texto lo edita el admin (Admin → Contenido): se lee en cada visita.
export const dynamic = "force-dynamic";
export const metadata = { title: "Políticas de privacidad · Amateur" };

export default function PrivacidadAjustesPage() {
  return <PanelLegal kind="POLITICAS" volverHref="/jugador/ajustes" />;
}
