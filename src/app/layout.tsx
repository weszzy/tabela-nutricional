import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site-metadata";
import { Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: "Gerador de Tabela Nutricional Grátis | Tabela Nutri",
  description: SITE_DESCRIPTION,
  keywords: [
    "tabela nutricional",
    "ANVISA",
    "RDC 429/2020",
    "IN 75/2020",
    "rotulagem nutricional",
    "gerador de rótulo",
    "informação nutricional",
    "valor diário",
    "exportar tabela nutricional",
  ],
  authors: [{ name: "Daniel Dutra" }],
  creator: "Daniel Dutra",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "Gerador de Tabela Nutricional Grátis",
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    url: SITE_URL,
    images: [{ url: "/social.png", width: 1200, height: 630, alt: "Tabela Nutri — gerador gratuito de tabela nutricional" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gerador de Tabela Nutricional Grátis",
    description: SITE_DESCRIPTION,
    images: ["/social.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
