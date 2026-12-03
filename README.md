# Gerador de Tabela Nutricional (Padrão ANVISA)

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-blueviolet)
[![wakatime](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065.svg)](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065)

Aplicação web gratuita em desenvolvimento para cálculo e revisão de tabelas nutricionais, voltada a pequenos produtores e indústrias alimentícias. O perfil atual cobre os nutrientes obrigatórios de alimentos em geral e a avaliação de rotulagem frontal de produtos individuais.





## Principais pontos:
- Cálculo de declaração e %VD baseado na RDC 429/2020 e na IN 75/2020.
- Cálculo automático de %VD (Valor Diário).
- Geração automática da coluna 100 g / 100 ml a partir da porção informada.
- Preview em tempo real enquanto o usuário preenche os dados.
- Exportação da tabela em PNG e PDF para revisão.
- Cinco modelos de tabela (vertical, horizontal, vertical quebrado, horizontal quebrado e linear quando elegível), com validação física pendente.
- Avaliação frontal conforme RDC 429/2020, arts. 18–22, e IN 75/2020, Anexos XV–XVIII: limites por 100 g/ml, exceções, preparo e área do painel. Embalagens múltiplas exigem avaliação específica.
- Exportação SVG da lupa frontal nas sete combinações de nutrientes, em duas orientações, com dimensões calculadas para revisão técnica.

## Estrutura principal do projeto
- `src/app` — rotas e páginas (App Router). Veja `src/app/page.tsx` para a UI principal e export handlers.
- `src/components` — componentes reutilizáveis; `NutritionalTable.tsx` gera o layout exportável.
- `src/lib` — lógica reutilizável: `calculations.ts`, `constants.ts`, `schema.ts`, `utils.ts`.

## Observações sobre exportação
exportação é feita inteiramente no cliente, utilizando:
- html-to-image para geração do PNG
- jspdf para geração do PDF
- SVG vetorial da lupa, a partir dos modelos publicados pela [Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/). A geração dos arquivos em `public/front-label` é reproduzível com `python scripts/build-front-label-assets.py caminho/para/anexo-xvii.pdf` e PyMuPDF 2.2. O script confere o SHA-256 do PDF de origem.

```bash
⚠️ Importante: O componente exportável deve manter o id="tabela-export", conforme implementado em src/components/NutritionalTable.tsx. Alterar esse identificador quebrará a exportação.
```

## Desenvolvimento e verificação

Requer Node.js 24 e npm. Instale dependências com `npm ci` e execute `npm run dev` para desenvolvimento.

Para validar localmente o mesmo conjunto de gates da CI:

```bash
npm ci
npx playwright install chromium
npm run check
```

O comando verifica advisories npm, lint, tipos, testes Vitest, build de produção e testes Playwright. O relatório E2E é gerado em `playwright-report/`. Em Linux, a CI instala as dependências do Chromium com `--with-deps`. Para usar um Chromium local compatível, configure `PLAYWRIGHT_CHROMIUM_EXECUTABLE` com o caminho do executável. O teste usa a porta local 3184.

A branch `main` exige pull request e aprovação do check `quality` do GitHub Actions em uma branch atualizada. A proteção também se aplica aos administradores e impede force push e exclusão da branch.

## Aviso legal
Esta ferramenta auxilia na geração de tabelas nutricionais, mas não substitui a validação por um nutricionista responsável técnico. O usuário final é responsável por garantir a conformidade legal do rótulo.

## Reportar problemas / contato
- Issues do GitHub para bugs e sugestões.
- Contato disponível no perfil do repositório.

## Licença
Este projeto está licenciado sob a licença MIT.

---
