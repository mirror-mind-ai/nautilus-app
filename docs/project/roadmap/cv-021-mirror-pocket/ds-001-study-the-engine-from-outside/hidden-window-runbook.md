[< CV-021.DS-001](index.md)

# Roteiro: a janela escondida fecha o turno?

Este roteiro responde só a pergunta 3 do Estudo. A justificativa está na [nota do Estudo](study-note.md). Siga na ordem.

A ideia que encurta o teste: a sonda lê o estado do turno com a janela ainda escondida. Não é preciso trazer a janela de volta para saber se ela fechou o turno. Assim cada caso leva uns 5 minutos, e não 9, e o computador fica livre para outras coisas, menos a janela do app.

## Antes de começar

1. Confira que nenhum outro `tauri:dev` está aberto.
2. Deixe o computador na tomada. Para o caso D, rode `caffeinate -i -t 1200` num terminal, antes de apagar a tela: sem isso, o Mac dorme sozinho e o teste mede o sono do computador, não a tela.

## Passo 1: o app já está aberto no home `cv021-pocket`

Confira na janela que o home é `cv021-pocket`. Se não for, pare: a ligação do app não está no lugar esperado.

## Passo 2: um caso

Faça um caso de cada vez. A ordem é B, C, D. O caso A (janela visível) é só o controle, e você já sabe que ele fecha normalmente, então pode pular.

1. Na Journey `my-mirror`, com a janela visível, envie:

   ```
   Rode no terminal `sleep 300` e, quando terminar, responda só: pronto
   ```

2. Logo depois do envio, aplique o estado do caso:

   | Caso | Como deixar a janela |
   |------|----------------------|
   | B, escondida | Cmd+H |
   | C, minimizada | Cmd+M |
   | D, tela apagada | `caffeinate -i -t 1200` num terminal, depois `pmset displaysleepnow` |

3. Anote a hora do envio. Espere 6 minutos. Nesse tempo o Pi já terá respondido (o `sleep` dura 5 minutos).
4. Sem trazer a janela de volta, rode a sonda:

   ```
   node ~/.cache/worktrees/cv-021-mirror-pocket/docs/project/roadmap/cv-021-mirror-pocket/ds-001-study-the-engine-from-outside/probe/hidden-window-probe.mjs "$HOME/Mirror Homes/cv021-pocket" my-mirror
   ```

5. Na saída, compare o último `piAnswers` com o `updatedAt` do último registro de `turnJournal` e com o último `mirrorAnswers`:
   - Se a fase do journal e a resposta no Mirror vierem poucos segundos depois da resposta do Pi, com a janela ainda escondida, o turno fechou escondido. **Não suspende.**
   - Se não vierem, o turno está parado. Anote **não fechou** e siga.
6. Só depois da leitura, traga a janela de volta e anote o horário. Isso conta como registro, não como parte da medição.

## Passo 3: registro

Para cada caso, anote: hora do envio, hora da resposta do Pi, hora do fechamento (ou "não fechou") e resultado. Mande os dados na próxima mensagem. A conclusão vai para a nota do Estudo depois da leitura.

## Se algum caso não fechar

Não repita com outra configuração sem avisar. A próxima etapa, se for preciso, é testar `backgroundThrottling: "disabled"` numa mudança descartável, e isso depende da sua aprovação.

## Ao terminar

1. Feche o app de desenvolvimento.
2. Diga ao agente se quer devolver a ligação ao home anterior (`runtime-home.v2.json.before-cv021`).
