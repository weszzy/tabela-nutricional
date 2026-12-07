---
id: TASK-003
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: critical
priority: critical
risk: high
confidence: confirmed
findings: [B-002]
depends_on: [TASK-002]
related_to: []
---

# Arredondamento e quantidades não significativas tratados por regra única

## Problem
formatarValor zera indiscriminadamente valores inferiores a 0,1 e usa uma casa decimal para todos os nutrientes. calcularVD usa a quantidade bruta e Math.round; npm test falhou em 2050 kcal (102 em vez de 103 por representação binária). RDC 429 art. 7º–8º e IN 75 anexos III e IV exigem regras específicas, incluindo expressão inteira de energia e %VD e cálculo a partir de valores declarados da porção.

## Scope
Motor de normalização, arredondamento, limites e cálculo por base/porção; fixtures normativas.

## Expected Outcome
Motor determinístico com cálculo bruto separado de declaração, regras por nutriente/unidade, precisão decimal e tabela de limiares versionada; validar o encadeamento correto de operações.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Resultados de fronteira abaixo, no limite e acima de cada regra; energia/%VD inteiros; 2050 kcal reproduz o caso 103%; conversão sem dupla perda de precisão.

## Verification
Testes tabelados, propriedades matemáticas, revisão de exemplos oficiais e comparação independente.

## Completion Notes
Implementação técnica concluída. IN 75/2020, Anexos III e IV, e RDC 429/2020, arts. 7 e 12. Cálculo decimal exato, limites por ambas as bases e dependências entre grupos/subgrupos; %VD calculado a partir da porção declarada. Caso oficial 86 (Anvisa, Perguntas e Respostas, 4ª edição, p. 68–69) reproduzido. Vitest 73/73, tsc, lint dos arquivos alterados e git diff --check PASS em 02/12/2026. Modelos linear/vertical validados por renderização estática. Perfil restrito aos dez constituintes obrigatórios de alimentos em geral sem preparo adicional; categorias especiais, alegações do Anexo XX, revisão profissional e validação física permanecem pendentes para homologação.
