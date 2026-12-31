[< CV-021.DS-001](index.md)

# Roteiro: a janela escondida fecha o turno?

Este roteiro responde só a pergunta 3 do Estudo. Os detalhes e a justificativa estão na [nota do Estudo](study-note.md). Siga os passos na ordem e não pule nenhum.

## Antes de começar

1. Confira que você está no worktree certo:

   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket
   ```

2. Confira que nenhum outro app de desenvolvimento está aberto. Só pode haver um `tauri:dev` por vez.

3. Deixe o computador na tomada e impeça que ele durma sozinho durante o teste (Ajustes do Sistema, Energia). A tela pode apagar, porque o caso D precisa disso.

## Passo 1: abrir o app de desenvolvimento

Se esta worktree ainda não tem o runtime do host (a pasta `.mirror-host/` é gerada e não vem com `npm ci`), gere-o uma vez:

```
node scripts/mirror_host_pin.mjs materialize
```

Depois, num terminal, rode:

```
cd ~/.cache/worktrees/cv-021-mirror-pocket && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
```

Espere a janela abrir. Ela deve mostrar o home `cv021-pocket`. Se mostrar outro home, pare e não envie nada: a ligação do app não está no lugar esperado.

## Passo 2: abrir a Journey de teste

Na janela, abra a Journey `my-mirror`. Ela é a única com conversa neste home de ensaio.

## Passo 3: rodar um caso

Os quatro casos são independentes. Faça um de cada vez, na ordem A, B, C, D. Entre um caso e o seguinte, espere o app terminar qualquer turno que tenha ficado rodando.

Para cada caso, siga estes sub-passos:

1. Anote a hora em que começa (por exemplo, `date`).
2. Prepare a janela conforme a tabela:

   | Caso | Como deixar a janela |
   |------|----------------------|
   | A, controle | Visível, na frente de tudo |
   | B, escondida | Esconda com Cmd+H |
   | C, minimizada | Minimize com Cmd+M |
   | D, tela apagada | Apague a tela do computador (`pmset displaysleepnow` no terminal, ou o atalho de bloqueio e desligamento de tela que você usa) |

3. Na janela (ou, nos casos B, C e D, volte a ela só se a janela estiver visível), envie esta mensagem na Journey `my-mirror`:

   ```
   Rode no terminal `sleep 420` e, quando terminar, responda só: pronto
   ```

   No caso B, C e D, envie antes de esconder a janela. Ela precisa estar visível no momento do envio.

4. Aplique o estado do caso (B, C ou D) logo depois de enviar.
5. Espere cerca de 9 minutos. Não toque no computador.
6. Traga a janela de volta (clique no Dock, ou desfaça o que fez no passo 2) e anote a hora exata em que ela voltou.
7. Espere o turno terminar na tela. Se ele não terminar em uns 2 minutos depois de a janela voltar, anote isso e siga para o passo 4.

## Passo 4: ler a sonda

Num terminal, rode:

```
node ~/.cache/worktrees/cv-021-mirror-pocket/docs/project/roadmap/cv-021-mirror-pocket/ds-001-study-the-engine-from-outside/probe/hidden-window-probe.mjs "$HOME/Mirror Homes/cv021-pocket" my-mirror
```

Ela imprime três listas: `piAnswers` (quando o Pi respondeu), `turnJournal` (quando o fechamento mudou de fase) e `mirrorAnswers` (quando a resposta chegou à conversa do Mirror).

Para cada caso, compare os horários:

- Se o `updatedAt` do journal e a resposta no Mirror vierem poucos segundos depois da resposta do Pi, a janela conduziu o fechamento escondida. Resultado: **não suspende**.
- Se vierem perto da hora em que você trouxe a janela de volta, a janela foi suspensa. Resultado: **suspende**.
- Se o turno nunca fechou, anote como **não fechou**.

Confira que o caso A serve de controle: nele, o fechamento deve acontecer logo depois da resposta do Pi.

## Passo 5: registrar o resultado

Anote, para cada caso, os três horários (resposta do Pi, fechamento e hora em que a janela voltou) e o resultado. Mande esses dados ao agente na próxima mensagem. Não edite a nota do Estudo por conta própria: ela é a fonte, e a conclusão entra nela depois que você ler os resultados.

## Se algum caso suspender

Não repita o teste com outra configuração sem avisar. Se a janela suspender, a próxima etapa é testar `backgroundThrottling: "disabled"` numa mudança descartável da configuração de desenvolvimento, e isso precisa da sua aprovação antes.

## Ao terminar

1. Feche o app de desenvolvimento (Cmd+Q na janela, ou Ctrl+C no terminal onde rodou o `tauri:dev`).
2. Confirme que nenhum processo ficou rodando, pois só pode haver um `tauri:dev` por vez.
3. Se você quiser devolver o app de desenvolvimento ao home anterior, diga ao agente. A ligação anterior está guardada em `runtime-home.v2.json.before-cv021`, no diretório de dados do canal de desenvolvimento.
