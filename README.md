# Tabela Nutri — Gerador de tabela nutricional online e gratuito

O Tabela Nutri ajuda a transformar os dados nutricionais de um alimento em uma tabela organizada para o rótulo. Você informa a composição por porção, acompanha a prévia e exporta o resultado em SVG, PNG ou PDF. A ferramenta também auxilia na avaliação da rotulagem nutricional frontal, conhecida como **lupa de alto conteúdo**.

O produto foi pensado para pequenos produtores, negócios de alimentação, indústrias e profissionais que precisam preparar e revisar a informação nutricional de alimentos embalados. Os cálculos e modelos adotam como referência a RDC 429/2020 e a IN 75/2020 da Anvisa, dentro do escopo implementado.

**Para começar, é preciso conhecer os valores nutricionais do alimento.** A versão atual recebe esses dados manualmente; a composição de uma receita a partir de seus ingredientes ainda não faz parte do produto.

## Da composição do alimento ao arquivo para o rótulo

O trabalho no editor segue quatro etapas:

1. **Definir a porção.** Informe a quantidade em gramas ou mililitros, a medida caseira — como uma fatia ou dois biscoitos — e o número de porções por embalagem.
2. **Preencher a composição nutricional.** Digite os valores correspondentes à porção informada. O editor verifica campos e relações entre nutrientes, sinalizando inconsistências como açúcares totais maiores que carboidratos.
3. **Conferir a tabela e avaliar a lupa.** A prévia acompanha o preenchimento. Para a avaliação frontal, informe também as características do alimento, a forma de comercialização, o preparo e as medidas da embalagem solicitadas.
4. **Escolher o modelo e exportar.** Selecione a apresentação adequada ao caso e baixe os arquivos para revisão e composição da arte da embalagem.

Os cálculos e a geração das exportações são realizados no navegador, sem necessidade de criar uma conta.

> **Exporte antes de sair:** o editor não salva o preenchimento. Recarregar ou fechar a página faz com que os dados sejam perdidos. Os arquivos exportados preservam a arte gerada, mas não funcionam como um projeto que possa ser reaberto no editor.

## O que a tabela nutricional apresenta

A tabela reúne valor energético, carboidratos, açúcares totais, açúcares adicionados, proteínas, gorduras totais, gorduras saturadas, gorduras trans, fibras alimentares e sódio.

A partir dos dados preenchidos, o Tabela Nutri calcula a composição por **100 g ou 100 ml** e o **percentual de valores diários (%VD)** dos nutrientes com referência definida no perfil utilizado. O %VD indica quanto a porção fornece em relação ao valor diário de referência.

O editor também aplica as regras de declaração e arredondamento implementadas. Para embalagens individuais com até duas porções de referência, por exemplo, ajusta a declaração para representar todo o conteúdo. Por isso, é importante informar a porção de referência da categoria e o número de porções sem arredondamento prévio.

O perfil disponível é o de **alimentos em geral**. Produtos que exigem referências nutricionais específicas precisam de avaliação própria; a ferramenta não deve ser tomada como solução universal para todas as categorias.

## Modelos de tabela para diferentes embalagens

Estão disponíveis seis apresentações. A escolha depende do espaço e das condições aplicáveis ao alimento e à embalagem.

| Modelo | Como apresenta as informações |
| --- | --- |
| Vertical | Organiza os nutrientes em uma tabela vertical. |
| Horizontal | Distribui a tabela em uma apresentação horizontal. |
| Vertical quebrado | Divide a apresentação vertical em blocos. |
| Horizontal quebrado | Divide a apresentação horizontal em blocos. |
| Agregado | Reúne alimentos distintos de consumo independente, identificando os dados de cada um. |
| Linear | Apresenta as informações em sequência, condicionado à confirmação de insuficiência das alternativas de compactação. |

A prévia ajuda a comparar as opções. A seleção de um modelo, por si só, não confirma sua adequação à embalagem final.

## Avaliação da lupa nutricional frontal

A lupa comunica o alto conteúdo de **açúcares adicionados, gordura saturada ou sódio**. O Tabela Nutri avalia esses nutrientes a partir da composição informada, antes do arredondamento usado na tabela, e das condições declaradas no editor.

A avaliação considera a categoria do alimento, possíveis exceções, a forma de comercialização, a necessidade de preparo e a área do painel principal — a face principal da embalagem. Quando o alimento exige preparo com adição de ingredientes, o editor solicita uma composição específica para essa análise.

As artes da lupa podem ser exportadas separadamente em **SVG vetorial**, com sete combinações de nutrientes e duas orientações. As dimensões são calculadas para revisão e aplicação na arte da embalagem.

