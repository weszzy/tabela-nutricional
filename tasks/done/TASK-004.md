---
id: TASK-004
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: critical
priority: critical
risk: medium
confidence: confirmed
findings: [B-003]
depends_on: [TASK-003]
related_to: []
---

# Dados inválidos permanecem exportáveis

## Problem
Schema não limita nutrientes a valores não negativos e usa coerção/default 0; form.watch() é passado ao preview; handlers de exportação não executam validação final. REA local ev_e99dfdb61dd8d30e6aec488857d9d9a6560c27cee474e213cd81468739b97b6d: proteína -2 g aceita, tabela mostra 0/0/-3% VD, botões PNG/PDF continuam habilitados.

## Scope
schema, editor, cálculo e handlers de exportação; estados de erro e acessibilidade.

## Expected Outcome
Distinguir zero conhecido de valor desconhecido; validação sintática e semântica, mensagens por campo, snapshot válido único e gate de exportação.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Negativos, infinito, NaN, porção zero e dados requeridos ausentes não geram arquivos; zero explícito válido é aceito; relações suspeitas sinalizadas conforme regras; preview nunca apresenta %VD negativo.

## Verification
Vitest, testes de formulário e REA/Playwright local com tentativa de exportação inválida e exportação válida.

## Completion Notes
Implementado: zero explícito distinto de ausência; números finitos e não negativos, decimais com vírgula/ponto, medida e porções obrigatórias; relações açúcar/carboidratos e soma de gorduras verificadas com tolerância apenas de representação binária. Relações incompatíveis bloqueiam exportação até correção, sujeitas à revisão técnica das exceções. Prévia apenas com dados válidos e snapshot imutável durante exportação. Vitest 114/114, tsc e lint focal PASS. Chrome real via Playwright em loopback: cliques inválidos sem downloads; zero explícito aceito; PNG 91.601 bytes e PDF 1.448.099 bytes com assinaturas válidas, sem pageerror. Medidas físicas e revisão profissional seguem no roadmap.
