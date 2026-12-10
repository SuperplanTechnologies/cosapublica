import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cosa Pública OS — Plataforma Multi-Político de Distribución e IA",
  description:
    "Sistema operativo multi-tenant para gestionar ideas de campaña, activos visuales, briefs para Claude y redes de amplificadores.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
