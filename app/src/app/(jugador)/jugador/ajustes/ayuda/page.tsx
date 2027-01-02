import { PanelAyuda } from "@/_components/ajustes-paneles";

// El texto lo edita el admin (Admin → Contenido): se lee en cada visita.
export const dynamic = "force-dynamic";
export const metadata = { title: "Centro de ayuda · Amateur" };

export default function AyudaAjustesPage() {
  return <PanelAyuda volverHref="/jugador/ajustes" />;
}
