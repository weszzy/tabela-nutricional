# Tabela Nutri — estado real e caminho de conclusão

> Registro histórico de 05/12/2026. Em 07/12/2026, o usuário dispensou a impressão e atribuiu o parecer profissional ao usuário final. As oito tarefas foram encerradas no escopo de software após revisão e verificações aprovadas. O estado e os critérios vigentes estão no [plano de conclusão](../PLANO-CONCLUSAO-V1.md); os bloqueios descritos abaixo pertencem ao diagnóstico anterior.


Data: 05/12/2026. Auditoria de escopo, implementação, pendências e recursos; sem alteração de código ou infraestrutura.

## Diagnóstico

O gerador manual já tem seu núcleo implementado. As três tarefas abertas estão em verificação, principalmente por impressão física e revisão profissional. O roadmap F0–F5 amplia o gerador para gestão de receitas e produtos. Essa ampliação não deve ser confundida com trabalho obrigatório para concluir a primeira versão do gerador.

A contagem de cinco tarefas encerradas em oito descreve o estado administrativo, mas não mede o percentual de implementação: as três restantes já têm implementação e evidências digitais. Não há base para substituir essa contagem por outro percentual preciso.

## Evidências atuais

- Checkout: `fix/task-006-front-label`, commit `8507aca`. Alterações preexistentes não rastreadas: `.agent/` e `.github/copilot-instructions.md`.
- PR #2: aberto, draft, sem merge, base `main`, head `0c5b95a0368b779a415d562f2c7ce3d83448f196`, branch `build/label-completion-20261203`. Consulta ao GitHub em 05/12/2026.
- GitHub Actions do head exato: Quality gates, run `47141516744`, completed/success. https://github.com/weszzy/tabela-nutricional/actions/runs/47141516744
- Comparação local com a branch do PR: sem diferenças em `src`, `e2e`, dependências, README e workflow de qualidade. Os históricos e documentos locais diferem; não há necessidade demonstrada de reimplementar ou reaplicar o software.
- `npm run test:unit` nesta auditoria: 195/195 testes, oito arquivos, 9,01 s de duração informada pelo Vitest.
- Não foram repetidos build, lint, E2E ou auditoria npm nesta análise; o pipeline remoto acima fornece a evidência do commit publicado no PR. Não equivale a auditar novas vulnerabilidades divulgadas depois daquela execução.

## O que existe

| Área | Implementação observada | Limite |
|---|---|---|
| Editor | Entrada manual de composição, porção e medida caseira; preview | Usuário precisa conhecer os valores nutricionais |
| Cálculos | Colunas por porção e por 100 g/ml, %VD, regras de declaração e arredondamento | Perfil declarado de alimentos em geral; não é motor de receita |
| Validação | Schema, limites e bloqueio de exportações inválidas | Não comprova a origem dos dados fornecidos |
| Modelos | Vertical, horizontal, duas variantes quebradas, linear condicionado e agregado | Aplicabilidade e resultado físico exigem revisão |
| Embalagens | Individual, unidades idênticas, produtos distintos independentes e consumo conjunto | Casos especiais e algumas interpretações precisam de avaliação técnica |
| Lupa frontal | Classificador, exceções, 14 artes SVG, dimensões e agrupamento/encaixe | Não constitui certificação ou aprovação de embalagem real |
| Exportação | SVG vetorial; PNG 150/300/600 DPI; PDF rasterizado com tamanho físico | SVG usa fontes do ambiente; PDF não é tabela vetorial |
| Qualidade | Testes locais, E2E Chromium e CI | Testes sintéticos não substituem homologação profissional/física |

Fontes: `src/app/page.tsx`, `src/components/FrontLabel.tsx`, `src/components/NutritionalTable.tsx`, `src/lib/*`, `src/hooks/useExport.ts`, `e2e/editor.spec.ts`, `.github/workflows/quality.yml`.

Não foi encontrada implementação de persistência local, catálogo de ingredientes, cálculo por receita, contas, banco de dados ou colaboração. Os dados do editor ficam em estado React; não há recuperação implementada após recarregar a página. Isso é uma limitação de produto a comunicar e uma possível melhoria futura, não prova de que seja necessário construir uma plataforma para encerrar o gerador.

## Pendências reais de conclusão

| Pendência | Evidência/ação mínima | Responsável pelo aceite |
|---|---|---|
| TASK-005: modelos e porções | Revisar casos reais e resultado impresso dos modelos no perfil suportado | Responsável técnico e usuário |
| TASK-006: enquadramento e lupa | Revisar categorias, dispensas, arte aplicada e critérios de equivalência no consumo conjunto | Responsável técnico |
| TASK-007: exportação física | Imprimir em 100%, medir escala/arte e conferir legibilidade/cortes | Pessoa com impressora e responsável técnico |
| Fechamento de release | Registrar resultados, corrigir apenas reprovações concretas, concluir tarefas e integrar PR | Desenvolvimento após aceite |

A TASK-006 registra explicitamente que a norma não explicita o critério de equivalência de nutrientes adotado nas dispensas de consumo conjunto. A análise presente identifica essa decisão pendente no registro do projeto; não revalida a legislação nem emite parecer regulatório.

