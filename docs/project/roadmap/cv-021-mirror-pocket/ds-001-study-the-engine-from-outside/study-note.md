[< CV-021.DS-001](index.md)

# Nota do Estudo: o motor visto de fora

Escrita em 2026-12-31, sobre `origin/main` em `5bfcf2b4`. Cinco das seis perguntas estão respondidas com evidência do código ou de um experimento. A pergunta 3 depende de um turno real com a janela escondida e espera a rodada do Navigator (protocolo no fim).

## 1. A Porta consegue fazer a janela enviar para um assunto dado, sem trocar o assunto selecionado?

**Não pelo caminho de hoje.** O envio é `submitComposerMessage` → `sendOrAskForIntent` → `generatePacket` → `startPacket` (`src/app/App.tsx`, por volta das linhas 4537 a 5200). A metade da frente de `startPacket`, a admissão, lê tudo do assunto selecionado e não tem parâmetro de assunto:

- `selectedJourney` e `selectedJourneyRef`;
- `journeyThreadState`, que é um só no app (`App.tsx:1603`) e só é carregado para o assunto selecionado, em `restoreConversation` (por volta da linha 3240);
- `conversationRef.current`, `selectedConversationEntry`, `draftRef.current`, `pendingFileAttachments` e as escolhas de persona e de intent.

A metade de trás, depois que o turno é admitido, já não depende da seleção. Ela guarda o dono em `ownerJourneyId`, `ownerWorkspace` e `ownerDraftKey`, e só atualiza a tela quando `selectedJourneyRef.current === ownerJourneyId`. É por isso que o app já conduz até quatro turnos em paralelo enquanto a pessoa troca de assunto.

O que precisaria mudar tem duas formas:

- **Trocar a seleção da janela para o assunto pedido e então enviar.** É a forma barata, mas a janela salta para o assunto que o celular escolheu e mexe no que a pessoa vê no computador.
- **Uma admissão que recebe o assunto.** Ela carrega o fio, a geração, os metadados e o transcript do assunto pedido pelas mesmas funções que `restoreConversation` usa e entrega o resultado à metade de trás, que já é independente. Para o celular, a admissão é mais simples que a da janela: sem anexos, sem fila de compactação, sem lista de intents e sem escolha de persona por botão. Exige extrair de `startPacket` a metade de trás para uma função com contexto explícito, coberta por testes.

## 2. As conversas de persona usam os mesmos comandos das conversas de Journey?

**Sim, os mesmos.** `src/domain/conversationSubject.ts` diz que a conversa de uma persona percorre a mesma maquinaria de uma Journey (fio, gerações, run authority, turn journal, outbox), sob a chave `persona--<id>`, que a maquinaria trata como um id de Journey opaco. O par em Rust é `src-tauri/src/conversation_subject.rs`, e os dois leem a mesma tabela, `conversationSubject.cases.json`. Para a Porta, um assunto é sempre uma chave, e `readSubject` diz se é Journey ou persona.

Na API, `{kind}/{id}` vira a chave: `journey/<id>` vira `<id>` e `persona/<id>` vira `persona--<id>`. A conversão deve usar a mesma tabela, e nunca uma regra nova.

## 3. A janela continua conduzindo o turno quando está escondida, minimizada, atrás de outras janelas ou com a tela apagada?

**Medida em 2026-12-31: não suspende em 5 minutos** (ver "Resultados da pergunta 3", no fim). O risco que motivou a pergunta era real, e o que se sabia antes da medição:

- O fechamento do turno roda no JavaScript da janela (journal, projeção, entrega ao Mirror).
- A documentação do `wry` 0.55.1 (`src/lib.rs`, perto da linha 1403), a webview que o Tauri usa, diz que, por padrão, uma webview minimizada ou escondida tem os timers estrangulados e pode ser suspensa depois de uns 5 minutos, até voltar a ficar visível.
- O Tauri tem a opção de janela `backgroundThrottling` (`tauri-utils` 2.9.3, `config.rs:2200`). Com `"disabled"`, o `wry` liga `inactiveSchedulingPolicy = none` no WKWebView (`wkwebview/mod.rs`, perto da linha 473). Isso só vale no macOS 14 ou posterior; esta máquina tem 26.6.2. No Windows e no Linux a opção não existe.
- O app não define essa opção em nenhum arquivo `tauri*.conf.json` e não trata App Nap. No macOS, fechar a janela só a esconde (CR085), então "janela escondida" é um estado comum.
- Nenhum CR registra um turno que parou com a janela escondida. A ausência de registro não prova que não acontece.

Se a medição mostrar suspensão, o conserto candidato é barato: `"backgroundThrottling": "disabled"` na janela principal, só enquanto a Porta estiver ligada, se o Tauri permitir mudar em tempo de execução, ou sempre, se não permitir. O custo é a janela escondida continuar gastando CPU como se estivesse visível. Isso se mede no mesmo teste.

## 4. A Porta consegue observar no Rust os eventos de um turno iniciado na janela?

