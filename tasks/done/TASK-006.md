---
id: TASK-006
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: high
priority: high
risk: high
confidence: confirmed
findings: [B-005]
depends_on: [TASK-003, TASK-004]
related_to: []
---

# Rotulagem frontal e enquadramento regulatório ausentes

## Encerramento de software — 07/12/2026

Classificação e artes de lupa implementadas para as modalidades suportadas. Revisão independente da lógica de embalagens múltiplas, agrupamento e invalidação de confirmações sem defeito confirmado. Critérios conservadores de consumo conjunto permanecem documentados para avaliação pelo usuário e seu responsável técnico.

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

Software implementado e verificado digitalmente. Problem e notas datadas descrevem a evolução histórica. Não há alteração parcial de código no checkout ao reconciliar a fila. Tentativas e aceites preservados.

Bloqueio atual: parecer profissional sobre categorias/dispensas, critérios do consumo conjunto e adequação da arte às embalagens selecionadas. Em 07/12/2026, o usuário autorizou pular a impressão; não há exigência de ensaio em papel nesta V1. A revisão pode usar artes digitais e dimensões informadas da embalagem. Retomar com o parecer ou uma reprovação concreta; não alterar regras interpretativas para obter um teste verde. As notas históricas de impressão não são mais gates de conclusão; nenhuma impressão foi aprovada.

### Checklist de homologação

Prova física compartilhada: página 4 de `C:/Users/hopsi/Documents/Codex/tabela-nutri-homologacao-20261203/prova-impressao-A4-100-por-cento.pdf`. SHA-256 confirmado em TASK-005/007. A prova contém duas artes de ensaio; não cobre sozinha todas as classificações nem comprova encaixe em embalagem real.

| Cenário | Evidência digital disponível | Parecer profissional (sem impressão) |
|---|---|---|
| Produto individual, sólido/líquido, classificação determinada ou indeterminada | `src/lib/front-label.test.ts` e E2E `classifica e exporta lupa vetorial apenas quando aplicável` | Pendente: revisar categorias, entradas e decisão em produto real |
| Unidades idênticas | E2E da lupa externa única sem identificação individual | Pendente: confirmação da modalidade, dispensas e arte na embalagem selecionada |
| Distintos de consumo independente | E2E agregado: identificação, agrupamento e encaixe | Pendente: nomes, orientação, medidas do painel, leitura das unidades e condições de dispensa |
| Consumo conjunto | E2E da combinação, invalidação de confirmações e divergências | Pendente: porções/bases, composição combinada e fundamento das dispensas |
| Arte frontal | 14 SVGs oficiais e dimensões registrados; página 4 da prova | Pendente: revisão digital de tamanho e posição conforme dimensões informadas do painel; ensaio impresso dispensado |

Decisão específica obrigatória: o código usa critérios conservadores de cobertura/equivalência dos conjuntos de nutrientes nas dispensas de consumo conjunto. A nota de 03/12 registra que a norma não explicita esse critério. O responsável técnico deve registrar o fundamento e a aceitação, ressalva ou correção; a implementação não substitui esse parecer.

Registro a preencher por cenário: produto, composição/fonte, modalidade, categoria, medidas do painel, versão/arte, decisão esperada e observada, responsável/data, fundamento e resultado. Revisar as fontes oficiais vigentes quando necessário ao parecer. Uma eventual exclusão de modalidade exige decisão explícita de escopo antes da edição do software.

## Problem
Não existe decisão de rotulagem frontal, tipo/categoria de produto, exceções ou área da embalagem; interface ostenta RDC 429/2020 Compliant. A RDC 429 e IN 75 anexos XV–XVII disciplinam a lupa e exceções.

## Scope
Fluxo de classificação, composição por 100 g/ml, arte oficial de lupa, regra de exportação e comunicação.

## Expected Outcome
Classificador versionado e explicável, saída obrigatória/dispensada/não aplicável/indeterminada, bloqueio de afirmação de conformidade quando faltarem informações.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Casos de fronteira sólidos/líquidos e combinações de nutrientes; exceções documentadas; desconhecido não vira dispensa; etiqueta frontal gerada quando aplicável; remover selo genérico de compliance.

## Verification
Testes por categoria, limiar e combinação; confronto digital com referências já registrado e revisão de engenharia. Parecer profissional sobre produto real sob responsabilidade do usuário, sem bloquear a integração.

## Completion Notes
Implementação de software e verificação digital concluídas em 03/12/2026. Classificador versionado inclui os seis grupos condicionais, categorias vedadas, limiares inclusivos por 100 g/ml, dispensas, declaração opcional e exclusões do escopo. Produtos preparados aceitam composição independente por 100 g/ml, excluídos os nutrientes dos ingredientes adicionados; embalagens múltiplas permanecem indeterminadas e exigem avaliação específica. A lupa tem 14 variantes vetoriais (sete combinações, duas orientações), dimensões em mm e exportação condicionada à área disponível na metade superior. A tabela nutricional e a lupa são exportações separadas para revisão.