Já existe a prova de sete páginas em `C:/Users/hopsi/Documents/Codex/tabela-nutri-homologacao-20261203/prova-impressao-A4-100-por-cento.pdf`; existência confirmada nesta análise. As tarefas registram verificação digital, mas não impressão/medição física. Não é necessário gerar indefinidamente novos cenários sintéticos para resolver essa dependência humana.

## De onde vem a complexidade

1. O roadmap contém oito tarefas de estabilização e 21 propostas R-01 a R-21. Receitas, subreceitas, catálogos, SKUs, custos, contas, OCR e QR são expansão de produto. R-21 ainda vincula o beta aos essenciais de F0–F3; esse gate pertence à visão ampliada e precisa ser revisto explicitamente se a entrega escolhida for o gerador manual.
2. Embalagens múltiplas e dispensas acrescentaram bastante comportamento à interface e à homologação. `page.tsx` tem 486 linhas e `FrontLabel.tsx` 422. Isso localiza concentração de complexidade, mas não prova que uma refatoração seja necessária agora.
3. Os registros das TASK-005/006/007 mostram várias execuções completas de `npm run check` durante os incrementos. São evidências úteis, mas repetir toda a sequência sem nova alteração ou hipótese não resolve impressão e revisão profissional. O comando inclui auditoria, lint, tipos, testes, build e E2E.
4. Há dois worktrees e históricos de reconciliação. O software comparado já coincide. Convém concluir a integração existente antes de abrir novas branches de implementação.
5. O kit `.agent/` contém 200 arquivos, inclusive agentes e regras genéricas. A regra local menciona carregamento de agente/skills e seleção automática. É contexto potencialmente excessivo se alguma ferramenta o carregar; não há medição que atribua tokens, latência ou RAM a esses arquivos nesta sessão. Não foi necessário ativar esse kit para esta análise.

## Recursos: medições e limites

| Item | Medição aproximada |
|---|---:|
| `src/`, incluindo testes | 0,18 MiB; 36 arquivos |
| `tasks/`, antes deste relatório | 0,16 MiB; 29 arquivos |
| `.agent/` | 1,51 MiB; 200 arquivos |
| `node_modules/` | 584,12 MiB |
| `.next/` | 307,91 MiB |
| Relatório e resultados Playwright | 3,32 MiB |

Esses números são armazenamento em disco e não RAM. Dependências mais build somam aproximadamente 892 MiB neste checkout; o outro worktree não foi dimensionado.

Snapshot de RAM: 31,8 GiB totais e 15,25 GiB livres. Três processos Node do REA somavam 756,31 MiB de working set. Nenhum processo Node examinado foi identificado como servidor Next deste projeto. Outros processos são de ferramentas/serviços; não foram encerrados. O snapshot não demonstra vazamento nem mede picos anteriores ou memória do navegador.

Não há medição disponível do consumo de contexto/tokens dos chats anteriores. Volume de arquivos de instruções e repetições de validação são oportunidades de redução de trabalho, não economia quantificada.

## Caminho recomendado

Adotar como proposta de V1: **gerador gratuito de tabela e lupa a partir de valores nutricionais já conhecidos, com preview e exportação para revisão técnica**. Essa definição precisa orientar o aceite; não altera automaticamente compromissos anteriores do roadmap.

1. Congelar novas funcionalidades. Preservar o que já foi implementado; não iniciar reescrita, troca de stack ou refatoração ampla.
2. Fazer uma rodada delimitada de impressão e revisão dos cenários que serão suportados na V1. Se um caso complexo não puder ser aprovado, decidir explicitamente entre corrigi-lo e excluí-lo temporariamente da entrega, com bloqueio claro na interface. Qualquer exclusão exige decisão de escopo antes de editar.
3. Corrigir somente problemas demonstrados nessa rodada, usando verificações direcionadas; executar a validação completa quando houver uma versão final alterada a integrar.
4. Registrar aceites, fechar TASK-005/006/007 e revisar/integrar o PR #2. Publicação é etapa posterior à integração e à definição do canal de entrega; não foi executada nesta análise.
5. Manter F2–F5 como propostas futuras, sem tratá-las como obrigação para concluir essa V1. Salvar/restaurar um projeto local pode ser uma próxima melhoria pequena se houver demanda; não exige contas ou backend.

## Encerramento da auditoria

Foram revisados produto, módulos de cálculo/classificação/exportação, testes, fila, roadmap, CI/PR e snapshot de recursos. Nenhum defeito funcional novo foi confirmado; nenhuma nova tarefa de implementação foi criada. As três tarefas existentes já representam os bloqueios verificados. As oportunidades de simplificação acima são recomendações, não falhas de código classificadas por severidade.

Análise executada diretamente, sem subagentes: o estado e as dependências eram compartilhados e uma nova camada de coordenação não tinha benefício claro. Não houve auditoria jurídica, teste ativo de produção, novo teste visual, perfil de memória do navegador ou revisão profunda de segurança. Não há auth/banco remoto no fluxo examinado; upload, isolamento de contas e permissões de infraestrutura ficaram fora do escopo.