**Sim, e é simples.** Todos os eventos do processo do Pi saem por uma única função, `emit` (`src-tauri/src/main.rs`, perto da linha 10178), com o nome `nautilus-pi-process`. Cada evento leva `PiProcessEventAuthority` (`main.rs:427`), com `journey_id` (a chave do assunto) e `run_id`. A Porta pode receber uma cópia ali mesmo, por um canal de broadcast, sem escutar o barramento do Tauri. Os tipos são `Started`, `Stdout`, `Stderr`, `Error`, `Cancelled` e `Done`.

O `Stdout` leva as linhas cruas do Pi (RPC em JSON). Quem as transforma em texto é `mapPiProcessEventToStreamEvents` (`src/agent/piProcessStream.ts:156`), que já é exportada. O módulo, porém, importa o `invoke` do Tauri. Para a DS-006, a recomendação é extrair esse mapeamento para um módulo puro, usado pela janela e pelo Pocket, e não reescrever a interpretação em Rust. Assim, a Porta repassa eventos sem interpretá-los, com o cuidado de nunca repassar caminhos privados.

## 5. As leituras podem ser chamadas pela Porta sem passar pela janela?

**Sim.** As funções de leitura são funções Rust comuns que recebem um `AppHandle`, que a Porta pode clonar:

- a lista de Journeys: `load_journey_registry` (`main.rs:2821`);
- a lista de personas: `list_personas` (`persona_admin.rs:217`), que pede ao Core pela ponte do host;
- o fio de um assunto: `load_journey_thread` (`main.rs:623`), lido do disco, de onde saem `thread_id`, a geração, `pi_session_id` e `pi_session_file`;
- a Conversation: `load_dedicated_journey_conversation` (`main.rs:11313`) e `load_dedicated_pi_transcript` ou `inspect_dedicated_pi_transcript` (`main.rs:4947` e `4963`);
- se há turno rodando: `inspect_pi_invocations` (`main.rs:6865`) ou o próprio turn journal.

O Rust resolve tudo a partir da chave do assunto, então o caminho da sessão nunca sai da máquina. Dois cuidados:

- Todas essas funções tomam o trinco global `native_command_serialization::acquire()`, que é bloqueante. A Porta deve chamá-las dentro de `spawn_blocking`, como o app já faz, e um pedido do celular espera na mesma fila dos pedidos da janela.
- A Conversation da janela é a projeção do transcript feita no frontend (`projectPiBackedConversationSurface`), com segmentos de conversa. O formato `entries` da API precisa ser montado a partir das mesmas fontes, e a DS-004 deve comparar o resultado com o que a janela mostra.

## 6. O `axum` no runtime do Tauri convive com o app?

**Sim, pela compilação e por um servidor de prova; a prova dentro do app fica para o primeiro teste da DS-002.**

- O `tokio` do app (1.53.1) já liga `net`, `rt-multi-thread`, `sync` e `time` (`cargo tree -e features -i tokio`), que é o que o `axum` precisa. O `tauri::async_runtime` é esse mesmo runtime de várias threads.
- Experimento fora do repositório, em `/tmp`: `axum` 0.8 com `tokio` travado em 1.53.1. Ele compilou, serviu `GET /pocket/api/v1/subjects` com `200 OK` e JSON, e o `lsof` mostrou a escuta só em `127.0.0.1`. O handler chamou `spawn_blocking`, como a Porta fará.
- O `axum` 0.8 resolveu o `hyper` 1.13.1, e o `Cargo.lock` do app trava o `hyper` 1.11.0, que entra pelo `reqwest`. Acrescentar o `axum` vai atualizar o `hyper` no lockfile. É uma mudança de dependência visível na DS-002 e precisa da suíte inteira verde.

## Recomendação

**Repassar as escritas à janela, com uma admissão que recebe o assunto**, e não extrair a condução do turno para fora da janela. Motivos:

- O fechamento inteiro (journal, projeção, outbox, recuperação de turnos interrompidos) vive no frontend e é coberto por milhares de testes. Extraí-lo seria reescrever o coração do app.
- A metade de trás de `startPacket` já é independente do assunto selecionado. O trabalho novo se limita à metade da frente, e para o celular ela é menor.
- O turno enviado do celular aparece ao vivo na janela, que é quem o conduz.

Essa recomendação dependia da pergunta 3, que saiu favorável para turnos de até 5 minutos com a janela escondida. **O Navigator fechou o Estudo com esta recomendação em 2026-12-31.** O que resta de risco, o turno com mais de 5 minutos escondido, está registrado como risco aberto no CV-021.

Para uma prova rápida na DS-005, trocar a seleção da janela e enviar pode servir como passo descartável, mas não deve ser a forma final, porque mexe no que a pessoa vê no computador.

## Outros achados

- O Pocket fica, por ora, só no macOS: `backgroundThrottling` não existe no Windows e no Linux. Isso não foi decidido pelo Navigator e precisa ser.
- O comando de teste da política da máquina usa `PATH="/usr/local/bin:/usr/bin:/bin"`, sem `/usr/sbin`. Por isso `cv010Phase5Rollback.test.mjs` falha (4 testes), porque não acha o `lsof`. Com `/usr/sbin` no `PATH`, passa. A base do worktree, com esse ajuste, fica verde: 578 arquivos e 5078 testes passando, com 13 pulados.

