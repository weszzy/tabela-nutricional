---
id: TASK-005
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: high
priority: high
risk: high
confidence: confirmed
findings: [B-004]
depends_on: [TASK-003, TASK-004]
related_to: []
---

# Modelos e declaração de porções incompletos

## Encerramento de software — 07/12/2026

Modelos, porções e medidas caseiras implementados, incluindo agregado e consumo conjunto. Evidências digitais e comparação visual existentes reaproveitadas; revisão final de engenharia sem defeito confirmado.

Por instrução explícita do usuário, o parecer profissional é responsabilidade do usuário final e não bloqueia commit, merge ou conclusão do desenvolvimento. Impressão física dispensada. Não foi emitido parecer nutricional/regulatório, nem realizada homologação em papel.

### Verification

- `npm run check` aprovado na revisão final: zero vulnerabilidades reportadas, lint, tipos, 195/195 testes unitários/integração, build e 6/6 E2E Chromium.
- Revisão do diff e do contrato aplicável sem defeito de software confirmado.
- Código funcional inalterado após essa validação; esta atualização organiza somente documentos e estado da fila.

### Review

Revisão de engenharia pelo responsável da integração; revisão independente somente de leitura para a lógica de rotulagem frontal e embalagens múltiplas. Não equivale a parecer profissional sobre um produto real.

### Residual Risk

A adequação dos valores, porções, categorias, dispensas e artes a cada produto deve ser revisada pelo usuário e pelo profissional que ele designar antes de uso comercial do rótulo. Impressão e legibilidade física não foram verificadas. PDF é rasterizado e SVG usa fontes do ambiente.

## Histórico — critérios anteriores superados

As seções datadas abaixo preservam o diagnóstico e a evolução. Suas exigências de impressão e parecer como bloqueios do desenvolvimento foram superadas pelas decisões explícitas do usuário em 07/12/2026; não representam pendências atuais de software.

## Estado atual — 05/12/2026

Software implementado e verificado digitalmente. A descrição em Problem e as notas datadas abaixo preservam o diagnóstico e a evolução; não são uma lista de funcionalidades ainda ausentes. Sem alteração parcial de código no checkout ao reconciliar a fila. Tentativas e aceites preservados.

Bloqueio atual: revisão profissional de modelos/porções. Em 07/12/2026, o usuário autorizou pular a impressão física; ela não é mais requisito de conclusão. Retomar com parecer ou reprovação concreta. As exigências de impressão nas notas históricas abaixo foram superadas por essa decisão; a revisão profissional permanece obrigatória. Não registrar impressão nem legibilidade em papel como aprovadas.

### Checklist de homologação

Prova: `C:/Users/hopsi/Documents/Codex/tabela-nutri-homologacao-20261203/prova-impressao-A4-100-por-cento.pdf`. SHA-256 `39739912b974c5e3d14f28415272dabaeee5ca55ce4f4019c8e98f80bb0134d8`, conferido em 05/12/2026. Pacote: sete páginas A4, 210 x 297 mm. Dados sintéticos; não comprovam adequação de um produto real.

| Cenário | Evidência digital disponível | Resultado da revisão profissional (sem impressão) |
|---|---|---|
| Vertical e horizontal | Páginas 1, 2 e 5; comparação digital já registrada | Pendente: conteúdo e aplicabilidade; impressão dispensada |
| Vertical quebrado e horizontal quebrado | Página 6; comparação digital já registrada | Pendente: conteúdo e aplicabilidade; impressão dispensada |
| Linear condicionado | Página 7; teste do bloqueio de elegibilidade | Pendente: enquadramento pelo responsável técnico; impressão dispensada |
| Agregado independente | Página 3; comparação oficial digital e E2E agregado | Pendente: identificação/porções de cada produto e aplicabilidade; impressão dispensada |
| Consumo conjunto | E2E `combina porções de alimentos distintos e avalia a lupa externa separadamente` | Pendente: caso real com composição/porções revisadas; a prova não contém caso combinado dedicado |

Registro a preencher por cenário: produto e versão/arquivo; responsável e data; resultado aprovado/reprovado/com ressalvas; correção necessária. Para produtos reais, usar valores de fonte conhecida e conferir porção, unidade, medida caseira e contagem de porções. Não adicionar casos indefinidamente: revisar o conjunto acima e corrigir somente reprovações identificadas.

## Problem
Apenas modelos vertical e linear; linear omite o número de porções por embalagem. Vertical mostra quantidade sem regras de expressão e usa estilos arbitrários. Escolha do linear sem condições de elegibilidade. IN 75 anexos VI, IX–XIV e RDC 429 definem modelos, formato e condições de uso.

## Scope
Modelos, conteúdo, regras de porções/medidas caseiras e renderização semântica.

## Expected Outcome
Biblioteca de templates baseada em anexos oficiais, com seleção por espaço/enquadramento e dimensões verificáveis.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Vertical, horizontal, vertical quebrado, horizontal quebrado e linear quando autorizado; agregado e outros casos somente conforme regras aplicáveis; teste de porções e medidas caseiras; comparação visual com referências oficiais.

