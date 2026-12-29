import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { SiteShell } from "@/components/layout/SiteShell";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TheWeddingSpace | Thoughtful Venues & Wedding Services",
  description:
    "Discover and book premium marriage halls, curated catering, floral decoration, and wedding photography in one calm place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="font-sans antialiased bg-[#faf7f2] text-[#1f2430] min-h-screen flex flex-col overflow-x-hidden">
        <SiteShell footer={<Footer />}>{children}</SiteShell>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
