import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EDOS | XConecta",
  description: "Tu director estratégico para construir negocios digitales."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
