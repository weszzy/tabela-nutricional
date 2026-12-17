import Link from "next/link";

export function NutritionGuide() {
  return (
    <section aria-labelledby="guide-title" className="mt-12 border-t border-slate-200 pt-8 text-slate-700">
      <div className="max-w-3xl space-y-6 text-sm leading-relaxed">
        <div className="space-y-2">
          <h2 id="guide-title" className="text-xl font-semibold tracking-tight text-slate-900">Como gerar uma tabela nutricional grátis</h2>
          <p>O Tabela Nutri é um gerador gratuito de tabela nutricional para produtores de alimentos e profissionais de rotulagem. Informe os valores nutricionais conhecidos por porção, confira a prévia e exporte a tabela para revisão profissional, sem cadastro.</p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-slate-900">Como usar o gerador</h3>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Informe a porção em gramas ou mililitros, a medida caseira e as porções por embalagem.</li>
            <li>Preencha os valores de energia e nutrientes e confira os dados calculados por 100 g ou 100 ml e o percentual de valor diário (%VD).</li>
            <li>Escolha o modelo, avalie a rotulagem frontal e exporte em SVG, PNG ou PDF.</li>
          </ol>
          <p><Link className="font-medium underline underline-offset-2" href="/como-fazer-tabela-nutricional" prefetch={false}>Veja o passo a passo para preparar e exportar uma tabela nutricional.</Link></p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-slate-900">O que é a rotulagem nutricional frontal?</h3>
          <p>A lupa frontal identifica níveis elevados de açúcares adicionados, gordura saturada ou sódio, conforme o enquadramento do alimento. O editor auxilia nessa avaliação a partir dos valores fornecidos e das condições selecionadas. Confirme a aplicação com um profissional habilitado.</p>
          <p><Link className="font-medium underline underline-offset-2" href="/rotulagem-nutricional-frontal" prefetch={false}>Entenda como avaliar a necessidade da lupa frontal.</Link></p>
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900">Perguntas frequentes</h3>
          <dl className="space-y-3">
            <div><dt className="font-medium text-slate-900">Preciso pagar ou criar uma conta?</dt><dd>Não. O editor é gratuito e funciona sem cadastro.</dd></div>
            <div><dt className="font-medium text-slate-900">A ferramenta calcula a composição de receitas?</dt><dd>Não. Ela utiliza os valores nutricionais conhecidos que você informa.</dd></div>
            <div><dt className="font-medium text-slate-900">Meus dados ficam salvos?</dt><dd>Não. O processamento ocorre no navegador. Exporte seus arquivos antes de fechar ou recarregar a página.</dd></div>
            <div><dt className="font-medium text-slate-900">A tabela é aprovada pela Anvisa?</dt><dd>Não. A ferramenta auxilia na elaboração e não certifica conformidade. Confira os dados, o enquadramento e o rótulo completo com um profissional habilitado antes do uso comercial.</dd></div>
          </dl>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-slate-900">Referências e limites</h3>
          <p>Os modelos e cálculos adotam a RDC 429/2020 e a IN 75/2020 como referências. Consulte a <a className="underline underline-offset-2" href="https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/">página oficial de rotulagem nutricional da Anvisa</a> para confirmar as regras aplicáveis e suas atualizações. Os arquivos devem ser conferidos na arte final, inclusive quanto à escala e à legibilidade.</p>
        </div>
      </div>
    </section>
  );
}