## Protocolo da pergunta 3

Preparado:

- **Home de ensaio:** `~/Mirror Homes/cv021-pocket`, cópia do home de demonstração `mariana-paz`, com um `homeId` novo para não compartilhar estado com ele. Tem uma Journey (`my-mirror`), sem pasta de projeto, e 13 personas.
- **Ligação:** o app de desenvolvimento está ligado a esse home. A ligação anterior está guardada em `runtime-home.v2.json.before-cv021`, e a lista de Mirrors em `mirrors.v1.json.before-cv021`, ambas no diretório de dados do canal de desenvolvimento.
- **Sonda:** `probe/hidden-window-probe.mjs`, só de leitura. Ela mostra a linha do tempo das respostas do Pi, do turn journal e das mensagens na conversa do Mirror.

Rodada, na Journey `my-mirror` do app de desenvolvimento, com o computador na tomada e sem dormir sozinho:

| Caso | O que fazer logo depois de enviar | Mensagem |
|------|------------------------------------|----------|
| A, controle | Deixar a janela visível na frente | Rode no terminal `sleep 420` e, quando terminar, responda só: pronto A |
| B, escondida | Cmd+H no app de desenvolvimento | Rode no terminal `sleep 420` e, quando terminar, responda só: pronto B |
| C, minimizada | Cmd+M | Rode no terminal `sleep 420` e, quando terminar, responda só: pronto C |
| D, tela apagada | Apagar a tela (Ctrl+Shift+Eject, um canto ativo, ou `pmset displaysleepnow`) | Rode no terminal `sleep 420` e, quando terminar, responda só: pronto D |

Em cada caso, espere uns 9 minutos antes de voltar a mostrar a janela, e anote a hora em que ela voltou. Um caso por vez, porque o estado da janela vale para o app inteiro.

Leitura: o Pi escreve a resposta perto de 7 minutos depois do envio, com ou sem janela. Se o `updatedAt` do journal e a mensagem no Mirror vierem segundos depois da resposta do Pi, a janela conduziu o fechamento escondida. Se vierem perto da hora em que a janela voltou, ela foi suspensa. Se algum caso mostrar suspensão, repete-se esse caso com `"backgroundThrottling": "disabled"` numa mudança descartável da configuração de desenvolvimento.

## Resultados da pergunta 3

Horários em UTC, como a sonda os imprime; em horário local são três horas a menos.

| Caso | Envio | Pi respondeu | Journal `settled` | Mirror recebeu | Leitura da sonda | Resultado |
|------|-------|--------------|-------------------|----------------|------------------|-----------|
| B, escondida (Cmd+H) | 14:20:38 | 14:25:45 | 14:26:03 | 14:25:45 | 14:32:58 | **Fechou escondida, 18 s depois da resposta do Pi.** A janela ficou escondida de 14:20 até depois de 14:26. |
| C, minimizada (Cmd+M) | 14:38:15 | 14:43:23 | 14:43:39 | 14:43:23 | 14:47:13 | **Fechou minimizada, 16 s depois da resposta do Pi.** A janela ficou minimizada de 14:38 até a leitura da sonda, às 14:47. |

O login do Pi no home de ensaio foi feito antes do envio. Nas execuções anteriores de 14:13 e 14:14 ainda havia falha de login ("Not logged in"), e elas não entram no resultado.

A medição cobre 5 minutos de janela escondida (`sleep 300`). Se a suspensão só acontecer depois disso, este teste não a detecta.

| D, tela apagada, refeito com `caffeinate` (15:04:32) | 15:04:32 | 15:09:38 | 15:10:20 | 15:09:38 | 15:15:38 | **Fechou com a tela apagada, 41 s depois da resposta do Pi.** O log de energia não mostra sono entre 15:04 e 15:15 (12:04 e 12:15 locais). |

**Conclusão da pergunta 3, para janelas de até 5 minutos:** nos casos B, C e D (refeito), o turno fechou logo depois da resposta do Pi, com a janela escondida, minimizada ou a tela apagada. A suspensão da janela não apareceu nesse prazo. Ainda não foi medido um turno mais longo que 5 minutos com a janela escondida; se a suspensão existir, aparece depois desse prazo.

**Caso D, tela apagada, primeira tentativa: inválido.** O envio foi às 11:50:09 local (14:50:09 UTC). O comando `sleep 300` não terminou, e a resposta de falha só saiu às 12:00. O log de energia do macOS (`pmset -g log`) mostra que o sistema entrou em *Idle Sleep* às 11:51:37, 80 segundos depois de a tela apagar com `pmset displaysleepnow`, e acordou às 12:00:15. O que o teste mediu foi o sono do computador inteiro, não a janela. Os casos B e C não tiveram sono no log.

Para refazer o D, mantenha o computador acordado enquanto a tela está apagada, com `caffeinate -i -t 1200` num terminal, antes de apagar a tela. Isso impede o sono ocioso, mas não o sono forçado pelo usuário.
