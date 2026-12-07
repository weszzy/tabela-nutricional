---
id: TASK-002
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: critical
priority: critical
risk: high
confidence: confirmed
findings: [B-001]
depends_on: []
related_to: []
---

# VDR desatualizados e %VD de gorduras trans omitido

## Problem
Proteínas 75 g, gorduras totais 55 g e exclusão explícita de gorduras trans. IN 75/2020, Anexo II: proteínas 50 g, gorduras totais 65 g e gorduras trans 2 g; RDC 429, art. 8º, regula a declaração de %VD. Os testes atuais consolidam as bases antigas.

## Scope
constants.ts, calculations.ts, respectivos testes e representação de %VD nos modelos.

## Expected Outcome
Versionar a matriz de nutrientes e VDR, conferir exceções por categoria e alinhar fixtures à legislação.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
10 g de proteínas → 20% VD; 13 g de gorduras totais → 20% VD; 0,2 g de trans → 10% VD quando aplicável. Açúcares totais sem VDR; todos os demais nutrientes cobertos por fixtures oficiais.

## Verification
Vitest com matriz por nutriente, cálculo independente e revisão por responsável técnico.

## Completion Notes
Implementação técnica concluída. Perfil BR-IN75-2020-ANEXO-II-GERAL, nove VDR do Anexo II e ausência de VDR para açúcares totais. Vitest 32/32, tsc e git diff --check PASS em 02/12/2026. Revisão por responsável técnico permanece pendente para homologação; categorias especiais fora do escopo atual.
