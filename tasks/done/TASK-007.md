---
id: TASK-007
type: bug
status: done
phase: complete
resolution: completed
attempts: 1
severity: high
priority: high
risk: medium
confidence: confirmed
findings: [B-006]
depends_on: [TASK-005, TASK-006]
related_to: []
---

# Exportação sem dimensões físicas controladas

## Encerramento de software — 07/12/2026

Contrato digital de exportação SVG/PNG/PDF implementado e verificado. TASK-005/006 encerradas no escopo de software; sem dependência de impressão ou parecer profissional para a integração.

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

Contrato de exportação implementado e verificado digitalmente. Problem e notas datadas preservam o diagnóstico histórico. Não há alteração parcial de código no checkout ao reconciliar a fila. Tentativas e aceites preservados.

Bloqueio atual: conclusão de TASK-005/006, que aguardam revisão profissional. Em 07/12/2026, o usuário autorizou pular a impressão física. Medidas e legibilidade em papel não são mais requisitos desta V1. O contrato de exportação permanece validado digitalmente; nenhuma impressão foi realizada ou aprovada. O encerramento continua respeitando `depends_on`.

### Prova digital e impressão dispensada

Arquivo: `C:/Users/hopsi/Documents/Codex/tabela-nutri-homologacao-20261203/prova-impressao-A4-100-por-cento.pdf`.
SHA-256: `39739912b974c5e3d14f28415272dabaeee5ca55ce4f4019c8e98f80bb0134d8`.
Conferência de 05/12/2026: hash coincide; sete páginas de 210 x 297 mm; títulos das páginas conferidos por extração de texto. Não foi repetida inspeção visual nem enviado trabalho à impressora nesta data.

A impressão abaixo foi dispensada pelo usuário em 07/12/2026. O arquivo permanece como referência digital opcional. Não é necessário preencher medidas em papel nem regenerar o PDF para encerrar a V1; o registro correto é “não realizada — dispensada”, nunca “aprovada”.

| Página | Conteúdo e referência | Medida horizontal/vertical de 100 mm | Medida da arte e leitura |
|---|---|---|---|
| 1 | Tabela horizontal em página interna de 100 x 80 mm, conforme evidência digital anterior | Não realizada — dispensada | Não realizada — dispensada |
| 2 | Tabela vertical em página interna de 80 x 100 mm, conforme evidência digital anterior | Não realizada — dispensada | Não realizada — dispensada |
| 3 | Agregado; arte digital registrada de 102,27 x 64,75 mm | Não realizada — dispensada | Não realizada — dispensada |
| 4 | Lupa horizontal e externa identificada; dimensões digitais registradas abaixo | Não realizada — dispensada | Não realizada — dispensada |
| 5 | Vertical 70,78 x 70,10 mm e horizontal 100,75 x 53,34 mm | Não realizada — dispensada | Não realizada — dispensada |
| 6 | Vertical quebrado 140,55 x 44,45 mm e horizontal quebrado 170,52 x 31,75 mm | Não realizada — dispensada | Não realizada — dispensada |
| 7 | Linear 77,55 x 31,58 mm | Não realizada — dispensada | Não realizada — dispensada |

As dimensões das páginas internas 1/2 não equivalem necessariamente às dimensões da arte. Para página 4, as referências digitais registradas são 77,2003 x 9,0434 mm e 20,4065 x 21,6116 mm. A prova contém dados sintéticos e não inclui uma amostra específica de tabela de consumo conjunto; a revisão profissional desse cenário está em TASK-005/006.

As verificações de dimensões, cortes, textos e linhas passam a se limitar à evidência digital já registrada e a eventuais revisões digitais solicitadas pelo responsável técnico. O resultado em impressoras, papel e leitores externos não foi homologado.

Evidência digital reaproveitada: SVG vetorial, PNG 150/300/600 DPI, página PDF em mm, bloqueio de página menor/limite raster e escape de texto no E2E `exporta dimensões físicas, densidades e SVG seguro`. PDF é rasterizado; SVG usa fontes do ambiente. Não regenerar a prova enquanto não houver mudança de arte ou reprovação que exija outra amostra.

