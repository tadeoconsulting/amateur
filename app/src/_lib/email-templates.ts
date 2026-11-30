// Los correos de Amateur. Funciones puras (sin servidor): devuelven asunto, texto y HTML.
// Todo lo que escribe una persona (nombre del club, de quien invita) se escapa en el HTML.

type Contenido = { subject: string; text: string; html: string };

/** Cómo se nombra cada rol de staff dentro de una frase ("te invitó como director técnico"). */
export const STAFF_ROLE_LABELS: Record<string, string> = {
  delegado: "delegado",
  asistente: "asistente técnico",
  director_tecnico: "director técnico",
};

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Colores y tipografías de la plataforma (globals.css): superficie #FAFAFA, tinta y bordes #1B1B1B,
// texto secundario #6D6D6D y el verde de verificación #00CA81. Barlow Condensed para títulos y botón (la letra de títulos oficial, especificación 026), Lato para el
// texto. Las fuentes se piden a Google Fonts (las respetan Apple Mail y otros; Gmail las ignora y usa
// la de respaldo), así que siempre hay una tipografía de sistema detrás.
const HEADING = "'Barlow Condensed','Arial Narrow','Helvetica Neue',Helvetica,Arial,sans-serif";
const BODY = "Lato,'Helvetica Neue',Helvetica,Arial,sans-serif";

