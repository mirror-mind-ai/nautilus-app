# Exploration Handoff: Mirror Pocket: acesso remoto ao Nautilus local por uma tela de toque

## Como ler este documento

Este documento é a fonte de verdade do handoff. Ele foi escrito para ser executado por um agente que não participou da exploração. Por isso, nada importante fica implícito: cada decisão diz quem a tomou, cada regra diz por que existe, e cada incerteza diz o que fazer em cada resultado possível.

Leia as seções na ordem. Os outros arquivos desta pasta (`exploratory-story.md`, `handoff-info.md`, `product-design-proposal.md`) são registros gerados da exploração; quando divergirem deste documento, **vale este documento**.

Três tipos de afirmação aparecem aqui, sempre marcados:

- **Decidido pelo Navigator**: decisão fechada. Não reabra sem a palavra do Navigator.
- **Proposto pelo agente**: recomendação que o Navigator não confirmou nem recusou de forma explícita. Trate como obrigatória até o Navigator dizer o contrário, e confirme na primeira conversa de Builder.
- **Verificado no código**: fato lido no repositório em 2026-12-30, no `main` da época. Confira de novo antes de construir, porque o código muda.

**Confirmação (2026-12-30):** o Navigator leu este handoff, confirmou todas as propostas marcadas como "Proposto pelo agente" e autorizou a promoção para Builder. Elas passam a valer como decididas; a marca permanece só para mostrar a origem de cada uma. Os pontos que dependem do Estudo (como as escritas chegam à janela, a janela escondida, o `axum`) continuam sujeitos ao resultado dele.

Quando algo não está escrito aqui, **pergunte ao Navigator**. Não preencha a lacuna com suposição.

## Glossário

- **Nautilus**: o app de desktop deste repositório (Tauri 2, React, Rust), que embute o Mirror Core e o Pi.
- **Mirror Pocket**: nome desta capacidade, escolhido pelo Navigator em 2026-12-31 (antes se chamava Nautilus Pocket). O app do computador continua sendo o Nautilus; o Pocket é o cliente de toque e a Porta que levam o Mirror da pessoa ao celular.
- **Pocket (cliente)**: a página web instalável (PWA) aberta no celular.
- **Porta**: o servidor HTTP novo, dentro do processo do Nautilus, por onde o Pocket fala com o app.
- **Assunto**: uma Journey ou uma persona. Cada assunto tem uma Conversation.
- **Turno**: um pedido da pessoa mais a resposta do agente.
- **Fechamento do turno** (settlement): tudo o que acontece depois que o Pi termina: transições do journal, gravação da projeção da Conversation, entrega ao Mirror.
- **Home de ensaio**: um home de Mirror descartável, usado no app de desenvolvimento. Nunca o home de produção.
- **Rede privada**: uma VPN de malha entre os aparelhos da pessoa. A exploração usou o Tailscale.

## O problema

A pessoa quer usar o Nautilus de um celular ou de outro computador: ler uma resposta, continuar uma Conversation, mandar uma ideia, de onde estiver. Hoje o Nautilus só existe na janela do computador onde roda.

**Decidido pelo Navigator:** não se quer uma versão hospedada na web. O Mirror, o Pi e os arquivos das Journeys continuam na máquina da pessoa. O que se quer é **alcance**: outro aparelho chega até essa máquina.

## A evidência

**Decidido pelo Navigator** com base num teste sem código: a máquina ficou acordada na tomada, os aparelhos entraram numa rede privada (Tailscale) e o celular abriu a tela do computador pelo compartilhamento de tela do sistema (VNC).

Resultado relatado pelo Navigator: **a rede é rápida e não é o problema; a operação é.** Clicar, arrastar, selecionar e digitar numa interface de desktop vista por tela remota num celular é difícil. Conclusão: o custo real é uma interface feita para toque, não o transporte. A semana de teste foi dada por encerrada com essa evidência.

## O escopo do produto

**Decidido pelo Navigator:** o Pocket faz três coisas e só elas:

1. mostrar a lista de assuntos (Journeys e personas);
2. mostrar a Conversation de um assunto, com rolagem pelo dedo;
3. escrever e enviar uma mensagem com o teclado do próprio celular.

