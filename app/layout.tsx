import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Discord",
  description: "Imagine a place where you can belong",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