Aceite restante: conclusão dos pareceres de TASK-005/006 e confirmação de que a versão final preserva o contrato digital de exportação. A ausência de impressão é uma limitação aceita pelo usuário, não uma reprovação a corrigir. As notas históricas abaixo preservam as exigências anteriores; a dispensa de 07/12/2026 prevalece somente sobre impressão e medição em papel.

## Problem
PNG usa pixelRatio 2; PDF usa largura/altura da imagem em px e não recebe dimensões da embalagem em mm. A captura raster do DOM não estabelece resolução física nem tipografia em tamanho real.

## Scope
Contrato de exportação, renderizador e configuração de tamanho; preservar PNG/PDF.

## Expected Outcome
Geometria em mm/pt, SVG vetorial e PDF com tamanho físico; PNG com DPI explícito; verificação digital da exportação. Impressão física dispensada pelo usuário em 07/12/2026.

## Constraints
Preservar fluxos legítimos e alterações preexistentes; usar fontes oficiais; não declarar conformidade sem validação técnica; não publicar. Revalidar risco antes da implementação.

## Acceptance Criteria
PDF com página e arte dimensionadas em mm; PNG nas densidades selecionadas; SVG fiel e seguro; caracteres e linhas legíveis; sem cortes ou escalonamento involuntário.

## Verification
Inspeção digital de metadados/dimensões, fixtures de exportação e comparação visual. Teste físico com régua dispensado pelo usuário em 07/12/2026; não declarar legibilidade ou escala impressa homologadas.

## Completion Notes
Pré-requisitos de software TASK-005/006 verificados digitalmente. A verificação física da TASK-005 depende do próprio contrato de exportação desta tarefa; a avaliação profissional permanece pendente. Execução da implementação autorizada pela meta contínua sem aguardar a impressão física.

Implementação digital concluída: SVG com texto e geometria nativos, PNG 150/300/600 DPI com pHYs e CRC, PDF rasterizado na densidade selecionada em página física em mm. Página maior centraliza a arte sem modificar escala; tamanho insuficiente bloqueia exportação. Removida dependência html-to-image. SVG usa fontes disponíveis no ambiente, sem incorporação de fontes.

npm run check PASS: audit 0 vulnerabilidades, lint, tipos, 186/186 testes unitários/integração, build e 3/3 E2E Chromium. E2E confere seis PNGs em duas dimensões e três densidades, dois PDFs, dois SVGs, bloqueio de página menor, limite raster, escape de texto e viewport 390 px. PyMuPDF confirmou páginas 100 x 80 e 80 x 100 mm, imagens 2362 x 1890 e 1890 x 2362 px a 600 DPI. Inspeção visual dos PDFs renderizados, layouts e exportação mobile sem cortes. Prova impressa a 100% com régua e avaliação de legibilidade por responsável técnico continuam pendentes. Não declarar a tarefa encerrada até obter essa evidência.

03/12/2026: prova-impressao-A4-100-por-cento.pdf preparada na pasta local de homologação, sete páginas A4, SHA-256 39739912b974c5e3d14f28415272dabaeee5ca55ce4f4019c8e98f80bb0134d8. Verificação digital PyMuPDF das sete páginas e escalas horizontal/vertical de 100 mm em cada uma. Inspeção visual das sete páginas concluída, incluindo as páginas 1 e 2 após correção dos títulos e página 7 linear. A prova contempla páginas físicas de 100 x 80 e 80 x 100 mm, modelo agregado 102,27 x 64,75 mm, duas lupas e os cinco modelos gerais. A fila KONICA MINOLTA Universal PS aparece Normal, porta LPT1; isso não comprova conexão nem saída em papel. Nenhum trabalho de impressão foi enviado. Medições físicas, registro de legibilidade e revisão técnica estão pendentes. Manter phase verify.
