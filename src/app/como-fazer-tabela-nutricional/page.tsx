import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { guideMetadata } from "@/lib/site-metadata";

const title = "Como fazer uma tabela nutricional";
const description = "Saiba quais dados reunir, como preencher os valores por porção, escolher o modelo e exportar uma tabela nutricional para revisão profissional.";
export const metadata = guideMetadata("/como-fazer-tabela-nutricional", title, description);

export default function Page() {
  return (
    <GuideArticle title={title} intro="Para elaborar uma tabela nutricional, reúna a composição conhecida do alimento, defina a porção aplicável e confira a declaração antes de gerar a arte do rótulo.">
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">1. Reúna os dados antes de começar</h2>
        <p>Tenha em mãos a quantidade da porção em g ou ml, a medida caseira, o número bruto de porções por embalagem e os valores de energia, carboidratos, açúcares, proteínas, gorduras, fibras e sódio por porção. Confirme a origem e as unidades dos dados. O gerador não estima a composição a partir de ingredientes ou receitas.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">2. Confira a base de cálculo</h2>
        <p>Por exemplo, se uma porção fictícia de 30 g tiver 6 g de proteínas, a conversão matemática corresponde a 20 g por 100 g (6 × 100 ÷ 30). A declaração final depende das regras de arredondamento e do enquadramento do produto. O editor calcula os valores por 100 g ou 100 ml e o percentual de valor diário quando aplicável.</p>
        <p>Em embalagens individuais, múltiplas ou com itens consumidos em conjunto, selecione o enquadramento correto antes de conferir os valores. Não some massas e volumes sem dados compatíveis.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">3. Escolha a apresentação</h2>
        <p>O editor oferece modelos vertical, horizontal, versões quebradas, agregado e linear, conforme as condições selecionadas. Confira também a <Link className="underline underline-offset-2 font-medium" href="/rotulagem-nutricional-frontal" prefetch={false}>necessidade de rotulagem nutricional frontal</Link>, pois a tabela e a lupa têm finalidades diferentes.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">4. Exporte e revise a arte</h2>
        <p>SVG preserva a geometria vetorial. PNG e PDF rasterizado permitem escolher 150, 300 ou 600 DPI. O ajuste de página em milímetros acrescenta margens sem alterar a escala da tabela. Confira dimensões, legibilidade, composição e adequação ao produto com um profissional habilitado antes do uso comercial.</p>
        <p>O gerador funciona sem cadastro e sem cobrança. Como os dados do editor não ficam salvos, exporte o resultado antes de sair.</p>
      </section>
    </GuideArticle>
  );
}