A estas se somam, em iterações próprias, acompanhar um turno enquanto ele acontece e cancelá-lo.

**Fora do escopo** (não construa, mesmo que pareça fácil): anexos, steering, criar, renomear ou apagar Journey ou persona, configurações, login do provedor, altitudes (tática e estratégica), canvas, painéis laterais, navegação em arquivos, modo de intenção do turno, qualquer acesso a arquivos ou comandos da máquina.

**Proposto pelo agente:** na Conversation mostrada no celular, exibir só as mensagens da pessoa e o texto final do agente. Chamadas de ferramenta, raciocínio e anexos aparecem como uma linha resumida (por exemplo, "[anexo]", "[ferramenta usada]") ou são omitidos. Confirme com o Navigator na I3.

## O que acontece no computador quando o celular é usado

**Decidido pelo Navigator**, a partir das respostas da exploração:

- **Há uma casa só e nenhuma cópia.** O celular não guarda dados do Mirror. Ele é uma janela para o mesmo Nautilus.
- **A Conversation vista no celular é a mesma da janela do computador**, porque as duas leem as mesmas fontes.
- **Um turno enviado pelo celular roda no computador** e fica gravado na mesma sessão do Pi e na mesma conversa do Mirror. Ao abrir o computador depois, a resposta está lá.
- **O app precisa estar aberto e a máquina acordada.** Se o app fechar, o celular perde o acesso e um turno em andamento é interrompido. Se a máquina dormir, ela some da rede.
- **Um turno por assunto por vez.** O app já recusa um segundo turno no mesmo assunto. A Porta respeita a mesma regra e responde "ocupado".
- **Rascunhos não viajam.** O texto não enviado no computador fica no computador; o celular tem o próprio campo.

## A arquitetura

### O desenho de alto nível

```
 Celular                                    Computador da pessoa
 ┌────────────────────┐                     ┌──────────────────────────────────────┐
 │ Pocket (PWA)       │   rede privada      │ Nautilus (app aberto)                │
 │ lista de assuntos  │◄──────────────────► │  Porta (NOVA): HTTP em 127.0.0.1     │
 │ Conversation       │   HTTPS fornecido   │     │                                │
 │ caixa de texto     │   pela rede privada │     ├─ leituras: comandos Rust       │
 └────────────────────┘                     │     │  que já existem                │
                                            │     └─ escritas: repassadas à        │
                                            │        janela (frontend), que conduz │
                                            │        o turno como faz hoje         │
                                            │  Motor: Rust (processo do Pi,        │
                                            │  registro, journal) + frontend       │
                                            │  (fechamento do turno)               │
                                            │  Host Node + Mirror Core, Pi         │
                                            │  Home do Mirror                      │
                                            └──────────────────────────────────────┘
```

### Decidido pelo Navigator

- **A Porta vive dentro do app atual, no mesmo processo**, ligada por um interruptor. Não é um programa separado. Motivo: o Rust usa o `AppHandle` do Tauri cerca de 298 vezes (eventos, pastas, estado); separar o motor da janela custaria uma reescrita.
- **O cliente é uma PWA**, não um app Android ou iOS nativo. Motivo: sem loja, sem assinatura, atualiza sozinha, e são só três telas.
- **O primeiro corte começa pela Porta**, testada com um cliente cru (`curl` ou uma página simples), antes da tela de toque. Na prática, dentro de cada iteração, a Porta é provada primeiro.

### Verificado no código, e muda o desenho

Durante a escrita deste handoff, o agente verificou que **o fechamento do turno é conduzido pelo frontend, não pelo Rust**:

- `start_pi_invocation`, `cancel_pi_invocation` e `release_pi_invocation_lease` são chamados de `src/agent/piProcessStream.ts`.
- As transições do journal (`transition_turn_journal`) são chamadas de `src/app/turnJournal.ts`, usado por `src/app/turnFinalizationCoordinator.ts` e `src/app/App.tsx`.
- A gravação da projeção (`save_dedicated_journey_conversation`) e a entrega ao Mirror (`deliver_pi_backed_mirror_outbox_item`) são chamadas de `src/app/App.tsx` (cerca de 12 mil linhas).
- O envio de uma mensagem começa em `submitComposerMessage` em `src/app/App.tsx`.
- Os eventos do processo saem do Rust com o nome `nautilus-pi-process` (`PI_PROCESS_EVENT` em `src-tauri/src/main.rs`).

