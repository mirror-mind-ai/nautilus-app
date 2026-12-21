# Canvas instructions · Mirror Desktop

`canvas.html` é a visão derivada da situação deste projeto. Mirror Desktop só a renderiza: não
interpreta o seu gênero, não acompanha arquivos e não preserva estado. As fontes abaixo são a
autoridade; se o Canvas divergir delas, o Canvas está errado.

## Objetivo e forma (desde 2026-11-03)

O Navigator mudou o Canvas em 2026-11-03: **ele não mostra mais nada que esteja concluído.** Não há
contagem de itens feitos, barra de progresso, linha de história distante nem seção de últimas
entregas. O Modo de linhas (0.3 e 0.2, de 2026-10-28) terminou com a fase 5 da DS-005 e a CV-010.

O Canvas tem três seções, nesta ordem (a terceira desde 2026-11-22, a pedido do Navigator):

1. `## Workbench`
2. `## Roadmap`
3. `## Pendências`

**O Canvas é só quadro.** Não escreva linhas de abertura, foco, `Próximo passo`, narrativa ou
qualquer seção em prosa. Fora dos títulos de seção, **todo conteúdo vive dentro de tabelas, ou, no
Roadmap, dentro da árvore**. Um parágrafo no Canvas é um defeito. Workbench e Pendências usam `Item | Estado`.

**Workbench dentro do Roadmap (o Navigator, 2026-12-21).** Workbench e Roadmap são uma visão só: a
árvore do Roadmap, com as Capability Values abertas primeiro e, depois de uma linha em branco, uma raiz
por Refinement Story com CR aberta, da mais nova para a mais antiga:
`emoji RS0NN · Título · N CRs status · dificuldade ≈ nível · fato curto`. As regras de conteúdo do
Workbench abaixo continuam valendo na forma da árvore: a RS fica numa linha só e só abre, com um ramo
por CR aberta, quando tiver uma CR em andamento. A contagem por nível de dificuldade e a linha `Fila`
saem do Canvas; a fila volta como primeira raiz se o Navigator decidir uma ordem.

### Células

Cada célula é um **fato de estado curto**: status, o que falta, a ordem. Não escreva evidência,
justificativa nem história.

### Workbench

- **A fila primeiro.** Uma linha `Fila` com a ordem decidida pelo Navigator, lida da tabela `Queue`
  do índice da RS026 (só os itens não terminais com número de ordem).
- **Uma linha por Refinement Story que tenha ao menos uma CR aberta, colapsada por padrão** (o
  Navigator, 2026-12-19). A linha traz o nome da RS e, no Estado, um resumo do conteúdo: quantas CRs
  abertas, o status delas, a **dificuldade** e um fato curto do tema. Sem linhas `↳`.
- **Uma RS só abre quando tem ao menos uma CR em andamento**, isto é, com status aberto diferente de
  `captured` (`planned`, `in_progress`, e os estados de construção e validação do índice). Aberta, a RS
  mostra o resumo na sua linha e, abaixo, uma linha `↳` por CR aberta, cada uma com o seu status. Quando
  a CR em andamento se fecha e a RS não tem mais nenhuma, a RS volta a colapsar.
- **Dificuldade.** Cada CR aberta carrega no seu arquivo a linha `**Difficulty (estimated):** small |
  medium | large`, que é uma estimativa do agente a partir do que a CR diz não saber e do trabalho que
  nomeia, corrigível pelo Navigator. O resumo da RS mostra a **maior** dificuldade das suas CRs, com ≈,
  e a contagem por nível: `dificuldade ≈ grande (1 pequena, 3 médias, 1 grande)`. Uma CR aberta sem a
  linha é nomeada com ⚠️ em vez de receber uma dificuldade inventada. Ao capturar uma CR, o turno grava
  a linha.
- Uma Story `active` sem CR aberta **não aparece**. Uma CR `done`, `promoted`, `rejected` ou
  `dismissed` **não aparece** e não entra em contagem.

### Roadmap

