---
id: TASK-001
type: security
status: done
phase: complete
resolution: completed
attempts: 1
severity: high
priority: critical
risk: high
confidence: confirmed
findings: [S-001]
depends_on: []
related_to: []
---

# Dependências com avisos de segurança no lockfile

## Problem
npm audit --omit=dev --json em 02/12/2026: 10 entradas (2 críticas, 5 altas, 3 moderadas). Diretas: next e jspdf críticas, zod alta. O relatório sugeriu next 16.4.6 e jspdf 4.2.1 (major), sujeito a confirmação no momento da execução.

## Scope
Manifesto/lockfile, dependências de runtime e testes de exportação.

## Expected Outcome
Atualizar de forma isolada e mínima; avaliar changelog, advisories, transitive deps e superfície realmente alcançável.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Auditoria de produção sem alertas críticos/altos não mitigados; se houver exceção, justificativa rastreável e aprovação. Build, lint, typecheck e testes de exportação sem regressão.

## Verification
npm ci, npm audit --omit=dev, lint, tsc, vitest, build e smoke PNG/PDF.

## Completion Notes
Next e eslint-config-next 16.5.0, jsPDF 4.2.1, Zod 4.6.7, dependências transitivas corrigidas via npm audit fix sem --force (incluindo Vitest 4.1.12). npm ci, audit produção e completo: 0 vulnerabilidades, Vitest 114/114, lint, tsc e build PASS. Chrome real sobre build de produção: downloads PNG/PDF válidos (assinaturas e tamanho), bloqueio inválido e zero explícito PASS. O npm sinaliza scripts de instalação não aprovados no ambiente, sem impedir instalação ou gates; aviso de raiz do Next será tratado na TASK-008. Auditoria representa o estado das advisories consultadas em 02/12/2026, não prova ausência de vulnerabilidades desconhecidas.
