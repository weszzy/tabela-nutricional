import type { ReactNode } from "react";
import Link from "next/link";
import { Scale } from "lucide-react";

export function GuideArticle({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="nutri-app min-h-screen font-sans text-slate-900">
      <header className="app-header">
        <div className="app-header-inner max-w-7xl mx-auto px-4 flex items-center justify-between gap-4">
          <Link href="/" prefetch={false} className="flex min-w-0 items-center gap-3 font-semibold">
            <span className="brand-mark flex shrink-0 items-center justify-center bg-slate-900 text-white"><Scale className="size-5" aria-hidden="true" /></span>
            Tabela Nutri
          </Link>
          <Link href="/" prefetch={false} className="reference-link text-xs font-medium">Abrir gerador</Link>
        </div>
      </header>
      <main className="editor-main mx-auto max-w-3xl px-4 md:px-8">
        <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8 text-sm leading-relaxed text-slate-700 space-y-6">
          <div className="space-y-3">
            <p className="section-eyebrow">Guia de rotulagem</p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="text-base">{intro}</p>
          </div>
          {children}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <p>Consulte a <a className="underline underline-offset-2" href="https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/">orientação oficial da Anvisa sobre rotulagem nutricional</a> para conferir regras e atualizações aplicáveis ao seu produto. A ferramenta não certifica conformidade.</p>
            <Link href="/" prefetch={false} className="inline-flex rounded-md bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800">Abrir o gerador gratuito</Link>
          </div>
        </article>
      </main>
      <footer className="app-footer py-6"><p className="mx-auto max-w-3xl px-4 md:px-8 text-xs text-slate-500">Tabela Nutri — material de apoio para elaboração e revisão profissional de rótulos.</p></footer>
    </div>
  );
}