### Produtos individuais e embalagens múltiplas

Além do produto individual, o editor contempla três situações de embalagem múltipla:

| Situação | O que o produto permite avaliar |
| --- | --- |
| Unidades idênticas | Composição comum às unidades, com avaliação dos painéis da unidade e da embalagem externa. |
| Alimentos distintos consumidos independentemente | Tabela agregada e avaliação de cada alimento, com identificação nas lupas externas. Alimentos com a mesma lupa externa podem ter a arte agrupada com seus nomes. |
| Alimentos consumidos em conjunto | Tabela com a soma das porções declaradas e avaliação frontal da combinação, além das avaliações das unidades. |

No consumo conjunto, o cálculo considera **uma unidade de cada alimento**, com números de porções compatíveis. Quando há dados em gramas e mililitros no mesmo conjunto, é necessário informar a quantidade total medida e sua unidade: o sistema não faz uma conversão automática entre massa e volume. Outras proporções de consumo e divergências na correspondência dos nutrientes críticos exigem revisão técnica específica.

Para alimentos de consumo independente, a ferramenta também verifica o encaixe das lupas identificadas em um retângulo livre medido na metade superior do painel principal, considerando as orientações escolhidas e disposições lado a lado ou empilhadas. Esse resultado é uma conferência geométrica para revisão.

As opções de dispensa de lupa na unidade ou na embalagem externa exigem confirmação explícita das condições apresentadas pelo editor. Alterações relevantes nos dados ou na arte podem exigir uma nova confirmação.

## Exportação em SVG, PNG e PDF

Cada formato atende a uma etapa diferente da preparação do rótulo:

| Formato | Características do arquivo |
| --- | --- |
| **SVG** | Texto e formas vetoriais, úteis para integrar a tabela à arte da embalagem. A aparência do texto depende das fontes disponíveis no programa que abrir o arquivo. |
| **PNG** | Imagem com resolução de 150, 300 ou 600 DPI, dimensões em pixels calculadas a partir do tamanho físico e informação de densidade no arquivo. |
| **PDF** | Página com dimensões em milímetros e a tabela inserida como imagem na resolução escolhida. O conteúdo da tabela nesse formato é rasterizado. |

O tamanho automático acompanha as dimensões do modelo. Também é possível definir uma página maior: a arte fica centralizada e mantém seu tamanho. Dimensões de página menores que a arte são recusadas para evitar cortes.

As verificações do projeto cobrem os arquivos digitais. **Não foi realizada prova física de impressão**, portanto a escala e a legibilidade no papel não estão comprovadas. Ao conferir uma impressão, utilize tamanho real, sem ajuste à página, e verifique as medidas e a leitura com o responsável técnico.

## O que está incluído na versão atual

A primeira versão concentra-se no **preenchimento manual, nos cálculos de declaração, na escolha dos modelos, na avaliação frontal e na exportação dos arquivos**. Esse é o escopo de software concluído e documentado no [plano de conclusão da V1](tasks/PLANO-CONCLUSAO-V1.md).

Cálculo por receita, catálogo de ingredientes, biblioteca de produtos, salvamento automático, contas e sincronização ficam para evoluções futuras. Também estão fora desta entrega a gestão de custos, a leitura automática de dados por imagem e recursos de QR Code. Essas possibilidades não representam funcionalidades disponíveis nem um compromisso de prazo.

## Revisão técnica e responsabilidade de uso

O Tabela Nutri auxilia na preparação da informação nutricional. A qualidade do resultado depende dos valores fornecidos, da escolha da porção, do enquadramento do alimento e das condições reais da embalagem.

Antes do uso comercial, cabe ao usuário obter a avaliação de um profissional habilitado sobre os dados nutricionais, a categoria do produto, as condições de uso ou dispensa da lupa e a adequação da arte final. O projeto não emite parecer profissional, aprovação da Anvisa ou certificação de conformidade regulatória.

Os arquivos gerados correspondem à tabela nutricional e, quando aplicável, à lupa frontal. A revisão do rótulo completo também precisa considerar as demais informações da embalagem.

Para consultar as referências adotadas pelo produto, acesse a [página de rotulagem nutricional da Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/).

## Sugestões e problemas

Encontrou uma dificuldade ou tem uma sugestão? Abra uma [issue no repositório do Tabela Nutri](https://github.com/weszzy/tabela-nutricional/issues). Ao relatar um problema, descreva o que tentou fazer, o resultado esperado e o que aconteceu. Se possível, inclua o modelo escolhido e um exemplo de preenchimento que permita reproduzir a situação.

## Licença

O Tabela Nutri é um projeto de código aberto, distribuído sob a [licença MIT](LICENSE).