## Verification
Fixtures por layout, testes de snapshots e inspeção digital a 100%. Parecer profissional sob responsabilidade do usuário; impressão dispensada. A conclusão atesta somente a entrega de software, sem alegação de homologação de produto real.

## Completion Notes
Implementação local e comparação visual concluídas em 02/12/2026. Cinco modelos para alimentos em geral, com a mesma base numérica; regras de embalagem individual (até duas porções de referência), arredondamento da quantidade de porções acima desse limite e fração irredutível de medida caseira. A base por 100 g/ml é calculada diretamente a partir da composição de referência, preservando a precisão do motor decimal; a coluna da porção é escalada separadamente. A escolha do modelo linear exige confirmação explícita do enquadramento do art. 17.

Fontes conferidas: RDC 429/2020 consolidada, arts. 3, 9–12, 16–17; IN 75/2020 consolidada, anexos VI, IX, XI–XIV; [modelos oficiais em PDF da Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional), anexos IX e XIII. Comparação visual das cinco exportações PNG reais com os PDFs oficiais: organização das grades, cabeçalhos, hierarquia dos nutrientes, separadores e nota de rodapé. Em 390 px a grade larga permanece acessível por rolagem horizontal contida no preview, sem ampliar a página.

Verificação local: npm run check PASS (auditoria npm sem vulnerabilidades, lint, tipos, 136/136 testes, build e 1/1 E2E real Chrome), com exportação dos cinco PNGs e PDF; teste de bloqueio do modelo linear, valores de embalagem individual e viewport de 390 px. Formatação digital revisada visualmente; medida em mm, impressão real e avaliação técnica permanecem pendentes. O modelo agregado exige o fluxo de produtos múltiplos, ainda indisponível. Alimentos especiais, casos de peso variável e situações de declaração diferenciada permanecem fora do perfil atual. A suficiência da compactação é confirmada pelo usuário, sem cálculo geométrico automático nesta etapa. TASK-007 e homologação devem verificar dimensões físicas e aplicabilidade antes da conclusão definitiva.

03/12/2026: TASK-007 demonstrou as dimensões digitais do modelo via exportação SVG/PNG/PDF e testes de página física; inspeção visual das artes em 80 x 100 e 100 x 80 mm sem redimensionamento da tabela. Impressão real e revisão profissional permanecem pendentes; modelo agregado depende do fluxo de produtos múltiplos, ainda não disponível.

03/12/2026: modelo agregado implementado para alimentos distintos consumidos separadamente, com confirmação do usuário, inclusão, edição, remoção, nomes únicos e declaração independente de composição/porção por alimento. Exportação PNG/PDF/SVG preserva a geometria. npm run check PASS: 0 vulnerabilidades, lint, tipos, 188/188 testes unitários e integração, build e 4/4 E2E Chromium, incluindo os três arquivos agregados no viewport de 390 px. Inspeção visual do PNG confirmou a leitura da tabela de dois alimentos, sem cortes no cenário testado. Commit público e74f50dade32d70ed5aa1830370173b2aaf5a51f, PR #2. A comparação específica do modelo agregado com a referência oficial, a impressão a 100% com régua e a revisão profissional permanecem pendentes.

03/12/2026: tabela combinada implementada para produtos destinados ao consumo conjunto. RDC 429 consolidada, arts. 9º IV, 13 §3º e 20 §4º, e [Anvisa, Perguntas e Respostas, 2ª edição, questão 106, p. 81](https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/perguntas-e-respostas-arquivos/rotulagem-nutricional_2a-edicao.pdf#page=81) conferidos; 150 g de leite fermentado mais 20 g de granola totalizam 170 g. Os nutrientes da fixture são sintéticos. Bases mistas exigem quantidade medida e contagens incompatíveis bloqueiam o cálculo. npm run check PASS: 193/193 testes, 6/6 E2E Chromium, build, lint, tipos e auditoria npm sem vulnerabilidades. Commit público 4814d6649bbafde1f519903d3f315ec858723eb0, PR #2. Impressão real e revisão profissional pendentes.

03/12/2026: comparação visual específica do modelo agregado concluída com o PDF oficial da Anvisa, IN 75, Anexo IX, página 2, modelo 5 (https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/arquivos/anexo-ix_modelos-de-tabelas.pdf/@@display-file/file), e a página 3 da prova de impressão. Correspondência visual de título à esquerda, identificação e porções independentes por produto, três colunas por grupo, dez linhas na ordem oficial, recuos, separadores, espaço entre grupos e rodapé. A referência mostra três produtos em ml e a fixture dois em g. Não foram observados cortes no cenário sintético. Comparação estrutural digital, sem certificação de tipografia ou impressão física. A prova A4 também contém os cinco modelos gerais. Impressão real e revisão profissional continuam pendentes.
