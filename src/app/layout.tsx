import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: `2027 Challenge | Sammen gjennom året`,
  description: "Sett personlige mål og følg gjengens fremgang gjennom året.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="no" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
