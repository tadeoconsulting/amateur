import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Barlow_Condensed, DM_Sans } from "next/font/google";
import { Providers } from "./providers";
import { Contentsquare } from "./contentsquare";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// La letra de títulos oficial (especificación 026, 2026-11-29): Barlow Condensed en todos los ámbitos, la misma de la landing
// y del tema «Cancha». Reemplaza a Lexend.
const barlow = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

// La fuente de cuerpo de toda la plataforma (especificación 022): DM Sans en todos los ámbitos, claros y oscuros.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

// Seguimiento web con Google Tag Manager (contenedor de Amateur). Se carga después de que la página es interactiva para no
// frenar la primera pintura. Primero se inicializa `dataLayer` y se registra el arranque del contenedor (`gtm.start`).
const GTM_ID = "GTM-MDW7H6S6";

export const metadata: Metadata = {
  title: "Amateur",
  description: "Plataforma de gestión de torneos de fútbol amateur",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${barlow.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
        </Script>
        <Script id="gtm-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
        </noscript>
        <Contentsquare />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