Fontes confrontadas: RDC 429/2020 consolidada, arts. 1–2 e 18–22; IN 75/2020 consolidada, Anexos XV–XVIII; RDC 729/2022 (águas envasadas). PDF oficial de modelos, SHA-256 e182742d81c58f1ed12e441ab3cc2e62a88495f3d6758fedb3db9866631744b5; os 14 SVGs regenerados com PyMuPDF 2.2 coincidem byte a byte. Comparação visual do modelo horizontal de quatro blocos com o PDF oficial e viewport de 390 px. npm run check PASS: 0 vulnerabilidades, lint/tipos, 174/174 testes unitários e integração, build e 2/2 E2E Chromium.

A decisão não constitui certificação regulatória. Validação profissional das categorias e da arte aplicada a embalagens reais permanece pendente; não concluir a homologação física/técnica sem essa evidência. A implementação já permite executar o contrato de exportação da TASK-007.

Commit público do software: 2c7badf (PR #2, rascunho), com escopo de alimentos individuais e avaliação técnica pendente.

03/12/2026: embalagens múltiplas distintas de consumo independente (commit público cee010b) e unidades de mesma natureza e valor nutricional (commit público 4c9fca1) implementadas. RDC 429 consolidada, arts. 13 e 20, §§ 1º–6º, conferida. A segunda modalidade avalia separadamente unidade e embalagem externa, exportando uma única lupa externa sem identificação individual. npm run check PASS: 0 vulnerabilidades, lint, tipos, 189/189 testes, build e 5/5 E2E Chromium; novo cenário inclui exportação SVG, dispensa condicional e alternância no viewport de 390 px. Consumo conjunto, avaliação do encaixe simultâneo e homologação física/profissional permanecem pendentes.

03/12/2026: avaliação de rotulagem frontal para consumo conjunto implementada, com avaliação individual das unidades e uma lupa da combinação na embalagem externa, conforme art. 20 §4º da RDC 429 consolidada. Teste E2E confirma classificação externa e SVG. Commit público 4814d6649bbafde1f519903d3f315ec858723eb0. npm run check PASS (193/193 testes, 6/6 E2E Chromium, lint, tipos, build e auditoria npm). Dispensas específicas dos §§5º e 6º no consumo conjunto, encaixe simultâneo das lupas distintas e revisão profissional ainda pendentes.

03/12/2026: correção da dispensa externa (art. 20 §5º da RDC 429 consolidada): todas as avaliações devem estar determinadas e as lupas aplicáveis das unidades devem ter arte dimensionável. Alterações que modificam a avaliação ou orientação invalidam a confirmação anterior. Implementada verificação conjunta para artes externas identificadas, com medidas do retângulo contínuo livre na metade superior e cálculo das duas disposições (lado a lado/empilhadas). O resultado limita-se à geometria informada; não valida superfície, aplicação ou impressão real. npm run check PASS: 195/195 testes, 6/6 E2E Chromium, build, lint, tipos e auditoria sem vulnerabilidades; E2E agregado ampliado com dois alimentos de classificação positiva, 1/1 PASS adicional. Commit público 3c8ab64a834d9dd010bf61f755095e0298ec1035. Restam agrupamento opcional do §3º, situações de consumo conjunto §§5º–6º e validação profissional.

03/12/2026: agrupamento opcional do art. 20, § 3º implementado após confronto com a RDC 429 consolidada. Alimentos distintos de consumo independente com a mesma classificação e conjunto de nutrientes podem compartilhar uma lupa externa identificada com todos os nomes. A alternativa agrupada recalcula o encaixe conforme a orientação escolhida e exporta SVG; o E2E verifica agrupamento de Biscoito/Bolo, geometria, exportação horizontal e desaparecimento do grupo quando a composição deixa de ser equivalente. npm run check PASS (195/195 unitários/integração, 6/6 E2E Chromium, build, lint, tipos e 0 vulnerabilidades). Commit público c5c9f34b0a9269c0e0000d7861f73d838be1b403. Permanecem pendentes a avaliação das dispensas de consumo conjunto e a validação física/profissional.

03/12/2026: implementadas as confirmações explícitas de dispensa externa e individual em embalagens de consumo conjunto, após conferência do art. 20, §§ 4º–6º, na RDC 429 consolidada (AnvisaLegis). As confirmações são mutuamente protegidas contra dependência circular, reiniciadas após mudança de avaliação/orientação e condicionadas à arte dimensionável. Critério conservador de software: os nutrientes da combinação devem estar cobertos pelas lupas legíveis das unidades para a dispensa externa; a dispensa individual requer equivalência do conjunto de nutrientes na arte externa. A norma não explicita esse critério de equivalência; divergências permanecem para avaliação profissional. E2E cobre as duas dispensas, invalidação por mudança de orientação, divergências e retirada de unidade. npm run check PASS (195/195 unitários/integração, 6/6 Chromium, lint, tipos, build e auditoria sem vulnerabilidades). Commit público 0c5b95a0368b779a415d562f2c7ce3d83448f196. Validação profissional e aplicação física continuam pendentes.

03/12/2026: prova de impressão A4, página 4, preparada com lupa horizontal e lupa externa identificada, nas dimensões digitais de 77,2003 x 9,0434 mm e 20,4065 x 21,6116 mm, respectivamente. A identificação Bolo foi preservada na prova pela renderização Chromium em aproximadamente 600 DPI, após verificar que a conversão SVG do PyMuPDF omitia o texto. A prova física e validação profissional permanecem pendentes.
