# Gerador de Tabela Nutricional (Padrão ANVISA)

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-blueviolet)
[![wakatime](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065.svg)](https://wakatime.com/badge/user/bdeb95f3-d0ba-450e-bb85-f5c3aa2006a7/project/171cc631-0b8b-4979-8880-4d125c3bb065)

Aplicação web gratuita em desenvolvimento para cálculo e revisão de tabelas nutricionais, voltada a pequenos produtores e indústrias alimentícias. O perfil atual cobre os nutrientes obrigatórios de alimentos em geral e a avaliação de rotulagem frontal de produtos individuais e embalagens múltiplas de unidades idênticas ou alimentos distintos de consumo independente ou conjunto, nos cenários descritos abaixo.





## Principais pontos:
- Cálculo de declaração e %VD baseado na RDC 429/2020 e na IN 75/2020.
- Cálculo automático de %VD (Valor Diário).
- Geração automática da coluna 100 g / 100 ml a partir da porção informada.
- Preview em tempo real enquanto o usuário preenche os dados.
- Exportação da tabela em SVG vetorial, PNG e PDF com dimensões físicas para revisão.
- Seis modelos de tabela (vertical, horizontal, vertical quebrado, horizontal quebrado, agregado para alimentos distintos de consumo independente e linear quando elegível), verificados digitalmente, sem validação por impressão.
- Avaliação frontal conforme RDC 429/2020, arts. 18–22, e IN 75/2020, Anexos XV–XVIII: limites por 100 g/ml, exceções, preparo e área do painel. No modelo agregado, cada alimento é avaliado para sua unidade e para a embalagem externa, com confirmação explícita das condições dos §§ 5º e 6º do art. 20.
- A lupa externa é exportada separadamente com a identificação do alimento quando as unidades são distintas e consumidas independentemente. Unidades de mesma natureza e valor nutricional usam uma única lupa externa, conforme art. 20, § 1º.
- Para alimentos de consumo conjunto, a tabela soma as porções declaradas das unidades e a lupa externa avalia a combinação. O cálculo considera uma unidade de cada alimento com contagens de porções compatíveis; bases mistas exigem a quantidade total medida, sem conversão implícita entre g e ml. As dispensas dos §§ 5º e 6º do art. 20 exigem confirmação explícita das condições físicas e avaliação das lupas da combinação e das unidades. O sistema adota critérios conservadores de correspondência dos nutrientes críticos; divergências ou outras proporções exigem revisão técnica específica.
- Para alimentos de consumo independente, o encaixe conjunto das lupas identificadas é calculado nas orientações selecionadas, lado a lado e empilhadas, em um retângulo livre medido na metade superior do painel principal. O resultado é uma verificação geométrica para revisão. A dispensa externa por leitura das unidades exige que todas estejam avaliadas, com confirmação explícita renovada após alterações da classificação ou da arte.
- Conforme o art. 20, § 3º, da RDC 429/2020, alimentos distintos de consumo independente com a mesma lupa externa podem ser identificados em uma única arte agrupada, com todos os nomes. A opção recalcula o encaixe no painel e permite exportar a lupa agrupada em SVG; os alimentos fora dos grupos continuam com identificação individual.
- Exportação SVG da lupa frontal nas sete combinações de nutrientes, em duas orientações, com dimensões calculadas para revisão técnica.

## Escopo da primeira versão

A V1 é o gerador de tabela e lupa a partir de valores nutricionais já conhecidos. Receitas, catálogo de ingredientes, biblioteca de produtos, contas e sincronização ficam para evoluções futuras. O preenchimento atual não é salvo: recarregar ou fechar a página perde os dados do editor. Exporte os arquivos necessários antes de sair.

O [plano de conclusão](tasks/PLANO-CONCLUSAO-V1.md) registra a entrega e suas verificações digitais. As tarefas de [modelos e porções](tasks/done/TASK-005.md), [lupa e enquadramento](tasks/done/TASK-006.md) e [exportação dimensionada](tasks/done/TASK-007.md) estão concluídas no escopo de software. A impressão física foi dispensada. O usuário é responsável por obter o parecer profissional sobre os dados, o enquadramento e a adequação dos rótulos ao seu produto; esse parecer não é condição para integrar o código e não foi emitido pelo projeto.

## Estrutura principal do projeto
- `src/app` — rotas e páginas (App Router). Veja `src/app/page.tsx` para a UI principal e export handlers.
- `src/components` — componentes reutilizáveis; `NutritionalTable.tsx` gera o layout exportável.
- `src/lib` — lógica reutilizável: `calculations.ts`, `constants.ts`, `schema.ts`, `utils.ts`.

## Observações sobre exportação
A exportação é feita inteiramente no cliente:
- SVG com texto e geometria vetorial, sem imagens externas ou HTML incorporado. O arquivo utiliza as fontes disponíveis no ambiente de visualização.
- PNG com resolução de 150, 300 ou 600 DPI, dimensões em pixels calculadas a partir do tamanho físico e metadados de densidade.
- PDF com página em milímetros e a arte rasterizada na resolução selecionada, usando jsPDF.
- O tamanho automático corresponde às dimensões do modelo. Uma página personalizada maior centraliza a arte sem redimensioná-la; dimensões menores que a arte são recusadas.
- SVG vetorial da lupa, a partir dos modelos publicados pela [Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem/rotulagem-nutricional/). A geração dos arquivos em `public/front-label` é reproduzível com `python scripts/build-front-label-assets.py caminho/para/anexo-xvii.pdf` e PyMuPDF 2.2. O script confere o SHA-256 do PDF de origem.

A V1 não teve prova física de impressão. As verificações digitais cobrem o arquivo gerado; não comprovam escala ou legibilidade no papel. Se realizar uma prova posteriormente, use tamanho real (100%, sem ajuste à página), confira as dimensões com régua e submeta a legibilidade ao responsável técnico. Essa impressão é opcional para o encerramento do desenvolvimento.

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
