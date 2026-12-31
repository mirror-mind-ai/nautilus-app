[< CV-021](../index.md)

# CV-021.DS-002 - The Subject List

**Status:** ✅ Done 2026-12-31, validated by the Navigator on the phone (roteiro passos 1 a 8, and step 7 later): the list with running marks, the exposure through `tailscale serve` and its teardown. Not released; it travels with DS-003.

## Outcome

On the development channel, pointed at a test home, the phone opens the Mirror Pocket client and sees the Journeys and personas of that home, with a mark on those with a running turn. The route is `GET /pocket/api/v1/subjects`, returning `{ journeys: [{ id, name, running }], personas: [{ id, name, running }] }`. Only that route exists, and the server listens only on `127.0.0.1` on a fixed port recorded in this story once chosen.

## Acceptance

- The phone shows the list from the test home with running marks.
- A build of the user channel does not start the server (`RuntimeChannel::Development` only), checked by a test and by `lsof` on that port.
- The server refuses any address other than loopback.
- This story is not released alone; it travels with DS-003.

## Tests

Rust unit tests: serialisation of the list, refusal to start outside the development channel. Vitest: the list screen. As built: 12 tests in `pocket_door` (channel, loopback, list, files, a real server on a throwaway port) and 8 in `src/tests/cv021Ds002PocketSubjectList.test.tsx`.

## As Built

