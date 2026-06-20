import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roofing Growth Pages",
  description: "Professional websites and lead capture for roofing contractors.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