/** Marco común: la banda oscura con la marca, la tarjeta con borde y esquinas de 4px, y el botón del diseño. */
function layout({ title, paragraphs, buttonLabel, url, footer }: { title: string; paragraphs: string[]; buttonLabel: string; url: string; footer: string }) {
  const body = paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-family:${BODY};font-size:16px;line-height:24px;color:#1b1b1b">${p}</p>`)
    .join("");
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Lato:wght@400;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:24px 12px;background:#fafafa">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="width:100%;max-width:480px;background:#ffffff;border:1px solid #1b1b1b;border-radius:4px;border-collapse:separate;overflow:hidden">
<tr><td style="background:#1b1b1b;padding:16px 24px"><span style="font-family:${HEADING};font-size:20px;font-weight:700;letter-spacing:.2px;color:#fafafa">Amateur</span><span style="display:inline-block;width:8px;height:8px;margin-left:6px;border-radius:50%;background:#00ca81"></span></td></tr>
<tr><td style="padding:32px 24px 0"><h1 style="margin:0 0 16px;font-family:${HEADING};font-size:22px;line-height:28px;font-weight:700;color:#1b1b1b">${title}</h1>${body}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0"><tr><td style="background:#1b1b1b;border-radius:4px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 24px;font-family:${HEADING};font-size:14px;line-height:18px;font-weight:700;color:#fafafa;text-decoration:none">${buttonLabel}</a></td></tr></table>
<p style="margin:0 0 8px;font-family:${BODY};font-size:12px;line-height:18px;color:#6d6d6d">Si el botón no funciona, copia este link en tu navegador:<br><a href="${escapeHtml(url)}" style="color:#6d6d6d;word-break:break-all">${escapeHtml(url)}</a></p>
<p style="margin:0 0 32px;font-family:${BODY};font-size:12px;line-height:18px;color:#6d6d6d">${footer}</p></td></tr>
</table></td></tr></table></body></html>`;
}

/** Un club invita a un jugador a unirse (se acepta en /jugador/invitacion). */
export function invitacionJugador(input: { clubName: string; inviterName: string; url: string; days: number }): Contenido {
  const { clubName, inviterName, url, days } = input;
  const subject = `${clubName} te invitó a su equipo en Amateur`;
  const text = `${inviterName} te invitó a unirte a ${clubName} en Amateur.\n\nAcepta la invitación aquí (vale ${days} días):\n${url}\n\nSi no esperabas este correo, puedes ignorarlo.`;
  const html = layout({
    title: `${escapeHtml(clubName)} te invitó a su equipo`,
    paragraphs: [`<strong>${escapeHtml(inviterName)}</strong> te invitó a unirte a <strong>${escapeHtml(clubName)}</strong> en Amateur: tu perfil de jugador, tus goles y tus partidos en un solo lugar.`, `La invitación vale ${days} días.`],
    buttonLabel: "Ver la invitación",
    url,
    footer: "Si no esperabas este correo, puedes ignorarlo.",
  });
  return { subject, text, html };
}

/** Un admin invita a una persona a reclamar su perfil de jugador provisional (se acepta en /jugador/invitacion/perfil). */
export function invitacionPerfil(input: { playerName: string; clubName: string; inviterName: string; url: string; days: number }): Contenido {
  const { playerName, clubName, inviterName, url, days } = input;
  const subject = `Reclama tu perfil de jugador en ${clubName} · Amateur`;
  const text = `${inviterName} cargó tu perfil de jugador (${playerName}) en ${clubName} en Amateur.\n\nReclámalo con tu cuenta para ver tus goles y tus partidos (tendrás que confirmar tu DNI; el enlace vale ${days} días):\n${url}\n\nSi no esperabas este correo, puedes ignorarlo.`;
  const html = layout({
    title: `Reclama tu perfil en ${escapeHtml(clubName)}`,
    paragraphs: [
      `<strong>${escapeHtml(inviterName)}</strong> cargó tu perfil de jugador <strong>(${escapeHtml(playerName)})</strong> en <strong>${escapeHtml(clubName)}</strong> en Amateur.`,
      `Reclámalo con tu cuenta para ver tus goles y tus partidos. Te pediremos confirmar tu DNI. El enlace vale ${days} días.`,
    ],
    buttonLabel: "Reclamar mi perfil",
    url,
    footer: "Si no esperabas este correo, puedes ignorarlo.",
  });
  return { subject, text, html };
}

/** Un admin invita a alguien a ser el delegado de un equipo temporal (se acepta en /delegado/invitacion/{token}). */
export function invitacionDelegado(input: { clubName: string; inviterName: string; url: string; days: number }): Contenido {
  const { clubName, inviterName, url, days } = input;
  const subject = `Te invitamos a ser delegado de ${clubName} · Amateur`;
  const text = `${inviterName} te invitó a ser el delegado de ${clubName} en Amateur.\n\nCrea tu cuenta o inicia sesión para aceptar: desde ahí manejarás el equipo, sus jugadores y sus torneos (el enlace vale ${days} días y se usa una sola vez):\n${url}\n\nSi no esperabas este correo, puedes ignorarlo.`;
  const html = layout({
    title: `Sé el delegado de ${escapeHtml(clubName)}`,
    paragraphs: [
      `<strong>${escapeHtml(inviterName)}</strong> te invitó a ser el delegado de <strong>${escapeHtml(clubName)}</strong> en Amateur.`,
      `Crea tu cuenta o inicia sesión para aceptar: desde ahí manejarás el equipo, sus jugadores y sus torneos. El enlace vale ${days} días y se usa una sola vez.`,
    ],
    buttonLabel: "Aceptar y ser delegado",
    url,
    footer: "Si no esperabas este correo, puedes ignorarlo.",
  });
  return { subject, text, html };
}

/** El delegado de un equipo (o un admin) invita a alguien a ser co-delegado (se acepta en /delegado/co-delegado/{token}). */
export function invitacionCoDelegado(input: { clubName: string; inviterName: string; url: string; days: number }): Contenido {
  const { clubName, inviterName, url, days } = input;
  const subject = `Te invitamos a ser co-delegado de ${clubName} · Amateur`;
  const text = `${inviterName} te invitó a ser co-delegado de ${clubName} en Amateur.\n\nCrea tu cuenta o inicia sesión para aceptar: manejarás el equipo junto con su delegado (plantilla, jugadores y torneos). El enlace vale ${days} días y se usa una sola vez:\n${url}\n\nSi no esperabas este correo, puedes ignorarlo.`;
  const html = layout({
    title: `Sé co-delegado de ${escapeHtml(clubName)}`,
    paragraphs: [
      `<strong>${escapeHtml(inviterName)}</strong> te invitó a ser co-delegado de <strong>${escapeHtml(clubName)}</strong> en Amateur.`,
      `Crea tu cuenta o inicia sesión para aceptar: manejarás el equipo junto con su delegado, con su plantilla, sus jugadores y sus torneos. El enlace vale ${days} días y se usa una sola vez.`,
    ],
    buttonLabel: "Aceptar y ser co-delegado",
    url,
    footer: "Si no esperabas este correo, puedes ignorarlo.",
  });
  return { subject, text, html };
}

/** Un club invita a alguien a su cuerpo técnico (se acepta en /staff/invitacion). */
export function invitacionStaff(input: { clubName: string; inviterName: string; roleLabel: string; url: string; days: number }): Contenido {
  const { clubName, inviterName, roleLabel, url, days } = input;
  const subject = `${clubName} te invitó como ${roleLabel} en Amateur`;
  const text = `${inviterName} te invitó como ${roleLabel} de ${clubName} en Amateur.\n\nCrea tu cuenta o inicia sesión para aceptar (vale ${days} días):\n${url}\n\nSi no esperabas este correo, puedes ignorarlo.`;
  const html = layout({
    title: `${escapeHtml(clubName)} te invitó como ${escapeHtml(roleLabel)}`,
    paragraphs: [`<strong>${escapeHtml(inviterName)}</strong> te invitó como <strong>${escapeHtml(roleLabel)}</strong> de <strong>${escapeHtml(clubName)}</strong> en Amateur.`, `Crea tu cuenta o inicia sesión para aceptar. La invitación vale ${days} días.`],
    buttonLabel: "Aceptar la invitación",
    url,
    footer: "Si no esperabas este correo, puedes ignorarlo.",
  });
  return { subject, text, html };
}

/** "Olvidé mi contraseña": el enlace para elegir una nueva (se abre en /restablecer). */
export function restablecerContrasena(input: { url: string; minutes: number }): Contenido {
  const { url, minutes } = input;
  const subject = "Restablece tu contraseña de Amateur";
  const text = `Pediste restablecer tu contraseña de Amateur.\n\nElige una nueva aquí (el enlace vale ${minutes} minutos y se usa una sola vez):\n${url}\n\nSi no fuiste tú, ignora este correo: tu contraseña actual sigue funcionando.`;
  const html = layout({
    title: "Restablece tu contraseña",
    paragraphs: ["Pediste restablecer tu contraseña de Amateur.", `El enlace vale ${minutes} minutos y se usa una sola vez.`],
    buttonLabel: "Elegir una contraseña nueva",
    url,
    footer: "Si no fuiste tú, ignora este correo: tu contraseña actual sigue funcionando.",
  });
  return { subject, text, html };
}

// ─── Bienvenida (al registrarse) ────────────────────────────────────────────

/** Lo primero que se le cuenta a cada perfil, en el orden en que aparecen en el correo. */
const WELCOME_ROLES: { role: string; sentence: string; button: string; path: string }[] = [
  {
    role: "ORGANIZADOR",
    sentence: "<strong>Como organizador</strong>, crea tu primer torneo en pocos pasos: define las bases, invita a los equipos y arma el fixture.",
    button: "Crear mi primer torneo",
    path: "/torneos",
  },
  {
    role: "CLUB_OWNER",
    sentence: "<strong>Como delegado</strong>, arma tu equipo: suma a tus jugadores y a tu cuerpo técnico, y pide unirte a los torneos.",
    button: "Ir a mi equipo",
    path: "/club",
  },
  {
    role: "JUGADOR",
    sentence: "<strong>Como jugador</strong>, sigue tus partidos, tus goles y tus torneos en un solo lugar.",
    button: "Ver mis torneos",
    path: "/jugador/torneos",
  },
];

/**
 * El correo de bienvenida a quien acaba de crear su cuenta (delegado, jugador y organizador; una cuenta puede tener
 * varios perfiles). Cuenta en una frase por perfil qué es lo primero que puede hacer y deja un solo botón: la pantalla
 * de su perfil si tiene uno solo, o la elección de perfil si tiene más. `origin` es la dirección base de la plataforma.
 */
export function bienvenida(input: { firstName: string; roles: string[]; origin: string }): Contenido {
  const { firstName, roles, origin } = input;
  const own = WELCOME_ROLES.filter((r) => roles.includes(r.role));
  const only = own.length === 1 ? own[0] : null;
  const name = firstName.trim();
  const url = `${origin}${only ? only.path : "/seleccion-perfil"}`;
  const button = only ? only.button : "Entrar a Amateur";
  const subject = "Te damos la bienvenida a Amateur";
  const intro = "Tu cuenta está lista. Amateur es el lugar donde se organizan los torneos de fútbol amateur y se siguen en vivo: fixture, tabla de posiciones y goleadores.";
  const more = own.length > 0 && own.length < WELCOME_ROLES.length ? "Cuando quieras, puedes activar otro perfil desde Ajustes." : null;
  const footer = "Recibes este correo porque se creó una cuenta en Amateur con esta dirección. Si no fuiste tú, puedes ignorarlo.";

  const plain = (html: string) => html.replace(/<\/?strong>/g, "");
  const text = [
    name ? `Te damos la bienvenida, ${name}.` : "Te damos la bienvenida.",
    intro,
    ...own.map((r) => plain(r.sentence)),
    ...(more ? [more] : []),
    `${button}: ${url}`,
    footer,
  ].join("\n\n");

  const html = layout({
    title: name ? `Te damos la bienvenida, ${escapeHtml(name)}` : "Te damos la bienvenida",
    paragraphs: [intro, ...own.map((r) => r.sentence), ...(more ? [more] : [])],
    buttonLabel: button,
    url,
    footer,
  });
  return { subject, text, html };
}