- **Port: `47615`**, on `127.0.0.1` only (`POCKET_DOOR_PORT` in `src-tauri/src/pocket_door.rs`). It was free on the development machine when chosen.
- **The Door** is `src-tauri/src/pocket_door.rs`, an `axum` 0.8 server started from the app's `setup` on the Tauri runtime. `door_address` gives an address for `RuntimeChannel::Development` only; the user and evaluation channels return before binding. A middleware answers only loopback peers (`403 loopback_only` otherwise), in addition to listening on loopback.
- **The list** reads what the window reads, without the window: the Journey tree from the home's `journey-registry.json` (flattened depth first, in the tree's order), the personas from `list_personas` (a persona with no name shows its id), and the running mark from the Pi process registry (an entry in open execution, matched by the subject key, so a persona's key never marks a Journey of the same id). Both reads take the app's command guard, off the async threads.
- **Errors** keep the handoff's shape `{ "error", "message" }`: `503 subjects_unavailable` when a read fails, `404 not_found` for any other route, `405` for a write to the list.
- **The Pocket** is its own Vite entry, `src/pocket/` with `vite.pocket.config.ts`, built by `npm run pocket:build` into `dist-pocket/` (ignored by Git). The desktop bundle does not change. On the Development channel the Door serves that build from the repository under `/pocket/`; without it, `/pocket/` answers `404 pocket_not_built` naming the command. How a release carries the build is left to DS-003, which is the first story that can ship.
- **New Rust dependencies:** `axum` 0.8 (`http1`, `tokio`, `json`, no default features) and `tokio` with `net`, `fs`, `rt`, the version already in the tree. The lockfile gained `axum`, `axum-core`, `matchit`, `httpdate`, `serde_path_to_error` and `tokio-macros`; `hyper` stayed at the locked version.
- The Pocket's words are in English, as the app's are; the Portuguese of the Pocket waits for the app's language setting to reach it.

## Validation (the Navigator)

Result on 2026-12-31: steps 1 to 8 passed. Step 7 (persona running mark) was not run at first, because the window offered no persona conversation at the time; the Navigator later ran it and it worked, so the story closes with no known gap.

Um passo por vez. Em cada passo, anote **passou**, **falhou** ou **não testado**, com o que você viu. Só o que está escrito como "Esperado" conta como passou.

### Antes de começar

1. Confirme que nenhum app de desenvolvimento do Nautilus está aberto: `pgrep -fl mirror-desktop` deve sair vazio.
2. No celular, ative o Tailscale e confirme que ele está na mesma rede privada do Mac.
3. Deixe o Mac na tomada e sem suspender durante o teste.

### Passo 1: gerar o build do Pocket

```
cd ~/.cache/worktrees/cv-021-mirror-pocket
npm run pocket:build
```

Esperado: a última linha mostra `built in` e existem `dist-pocket/index.html` e `dist-pocket/assets/`.

### Passo 2: abrir o app de desenvolvimento no home de ensaio

```
cd ~/.cache/worktrees/cv-021-mirror-pocket && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
```

Esperado: a janela do Nautilus abre e mostra a Journey "Meu Mirror". Se a janela mostrar outro home, pare e não siga: o teste só vale no home `cv021-pocket`.

### Passo 3: a Porta responde só no Mac

No terminal, em outra aba:

```
curl -s -w "\nHTTP %{http_code}\n" http://127.0.0.1:47615/pocket/api/v1/subjects
lsof -nP -iTCP:47615 -sTCP:LISTEN
curl -s -m 3 http://$(ipconfig getifaddr en0):47615/pocket/api/v1/subjects; echo "exit $?"
```

Esperado:
- A primeira resposta tem `HTTP 200`, com `"id":"my-mirror"` em `journeys` e 13 itens em `personas`, todos com `"running":false`.
- O `lsof` mostra uma linha do processo `mirror-de` escutando em `127.0.0.1:47615`, e nenhuma em `*` ou no IP da rede local.
- A última linha mostra `exit 7` (conexão recusada pelo endereço da rede local).

### Passo 4: expor a Porta na rede privada

Antes, veja o que já está exposto:

```
tailscale serve status
```

Anote a saída. Depois, em outra aba, deixe o terminal preso com:

```
tailscale serve 47615
```

Esperado: o terminal mostra uma URL `https://<nome-do-mac>.<rede>.ts.net`. Anote essa URL. Não feche este terminal até o passo 8.

### Passo 5: abrir a lista no celular

No navegador do celular, digite a URL do passo 4 seguida de `/pocket/`. Exemplo: `https://<nome-do-mac>.<rede>.ts.net/pocket/`.

Esperado:
- A página "Mirror Pocket" mostra a seção **Journeys** com "Meu Mirror" e a seção **Personas** com 13 itens, do primeiro ao último em ordem: Coach, Designer, Doctor, Engineer, Financial, Mirror Guide, Prompt Engineer, Researcher, Strategist, Teacher, Therapist, Thinker, Writer.
- Nenhum item tem a marca "Running".

Se aparecer "The computer did not answer", confira se o celular está no Tailscale e se o terminal do passo 4 ainda está aberto.

### Passo 6: a marca de turno ativo

1. Na janela do Nautilus, abra a Journey "Meu Mirror" e envie:

   ```
   Rode no terminal `sleep 120` e, quando terminar, responda só: pronto
   ```

2. No celular, troque de app ou bloqueie e desbloqueie a tela, e volte ao Mirror Pocket.

   Esperado: "Meu Mirror" mostra a marca "Running".

3. Espere a resposta "pronto" aparecer na janela (cerca de 2 minutos). No celular, troque de app e volte.

   Esperado: a marca "Running" sumiu de "Meu Mirror".

A lista só se atualiza quando a página volta a ficar visível. Se a marca não aparecer no passo 6.2, recarregue a página do celular antes de dizer que falhou, e anote que precisou recarregar.

### Passo 7: a marca numa persona (se houver como)

Se a janela permitir uma conversa com uma persona, repita o passo 6 nela e confira a marca na seção **Personas**. Se não houver como abrir uma conversa de persona, marque este passo como **não testado**.

### Passo 8: encerrar a exposição

1. No Mac, pare o `tailscale serve` com Ctrl+C.
2. Rode `tailscale serve status` e compare com a saída do passo 4. Se havia algo exposto antes, deve continuar igual. Não use `tailscale serve reset` sem comparar, porque ele apaga toda a configuração do serve.
3. No celular, recarregue a URL do passo 4. Esperado: a página não carrega.
4. Feche o app do Nautilus com Cmd+Q. Depois rode `lsof -nP -iTCP:47615 -sTCP:LISTEN`. Esperado: saída vazia.

### Passo 9: o que relatar

Mande, por passo, o resultado (passou, falhou ou não testado). Se algum falhar, copie a saída do terminal do passo 2 e o que apareceu no celular. Com isso, decido se a DS-002 está:

- **Pronta**, se os passos 3, 5 e 6 passaram.
- **Pronta com riscos**, se passaram os passos 3, 5 e 6, mas o 4, o 7 ou o 8 ficaram como "não testado" ou com observação.
- **Não pronta**, se qualquer um de 3, 5 ou 6 falhou.

## Manual

No change to what a person sees in a user build. The manual is not touched by this story.