O Roadmap é a única seção que **não é tabela**: é uma árvore num bloco de código, porque o renderer do
Canvas não tem listas aninhadas e uma tabela não mostra hierarquia (o Navigator, 2026-12-08: "tá uma
tabela flat"). Um bloco de código guarda os espaços e os traços.

- Uma linha raiz por Capability Value que não esteja Done: `emoji CV-0NN · Título · fato de estado`.
  Uma CV sem Delivery Story aberta a mostrar fica numa linha só. CVs Done não aparecem, nem como contagem.
- Abaixo da CV, uma linha por Delivery Story que não esteja Done, com `├─` e `└─` (o último ramo usa `└─`).
- **Árvore de uma CV.** Só a Delivery Story em andamento abre os detalhes: abaixo dela, uma linha por
  Technical Story (TS) ou User Story (US) já escrita, com o código curto da fonte (`TS-1`, `US-2`) e o que
  falta para ela, recuada com `│   ` quando a DS tem irmãs depois dela e com cinco espaços quando é a última.
  As demais Delivery Stories ficam colapsadas, numa linha só, sem TS nem US, mesmo que existam. Em andamento
  é a DS em que o Navigator está trabalhando agora, planejando ou executando; quando ele muda de DS, o
  Canvas muda de DS. O Canvas não cria TS nem US para preencher a árvore: a história existe como pasta no
  roadmap antes de aparecer aqui.
- Uma linha em branco separa uma CV da seguinte quando a anterior tem ramos. Mantenha as linhas curtas:
  o estado é um fato, não evidência.

### Pendências

- O que o Navigator pediu para manter à vista e que não é uma CR nem uma Delivery Story: passos
  combinados que ainda não foram feitos (hoje, a migração do Mirror da Verônica para o Mac
  sobressalente). Uma linha por pendência, com o estado em um fato curto.
- Uma pendência que se conclui **sai** do Canvas, como todo item concluído. Se a seção ficar vazia,
  mantenha o título e uma linha `nenhuma`.
- Quando uma pendência vira CR, ela passa a viver no Workbench e sai desta seção.

## Vocabulário visual

- ✅ `done`, `closed` ou `Done`
- 🟠 `Implemented`
- 🔵 `in_progress`
- 🔄 story `active`
- 🎯 Refinement Story nomeada em `## Current Focus`
- 🟡 `captured`, `Candidate` ou `Planned`
- ⏸️ `parked`
- ↗️ `promoted`
- ⛔ `dismissed` ou `rejected`
- 🧪 estado presente apenas no worktree, ainda fora de `main`
- ⚠️ divergência entre fontes, nomeada e não resolvida

Não invente percentual, seleção, prioridade, destino ou conclusão. Se uma fonte não permite uma
afirmação, nomeie a incerteza com ⚠️ em vez de omiti-la ou preenchê-la.

## Fontes de verdade

### Workbench

- `docs/project/refinement/index.md` é a autoridade de status, ordem e `## Current Focus` de
  Refinement Stories e Change Requests.
- O marcador 🎯 só vem de `## Current Focus`. Ordem de tabela, recência ou uma CR recém-fechada nunca
  selecionam trabalho nem movem o foco.
- Quando um documento de CR existir e não tiver linha no índice canônico, mostre a CR com o status do
  próprio documento e marque ⚠️ com a divergência. Não a invente no índice e não a esconda.
- Estados terminais de CR são `done`, `rejected`, `promoted` e `dismissed`. **`parked` não é
  terminal aqui**, e isto resolve uma contradição que estas instruções carregavam: `parked` estava
  listado como terminal nesta seção e, ao mesmo tempo, como sempre explícito em `Foco em aberto`.
  Trabalho pausado é trabalho pendente — ele aparece.

### Pendências (fonte)

- Não há índice canônico: a lista é a que o Navigator pediu e confirmou na conversa da Journey. Por
  isso o Canvas **não pode** ser a única cópia. Ao incluir ou concluir uma pendência, o turno a
  registra também na memória da Journey, e o que for defeito do produto vai para uma CR.
- Não invente pendência a partir de comentários soltos; inclua só o que foi dito como pendente.

### Roadmap

- `docs/project/roadmap/index.md` é a autoridade de Capability Values e Delivery Stories integrados.
- Uma alteração ainda não integrada em `main` pode aparecer quando estiver presente no worktree, mas
  deve usar 🧪 e dizer explicitamente que ainda está fora de `main`.
- Conte apenas itens cujo status é explícito. Não deduza progresso de código, commits, releases ou
  nomes de diretório.

## Protocolo ao fim de todo turno

No fim de cada turno desta Journey, antes da resposta final:

1. Verifique se houve neste turno uma mudança de status, foco, seleção, ordem ou entrega em qualquer
   fonte de Workbench ou Roadmap.
2. Se não houve mudança, não toque em `canvas.html` e não alegue que ele foi atualizado.
3. Se houve, releia a fonte canônica afetada e edite somente as linhas de tabela que a mudança torna
   incorretas. Não reescreva o Canvas inteiro por conveniência.
4. Quando um item passa a ser terminal, remova a sua linha; quando volta a abrir, ela volta. Recalcule
   as contagens da Story a partir da fonte, nunca incrementando a contagem anterior.
5. Na resposta final, diga objetivamente qual linha do Canvas mudou e qual fonte o justificou.
6. Se a solicitação do Navigator mudar o modelo de visualização, atualize estas instruções na mesma
   operação antes de redesenhar `canvas.html`.

Este protocolo é por turno, não um watcher, polling ou processo em segundo plano. Ele não autoriza
selecionar trabalho, editar as fontes, fazer commit, push, tag, release ou publicar.

## Limites de renderização

Não use links: num `canvas.html` eles abrem no navegador da pessoa, e o Canvas não precisa deles.
`canvas.html` é derivado e descartável; estado e decisões vivem somente nas fontes canônicas.

## Which file, when to redraw, and the HTML convention (2026-12-21)

The canvas is `canvas.html`, at the root of this Journey (converted from `canvas.md` on the Navigator's word, 2026-12-21; the Markdown file was removed). If a `canvas.md` reappears beside it, the tab still shows the HTML.

Besides the end-of-turn protocol above, when the Navigator asks for the state of this Journey, redraw the canvas from the sources instead of answering only in the conversation.

The tab draws `canvas.html` in an isolated frame (no script, nothing from the network except `https:` or `data:` images, styles only from a `<style>` element or `style` attributes, links open in the browser). Write its colours with the theme variables, each with a fallback (`var(--mirror-text, #222)`; also `--mirror-background`, `--mirror-surface`, `--mirror-muted`, `--mirror-accent`, `--mirror-border`), and leave the page background transparent.