Consequência: **uma Porta que chamasse `start_pi_invocation` diretamente deixaria o turno sem fechamento** (sem projeção, sem journal, sem entrega ao Mirror). Não faça isso.

### Proposto pelo agente: leituras diretas, escritas repassadas à janela

- **Leituras** (lista de assuntos, Conversation): a Porta chama as funções Rust de leitura que já existem (por exemplo, as que servem `load_journey_registry`, `list_personas`, `load_dedicated_journey_conversation`, `load_dedicated_pi_transcript`). Ler não precisa da janela.
- **Escritas** (enviar mensagem, cancelar): a Porta repassa o pedido à janela por um evento Tauri, e o frontend o executa **pelo mesmo caminho que um envio ou cancelamento feito na janela**, para que o fechamento do turno aconteça como hoje. O frontend devolve à Porta o resultado (número do turno, ocupado, erro).
- **Acompanhar** (I5): como os eventos do processo saem do Rust (`nautilus-pi-process`), a Porta pode observá-los no próprio Rust e repassá-los ao celular, inclusive de um turno iniciado na janela.

A alternativa é extrair a condução do turno de `App.tsx` para um lugar que rode sem a janela. Ela é muito maior. **O Estudo decide entre as duas com o Navigator** (ver "Plano de entrega").

Efeito colateral bom do repasse: o turno enviado do celular aparece ao vivo na janela do computador, porque é a própria janela que o conduz.

### Proposto pelo agente: tecnologia da Porta

- Servidor HTTP em Rust com `axum`, rodando no runtime assíncrono que o Tauri já usa (`tauri::async_runtime`). `tokio`, `hyper` e `tower` já estão no `Cargo.lock` como dependências transitivas; `axum` não está e seria acrescentado.
- A Porta serve também os arquivos estáticos do Pocket, na mesma origem. Assim não há CORS e a conferência de origem fica simples.
- O código do Pocket mora neste repositório, como uma entrada própria do Vite (por exemplo, `src/pocket/`), separada do app de desktop. Ele não importa os componentes do desktop; pode importar lógica pura (domínio), se fizer sentido.
- Porta escuta só em `127.0.0.1`, numa porta TCP fixa (escolhida na I1 e registrada no documento da história). Não use porta aleatória: o celular precisa de endereço estável.
- A exposição ao celular é feita pela própria pessoa, uma vez, com o recurso de "serve" da rede privada (no Tailscale, `tailscale serve` apontando para a porta local; confira a sintaxe da versão instalada). **O app não executa comandos da rede privada.** O HTTPS vem da rede privada.

Confirme essas escolhas com o Navigator no Estudo.

## A API da Porta

**Decidido pelo Navigator:** a Porta atende só cinco pedidos de produto, mais o pareamento da I2. Se aparecer necessidade de um sexto, pare e pergunte.

**Proposto pelo agente:** os nomes de rota e campos abaixo são uma proposta. O Builder pode refiná-los, mas a semântica de cada pedido é fixa.

Prefixo: `/pocket/api/v1`. Corpo e respostas em JSON. Erros no formato `{ "error": "<código>", "message": "<texto curto>" }`.

| Iteração | Pedido | Rota proposta | Comportamento |
|---|---|---|---|
| I1 | Listar assuntos | `GET /subjects` | Devolve `{ journeys: [{ id, name, running }], personas: [{ id, name, running }] }`. `running` diz se há turno ativo. Só leitura. |
| I3 | Ler a Conversation | `GET /subjects/{kind}/{id}/conversation?after=<cursor>&limit=<n>` | `kind` é `journey` ou `persona`. Devolve `{ entries: [{ id, role, text, createdAt }], nextCursor, running }`, paginado, do mais antigo para o mais novo a partir do cursor. Sem cursor, devolve as últimas `n` mensagens. |
| I4 | Enviar mensagem | `POST /subjects/{kind}/{id}/messages` com `{ clientMessageId, text }` | Responde `202 { runId }`. Se a Journey já tem turno ativo, `409 { error: "busy" }` e nada é enviado. Se o aparelho é só leitura, `403 { error: "read_only" }`. **Idempotente por `clientMessageId`**: o mesmo id enviado duas vezes produz um turno só e a mesma resposta. |
| I5 | Acompanhar o turno | `GET /subjects/{kind}/{id}/events` | Canal SSE com eventos `turn_started`, `text_delta`, `turn_settled`, `turn_failed`, `turn_cancelled`. Cada evento tem um id; o cliente retoma com `Last-Event-ID` depois de cair. |
| I6 | Cancelar o turno | `POST /runs/{runId}/cancel` | `202` quando o cancelamento foi pedido; `404` se o turno não existe; `409` se ele já terminou. |
| I2 | Parear aparelho | `POST /pair` com `{ code, deviceName }` | Troca um código de uso único por um token. Ver "Segurança". |

