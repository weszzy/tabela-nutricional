# Gerador de Tabela Nutricional (Padrão ANVISA)

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-blueviolet)
[![wakatime](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065.svg)](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065)

Aplicação web gratuita em desenvolvimento para cálculo e revisão de tabelas nutricionais, voltada a pequenos produtores e indústrias alimentícias. O perfil atual cobre os nutrientes obrigatórios de alimentos em geral; enquadramento, modelos e validação física seguem no roadmap.





## Principais pontos:
- Cálculo de declaração e %VD baseado na RDC 429/2020 e na IN 75/2020.
- Cálculo automático de %VD (Valor Diário).
- Geração automática da coluna 100 g / 100 ml a partir da porção informada.
- Preview em tempo real enquanto o usuário preenche os dados.
- Exportação da tabela em PNG e PDF para revisão.
- Modelos vertical e linear em desenvolvimento; elegibilidade e dimensões ainda não homologadas.

## Estrutura principal do projeto
- `src/app` — rotas e páginas (App Router). Veja `src/app/page.tsx` para a UI principal e export handlers.
- `src/components` — componentes reutilizáveis; `NutritionalTable.tsx` gera o layout exportável.
- `src/lib` — lógica reutilizável: `calculations.ts`, `constants.ts`, `schema.ts`, `utils.ts`.

## Observações sobre exportação
exportação é feita inteiramente no cliente, utilizando:
- html-to-image para geração do PNG
- jspdf para geração do PDF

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

## Aviso legal
Esta ferramenta auxilia na geração de tabelas nutricionais, mas não substitui a validação por um nutricionista responsável técnico. O usuário final é responsável por garantir a conformidade legal do rótulo.

## Reportar problemas / contato
- Issues do GitHub para bugs e sugestões.
- Contato disponível no perfil do repositório.

## Licença
Este projeto está licenciado sob a licença MIT.

---
