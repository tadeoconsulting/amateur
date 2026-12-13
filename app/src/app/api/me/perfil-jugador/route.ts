import { requireUser } from "@/_lib/auth";
import { playerProfileSummary } from "@/_lib/player-profile-server";

// Lo que el perfil del jugador muestra de sus partidos: su forma, el próximo partido y su actividad reciente.
// No recibe ningún id: siempre es la ficha de quien tiene la sesión, así nadie puede pedir lo de otro jugador.
export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const summary = await playerProfileSummary(auth.user.id);
  // Privado: que ningún caché compartido lo guarde.
  return Response.json(summary, { headers: { "Cache-Control": "private, no-store" } });
}
