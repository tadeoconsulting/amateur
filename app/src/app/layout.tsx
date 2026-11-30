import type { Metadata } from "next";
import { Inter, Barlow_Condensed, DM_Sans } from "next/font/google";
import { Providers } from "./providers";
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

export const metadata: Metadata = {
  title: "Amateur",
  description: "Plataforma de gestión de torneos de fútbol amateur",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${barlow.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
