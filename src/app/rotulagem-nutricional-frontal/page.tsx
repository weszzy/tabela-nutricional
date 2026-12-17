import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { guideMetadata } from "@/lib/site-metadata";

const title = "Rotulagem nutricional frontal: como avaliar a lupa";
const description = "Entenda o que a lupa frontal informa, quais dados são necessários e como conferir a avaliação no Tabela Nutri antes de exportar a arte.";
export const metadata = guideMetadata("/rotulagem-nutricional-frontal", title, description);

export default function Page() {
  return (
    <GuideArticle title={title} intro="A lupa nutricional frontal sinaliza alto conteúdo de açúcares adicionados, gordura saturada ou sódio quando as regras de rotulagem frontal se aplicam ao alimento.">
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Quais informações entram na avaliação?</h2>
        <p>Separe os valores de açúcares adicionados, gordura saturada e sódio, com as respectivas unidades e a quantidade da porção. O editor avalia os valores de referência antes do arredondamento da declaração. O teor de açúcares totais, por si só, não indica o teor de açúcares adicionados.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">O que muda conforme o produto?</h2>
        <p>A categoria do alimento, as condições de preparação e comercialização e a área do painel principal da embalagem podem interferir na aplicação da rotulagem frontal. Informe as condições pertinentes no editor. Em embalagens múltiplas, confira se as unidades são idênticas, distintas ou destinadas a consumo conjunto antes de interpretar o resultado.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Como gerar a lupa no editor?</h2>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Preencha os valores nutricionais conhecidos do alimento.</li>
          <li>Confira as condições de aplicação e o resultado da avaliação frontal.</li>
          <li>Se aplicável, escolha a orientação disponível e exporte a lupa em SVG separadamente da tabela.</li>
        </ol>
        <p>Se a composição ou o enquadramento mudar, refaça a avaliação. Para revisar também a declaração de nutrientes, consulte o <Link className="underline underline-offset-2 font-medium" href="/como-fazer-tabela-nutricional" prefetch={false}>guia de elaboração da tabela nutricional</Link>.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">A ausência de lupa significa que o rótulo está regular?</h2>
        <p>Não. A avaliação depende dos dados informados e das condições selecionadas. O resultado não substitui a revisão profissional da arte, da categoria do alimento, das dimensões do painel e das exigências de rotulagem aplicáveis.</p>
      </section>
    </GuideArticle>
  );
}
