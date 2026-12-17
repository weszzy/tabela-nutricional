export const SITE_URL = "https://tabela-nutricional-six.vercel.app";
export const SITE_NAME = "Tabela Nutri";
export const SITE_DESCRIPTION = "Gere tabelas nutricionais gratuitas, confira a rotulagem frontal e exporte em SVG, PNG ou PDF para revisão profissional. Sem cadastro.";

export function guideMetadata(path: string, title: string, description: string) {
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website" as const, locale: "pt_BR", title, description, siteName: SITE_NAME, url: `${SITE_URL}${path}`, images: [{ url: "/social.png", width: 1200, height: 630, alt: "Tabela Nutri — gerador gratuito de tabela nutricional" }] },
    twitter: { card: "summary_large_image" as const, title, description, images: ["/social.png"] },
  };
}

export const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "pt-BR" },
    { "@type": "WebApplication", "@id": `${SITE_URL}/#app`, name: SITE_NAME, url: `${SITE_URL}/`, description: SITE_DESCRIPTION, inLanguage: "pt-BR", applicationCategory: "BusinessApplication", operatingSystem: "Web", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "BRL" } },
  ],
};
