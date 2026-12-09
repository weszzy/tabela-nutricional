# Tabela Nutri — Gerador de tabela nutricional online e gratuito

O Tabela Nutri transforma os valores nutricionais do alimento em uma tabela para o rótulo. Você informa a composição por porção, confere a prévia e exporta em SVG, PNG ou PDF. O editor também auxilia na avaliação da **lupa nutricional frontal**.

Voltado a produtores de alimentos e profissionais de rotulagem, o produto adota a RDC 429/2020 e a IN 75/2020 da Anvisa como referências para os cálculos e modelos implementados.

## Como funciona

1. Informe a porção em gramas ou mililitros, a medida caseira e as porções por embalagem.
2. Preencha os valores nutricionais conhecidos e confira a tabela na prévia.
3. Avalie a lupa, escolha o modelo e exporte os arquivos para compor a arte do rótulo.

O processamento ocorre no navegador e dispensa cadastro. **Os dados não são salvos:** exporte antes de recarregar ou fechar a página. A ferramenta recebe valores conhecidos; não calcula a composição a partir de receitas.

## Tabela nutricional

O editor calcula os valores por **100 g ou 100 ml**, o **percentual de valores diários (%VD)** e os arredondamentos de declaração. O perfil disponível é o de alimentos em geral, com valor energético e os nutrientes previstos nesse perfil. A validação sinaliza inconsistências entre os dados, como açúcares totais superiores aos carboidratos.

<img src="docs/images/tabela-nutricional-exemplo.png" alt="Tabela nutricional vertical: porção de 50 g, valores por 100 g, por porção e percentual de valores diários" width="380">

*Exemplo gerado no editor com dados fictícios, apenas para ilustrar a apresentação.*

São seis modelos: **vertical, horizontal, vertical quebrado, horizontal quebrado, agregado e linear**. O agregado reúne alimentos distintos de consumo independente; o linear depende da confirmação das condições de uso apresentadas no editor.

## Lupa nutricional frontal

A avaliação considera **açúcares adicionados, gordura saturada e sódio**, usando a composição antes do arredondamento da tabela. Categoria do alimento, preparo, comercialização e área do painel principal também entram na análise.

<img src="docs/images/lupa-frontal-exemplo.png" alt="Exemplo de lupa frontal com os avisos alto em açúcar adicionado, gordura saturada e sódio" width="440">

*Exemplo da combinação com três nutrientes. A lupa aplicável depende dos dados e do enquadramento do produto.*

A ferramenta oferece sete combinações de nutrientes, em duas orientações, com exportação em **SVG vetorial**. Atende a produtos individuais e embalagens múltiplas com unidades idênticas ou alimentos distintos de consumo independente ou conjunto. Dispensas exigem a confirmação das condições indicadas pelo editor.

No consumo conjunto, o cálculo considera uma unidade de cada alimento, com números de porções compatíveis. Misturas de dados em g e ml exigem a quantidade total medida; outras proporções precisam de revisão técnica específica.

## Exportação

| Formato | Características |
| --- | --- |
| **SVG** | Texto e formas vetoriais para integrar à arte da embalagem. A exibição depende das fontes disponíveis no programa utilizado. |
| **PNG** | Imagem em 150, 300 ou 600 DPI, com dimensões calculadas a partir do tamanho físico. |
| **PDF** | Página em milímetros com a tabela rasterizada na resolução escolhida. |

O tamanho automático acompanha o modelo. Páginas personalizadas maiores centralizam a arte sem redimensioná-la; páginas menores que a arte são recusadas.

## Antes de usar no rótulo

Confira os dados, a porção e o enquadramento do alimento com um profissional habilitado antes do uso comercial. A ferramenta auxilia na elaboração, mas não emite aprovação da Anvisa nem certificação de conformidade. A revisão deve abranger o rótulo completo.

Os arquivos foram verificados digitalmente, **sem prova física de impressão**. Escala e legibilidade no papel precisam ser conferidas na arte final.

Consulte as referências na [página de rotulagem nutricional da Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/).

## Contato e licença

Problemas e sugestões podem ser registrados nas [issues do projeto](https://github.com/weszzy/tabela-nutricional/issues). Código aberto sob a [licença MIT](LICENSE).