Regras que valem para todos os pedidos:

- **O cliente nunca envia caminho de arquivo, nome de pasta nem caminho de sessão.** Só ids de assunto e de turno, que o app resolve. Motivo: segurança, e o princípio do programa multi-aparelho de que nada que viaja carrega coordenada física de uma máquina.
- **Nunca registrar em log o texto das mensagens nem o token.**
- **Os eventos repassados ao celular não carregam caminhos privados** (por exemplo, `piSessionFile`), do mesmo jeito que os eventos atuais da janela não carregam.

## Segurança

### A premissa

Quem passa pela Porta comanda um agente que executa na máquina da pessoa, com os mesmos poderes da sessão local (ler e escrever arquivos, rodar comandos). A Porta equivale a acesso remoto à máquina. Nenhuma camada abaixo basta sozinha.

### Decidido pelo Navigator

- **A segurança é a iteração I2, não a I1.** Motivo do Navigator: na I1 só ele usa, a lista de assuntos é pouco sensível e um giro de entrega mais simples vale mais que o risco.
- **Todo aparelho nasce só leitura** e é promovido a escrita no app do computador, por um gesto consciente da pessoa.
- **Cancelar está incluído**, com um toque extra de confirmação no celular.
- **O pareamento expira em 30 dias.**
- **Um temporizador para desligar a Porta sozinha existe, é opcional e vem desligado por padrão.**

### Proposto pelo agente: salvaguardas da I1 (sem segurança)

O Navigator pediu o handoff logo depois destas propostas, sem objetar. Trate-as como obrigatórias e confirme na primeira conversa de Builder:

1. **A Porta só existe no canal de desenvolvimento.** Ela não inicia quando o canal de runtime é o de usuário (`RuntimeChannel` em `src-tauri/src/runtime_channel.rs`; variante `Development`). Assim nenhuma build de usuário escuta sem segurança.
2. **A I1 roda só no app de desenvolvimento, ligado a um home de ensaio.** A lista que o celular mostra é a do home de ensaio.
3. **A Porta escuta só em `127.0.0.1`.** A exposição ao celular passa pela rede privada. Nunca escutar em `0.0.0.0` nem na rede local.
4. **Na I1, a Porta atende só `GET /subjects`.**
5. **A I1 nunca vai a uma release sozinha.** Ela só entra numa release junto com a I2 ou depois dela.
6. **Nenhuma leitura de Conversation (I3) antes de a I2 estar pronta e validada.**

### Proposto pelo agente: o desenho da I2

