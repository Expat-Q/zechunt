import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZecHunt — Interactive Zcash Privacy Detective Game",
  description:
    "Investigate 5 interactive Zcash privacy cases using real address decoding, shielded memo redaction, ZIP-321 invoice forensics, and multi-era scanning diagnostics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-desk-950 text-parchment-100">
        {children}
      </body>
    </html>
  );
}
