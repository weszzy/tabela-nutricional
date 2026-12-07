---
id: TASK-008
type: test
status: done
phase: complete
resolution: completed
attempts: 1
severity: high
priority: high
risk: low
confidence: confirmed
findings: [T-001]
depends_on: [TASK-001, TASK-002, TASK-003, TASK-004]
related_to: []
---

# Gates de qualidade reprovados e cobertura limitada

## Problem
npm test -- --run: 22/23 PASS, 1 falha de %VD (B-002). npm run lint: 4 erros (any e displayName) e 1 warning de watch; tsc --noEmit PASS e next build PASS com warning de raiz Turbopack/lockfiles. Não foi localizado pipeline de CI em .github; há testes de unidade, sem testes de UI/exportação identificados.

## Scope
Lint, scripts, CI, testes e configuração de raiz do build se necessária.

## Expected Outcome
Corrigir tipagem e nomes de componentes, criar CI reproduzível, incluir testes de integração/E2E e contratos regulatórios.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
Lint sem erros; warning tratado ou justificado; testes unitários/integração/E2E verdes; tsc/build verdes; CI bloqueia regressões; evidência salva por release.

## Verification
Rodar pipeline local e CI, confirmar falha proposital de gate em fixture isolada; não publicar.

## Completion Notes
Implementação local concluída em 02/12/2026. Workflow GitHub Actions com permissões de leitura, ações fixadas por SHA, Node 24 e Chromium; npm run check executa audit, lint, next typegen/tsc, Vitest, build e Playwright. Pipeline local PASS (0 vulnerabilidades, 114/114 unitários/integração e 1/1 E2E real Chrome, PNG/PDF com assinaturas válidas). Fixture temporária com falha intencional retornou código 1 e foi removida; pipeline limpo novamente PASS. Aviso de raiz do Next eliminado; aviso NO_COLOR do runner sem efeito funcional. Removidas alegações genéricas de conformidade da UI, metadados e README. CI remota e proteção de branch: NOT RUN / NÃO VERIFICADO, dependem de execução externa autorizada; evidência remota por release pendente.

Em 03/12/2026, CI do PR #1 (run 47024005768) e da main pós-merge (run 47024291186) concluíram com sucesso. Preview e produção Vercel confirmaram sucesso. Proteção da main configurada e relida pela API: pull request obrigatório, check quality do GitHub Actions (app 15368) obrigatório em branch atualizada, administradores sujeitos às regras, force push e exclusão proibidos. A fixture negativa local anterior retornou código 1; a proteção exige o check de mesma origem para a integração.
