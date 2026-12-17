import { Scale } from "lucide-react";
import { siteStructuredData } from "@/lib/site-metadata";
import { NutritionGuide } from "@/components/NutritionGuide";
import { NutritionEditor } from "@/components/NutritionEditor";

export default function Home() {
  return (
    <div className="nutri-app min-h-screen font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData).replace(/</g, "\\u003c") }} />

      {/* HEADER */}
      <header className="app-header sticky top-0 z-10">
        <div className="app-header-inner max-w-7xl mx-auto px-4 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="brand-mark flex shrink-0 items-center justify-center bg-slate-900 text-white">
              <Scale className="size-5" aria-hidden="true" />
            </div>
            <h1 className="brand-title font-semibold tracking-tight">
              Tabela Nutricional <span className="brand-version font-normal">v1.0</span>
            </h1>
          </div>
          <a
            href="https://www.in.gov.br/en/web/dou/-/resolucao-de-diretoria-colegiada-rdc-n-429-de-8-de-outubro-de-2020-282070599"
            target="_blank"
            rel="noopener noreferrer"
            className="reference-link shrink-0 text-xs font-medium"
            title="Ler a norma completa no Diário Oficial"
          >
            RDC 429/2020<span className="hidden sm:inline"> — referência</span>
          </a>
        </div>
      </header>

      <main className="editor-main max-w-7xl mx-auto px-4 md:px-8">
        <NutritionEditor />
        <NutritionGuide />
      </main>

      <footer className="app-footer py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Desenvolvido para pequenos produtores e indústrias.
          </p>
          <p className="text-xs text-slate-500">
            Desenvolvido por <a href="https://www.instagram.com/weszzy/" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-700 hover:underline">Daniel Dutra</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