- **Interruptor.** No app do computador, um controle "Permitir acesso do celular", desligado por padrão. Desligado, nada escuta na porta (verificável com `lsof -i :<porta>`).
- **Pareamento.** Com a Porta ligada, a pessoa pede um código no app. O código tem de 6 a 8 caracteres, vale 5 minutos e serve uma vez. O celular envia o código a `POST /pair` com um nome de aparelho e recebe um token.
- **Token.** 32 bytes aleatórios, codificados em base64url. O app guarda só o hash SHA-256 do token, nunca o token. Cada aparelho tem um registro com: id, nome, hash, data de criação, último uso, data de expiração (30 dias) e permissão (`read` ou `write`, começando em `read`).
- **Onde guardar.** Num arquivo de estado do app, no diretório de dados do canal (o mesmo lugar onde o app guarda o seu estado), não no home do Mirror e não no repositório.
- **Todo pedido leva o token** no cabeçalho `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, `401`.
- **Nunca passar o token na URL.** O SSE da I5 deve ser lido com `fetch` e leitura de stream, não com `EventSource`, porque `EventSource` não envia cabeçalhos.
- **Bloqueio.** Depois de 5 tentativas erradas (de token ou de código), a Porta recusa novas tentativas por 15 minutos.
- **Origem e host.** A Porta recusa pedidos cujo cabeçalho `Host` não seja o endereço local ou o nome da máquina na rede privada, e pedidos cujo `Origin`, quando presente, não seja a própria origem da Porta. Motivo: impedir que uma página qualquer aberta no celular, ou um ataque de DNS rebinding, fale com a Porta.
- **Alcance do token.** Vale só para os pedidos da tabela da API.
- **Visibilidade.** O app mostra a lista de aparelhos pareados, com último uso e permissão, e um botão para revogar cada um. Revogar invalida o token na hora.
- **Registro.** Cada pedido é registrado com hora, aparelho, rota e código de resposta, **sem conteúdo**. O registro é visível no app.

### Risco residual, aceito

Um celular desbloqueado em outras mãos pode mandar mensagens ao agente, se o aparelho tiver permissão de escrita. As defesas são o bloqueio de tela do próprio celular, a revogação pelo app do computador e a remoção do aparelho da rede privada.

## Plano de entrega

**Decidido pelo Navigator:** um Estudo sem entrega, seguido de seis iterações. Cada iteração é uma fatia vertical (Porta e tela juntas), termina em algo que a pessoa usa no celular e é **validada pelo Navigator antes da seguinte**.

### Estudo (sem entrega)

Objetivo: responder, com código de experimento descartável e sem merge, se o desenho é viável. Perguntas, todas obrigatórias:

1. **A Porta consegue fazer a janela executar um envio para um assunto dado**, pelo mesmo caminho de `submitComposerMessage`, **sem trocar o assunto selecionado na janela**? Se o caminho atual depende do assunto selecionado, descreva o que precisaria mudar.
2. **As conversas de persona usam os mesmos comandos de leitura e de turno que as de Journey**, ou têm comandos próprios? Liste quais.
3. **A janela continua conduzindo o turno quando está escondida, minimizada, atrás de outras janelas ou com a tela da máquina apagada?** O macOS pode suspender o JavaScript de uma janela que não aparece (App Nap, oclusão). Teste os quatro casos com um turno real no home de ensaio. Se falhar, investigue se desligar o App Nap enquanto a Porta está ligada resolve, e diga o custo.
4. **A Porta consegue observar no Rust os eventos `nautilus-pi-process`** de um turno iniciado na janela, para repassá-los na I5?
5. **As funções de leitura podem ser chamadas pela Porta sem passar pela janela**, e o que elas devolvem é suficiente para montar a resposta de `GET /subjects` e de `GET .../conversation`?
6. **`axum` no `tauri::async_runtime`** convive com o app sem conflito?

Saída do Estudo: uma nota curta com a resposta a cada pergunta e a evidência (arquivo, função, resultado do teste), e uma recomendação entre "repassar escritas à janela" e "extrair a condução do turno". **Pare e leve a nota ao Navigator.** A I1 só começa com a decisão dele.

Se a resposta à pergunta 3 for "não funciona e não há conserto barato", o plano inteiro muda. Não siga para a I1.

### I1: conectividade e lista de assuntos

Escopo: Porta no canal de desenvolvimento, em `127.0.0.1:<porta fixa>`, sem segurança (decisão do Navigator, com as salvaguardas da seção "Segurança"). Atende `GET /pocket/api/v1/subjects` e serve a tela de lista do Pocket.

Aceite:

- Com o app de desenvolvimento aberto e ligado a um home de ensaio, e a porta exposta pela rede privada, o celular abre o Pocket e vê as Journeys e as personas do home de ensaio, com a marca de turno ativo.
- Numa build do canal de usuário, nada escuta na porta.
- A Porta não aceita conexões fora de `127.0.0.1`.

Testes: unidade em Rust para a serialização da lista e para a recusa de iniciar fora do canal de desenvolvimento; Vitest para a tela de lista.

Manual: a I1 não muda nada que uma pessoa veja numa build de usuário. A linha **Manual** do documento da história diz isso.

### I2: segurança

Escopo: tudo da seção "O desenho da I2".

Aceite:

- Sem token, todo pedido recebe `401`.
- O pareamento funciona com código válido, falha com código vencido, usado ou errado, e bloqueia depois de 5 erros.
- Um aparelho recém-pareado é só leitura.
- Revogar um aparelho invalida o token na hora.
- Um token expirado recebe `401`.
- Pedidos com `Host` ou `Origin` estranhos são recusados.
- O interruptor desligado deixa a porta fechada.

Testes: unidade e integração em Rust para cada item do aceite; Vitest para as telas de pareamento no Pocket e no app.

Manual: a I2 acrescenta controles visíveis ao app do computador (interruptor, código, lista de aparelhos). **A página do manual em `docs/manual/` muda no mesmo commit, primeiro em inglês e depois o par em `docs/manual/pt-BR/`**, conforme o `AGENTS.md` do repositório.

Decisão de release: com a I2 validada, a I1 e a I2 podem ir juntas a uma release, **só com a palavra do Navigator**. A Porta continua desligada por padrão.

### I3: ler a Conversation

Escopo: `GET .../conversation` e a tela de Conversation com rolagem, para Journeys e personas.

Aceite:

- Ao tocar num assunto, o celular mostra as mesmas mensagens que a janela mostra para esse assunto, na mesma ordem.
- A rolagem carrega mensagens mais antigas por página.
- Funciona para uma persona e para uma Journey.

Pré-condição: I2 pronta e validada.

### I4: mandar um turno e receber a resposta só ao fim

Escopo: `POST .../messages` e a caixa de texto. O celular mostra "rodando" e, quando o turno termina, exibe a resposta (recarregando a Conversation). Sem acompanhamento ao vivo ainda.

Aceite:

- Só um aparelho com permissão de escrita envia; os outros recebem `403`.
- O turno roda no computador e aparece na janela.
- O fechamento acontece por inteiro: a projeção é gravada e a mensagem chega à conversa do Mirror do home de ensaio (confira lendo as conversas do home de ensaio).
- Enviar o mesmo `clientMessageId` duas vezes produz um turno só.
- Com turno ativo no assunto, o celular recebe "ocupado" e **mantém o texto digitado** para nova tentativa.

### I5: acompanhar o turno

Escopo: o canal de eventos e a exibição do texto à medida que chega.

Aceite:

- O texto aparece no celular enquanto o turno acontece.
- Se a conexão cai e volta, o celular retoma do último evento sem duplicar texto.
- Se o Estudo mostrou que é possível, o celular acompanha também um turno iniciado na janela. **Decidido pelo Navigator:** se não for possível, a v1 aceita que o celular acompanhe só os turnos que ele mesmo iniciou.

### I6: cancelar o turno

Escopo: `POST /runs/{runId}/cancel` e o botão de parar, com confirmação.

Aceite:

- O cancelamento passa pelo mesmo caminho que o cancelamento na janela, incluindo a gravação do estado interrompido.
- Cancelar um turno já terminado não causa erro visível além de uma mensagem curta.
- O botão pede confirmação antes de cancelar.

Incerteza a resolver aqui: se cancelar é seguro em qualquer ponto do turno (por exemplo, durante uma escrita de arquivo pelo agente). Investigue antes de construir e leve ao Navigator.

## Como trabalhar neste repositório

Estas regras vêm do `AGENTS.md` do repositório e da política da máquina. Leia os dois antes de começar. Em resumo:

- **É trabalho de capacidade.** Abre um CV com histórias de entrega em `docs/project/roadmap/`. Antes de numerar, faça fetch e liste `docs/project/roadmap/` e `docs/project/refinement/`.
- **Branch e worktree.** Branch `cv-NNN-mirror-pocket` (NNN é o número atribuído), cortada de `origin/main`, num worktree próprio sob `~/.cache/`. O checkout compartilhado fica no `main` e só recebe registros de documentação, adicionados por caminho (`git add <caminho>`, nunca `git add -A`).
- **Testes primeiro.** Para cada mudança de comportamento, escreva o teste, veja-o falhar, implemente, refatore.
- **Ambiente de teste limpo.** Rode suítes e smokes conforme `docs/development/environment-setup.md` e a política da máquina (ambiente limpo e `HOME` descartável). Nunca com as variáveis herdadas que apontam para o home de produção.
- **Home de ensaio sempre.** O app de desenvolvimento nunca se liga ao home de produção. Quem religa o app de desenvolvimento a outro home guarda a ligação anterior ao lado (`runtime-home.v2.json.<nome>`) e a restaura depois.
- **Um `tauri:dev` por vez.**
- **Validação.** Ao pedir validação, dê ao Navigator o comando exato para abrir o app de desenvolvimento a partir do worktree. Não afirme que viu funcionar o que não viu.
- **Merge.** Só quando o Navigator validar, com `git merge --no-ff` e mensagem em inglês que explica por que a mudança existe.
- **Sem push, release ou publicação** sem a palavra do Navigator, cada uma separada.
- **Commits** em inglês, descritivos, explicando o porquê.

### Privacidade nos artefatos do repositório

**Decidido pelo Navigator:** o handoff e tudo o que vier dele no repositório usa só termos genéricos: nenhum nome de pessoa, de aparelho ou de servidor. Escreva em termos genéricos desde o início; não faça busca e troca depois.

Antes de cada commit e de cada PR, rode o gate local de privacidade da Journey do Core, que mora fora deste repositório (`../../mirror-core/notas/handoff-multi-aparelho/varredura.sh`, relativo à raiz deste repositório), passando o caminho deste repositório como argumento (`staged <repo>` antes de commit, `ramo <repo>` antes de PR). A lista de termos é privada e nunca entra no repositório.

## Relação com outras frentes

**Decidido pelo Navigator:** o Mirror Pocket é o irmão menor do programa de uso em vários aparelhos da Journey do Core. Aquele programa compartilha dados, não conexão (logs por aparelho, um ponto de encontro sempre ligado, uma casa por aparelho) e resolve também o caso de dois computadores que se alternam. O Pocket compartilha conexão, tem uma casa só e **não depende** do degrau de identidade global daquele programa.

Ponto de encontro futuro, não construir agora: o Pocket e a Porta podem depois servir de cliente para uma casa num servidor sempre ligado (o degrau "o telefone conversa" daquele programa), trocando só o endereço. Mantenha a API da Porta independente do fato de rodar dentro do app de desktop, sem que isso vire trabalho extra agora.

## O que não assumir

- Não assuma que chamar `start_pi_invocation` pela Porta basta. O fechamento do turno está no frontend.
- Não assuma que a janela conduz turnos quando está escondida ou com a tela apagada. É a pergunta 3 do Estudo.
- Não assuma que conversas de persona usam os mesmos comandos das de Journey. É a pergunta 2 do Estudo.
- Não assuma que o Pocket pode reaproveitar os componentes React do desktop. A dor que motivou a capacidade é justamente a interface do desktop.
- Não acrescente pedidos à API, telas ou funções fora do escopo.
- Não ligue a Porta em build de usuário antes da I2.
- Não use o home de produção em nenhum teste ou validação.
- Não decida nada marcado como "Proposto pelo agente" como se fosse decisão do Navigator sem confirmar.

## Durable Story

- Story id: `a6b287c8`
- Journey: `mirror-desktop`
- Status: `active`

## Source Evidence

_No source conversations were attached to this handoff._ A evidência do teste de tela remota está resumida em "A evidência".

## Transfer Documents

- [Exploratory Story](exploratory-story.md): discovery narrative and continuous thickening.
- [Handoff Info](handoff-info.md): risks, open questions, boundaries, and non-assumptions for Builder.
- [Product Design Proposal](product-design-proposal.md): user-facing product behavior, without implementation detail. Gerado pela ferramenta; onde divergir deste documento, vale este documento.
- Full conversation evidence was not included in this handoff.

## Builder Reading Order

Read this `index.md` first and treat it as authoritative. Then `exploratory-story.md`, `handoff-info.md` and `product-design-proposal.md` as context. Treat the set as exploration output, not as a completed delivery plan: the Builder still creates the CV and its delivery stories and validates them with the Navigator.
