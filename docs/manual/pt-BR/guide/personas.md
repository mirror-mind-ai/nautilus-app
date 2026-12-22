---
source: 75b9f05556764c33bb2337980b0b659abdba1431cdabaea3668b2ff765fac671
---

[English](../../guide/personas.md) · Português

# Personas: conversar com uma e a sua mesa

## Como converso com uma persona?

Abra a aba **Personas** na barra lateral e escolha uma persona. O lugar dela abre em **Conversation**, a única conversa que essa persona mantém com você, separada de qualquer Journey. Com a Field Chamber ligada (Settings, **Chambers**), **Desk**, **Journal**, **Memory** e **Briefing** ficam ao lado dela, onde uma Journey mostra Field, Canvas, Memory e Briefing; ao voltar a uma persona com o app aberto, você encontra a vista em que a deixou. Com a câmara desligada, o lugar mostra só a conversa. A **Memory** de uma persona diz que vem em breve: ali vai aparecer o que o Mirror aprende com essa persona, em qualquer Journey. Uma persona que a conversa de uma Journey chama enquanto você fala ali é outra coisa: ela responde dentro daquela Journey e nunca ganha um lugar nem uma mesa próprios. O nome dela ao lado de uma resposta abre a persona num diálogo, para você continuar na Journey.

## Onde mudo o prompt, o nome ou a mesa de uma persona?

No lugar dela. **Prompt** guarda só o prompt. **Settings** guarda a imagem, o nome, a descrição e as palavras-chave pelas quais o Mirror escolhe a persona, a pasta da mesa com **Open desk folder** e **Set up desk again**, o briefing que o agente escreveu (para ler, não para editar) e **Delete persona**, que mantém a pasta. A imagem é guardada na hora; o prompt, e o nome, a descrição e as palavras-chave juntos, são guardados com **Save**. Uma mudança ainda não salva fica enquanto você olha outra vista, e a aba dela mostra um ponto; sair do app a descarta. Se a persona foi mudada em outro lugar nesse meio-tempo, o salvamento é recusado e **Read again** mostra a mudança antes de você salvar a sua.

## O que é a mesa de uma persona?

Uma mesa é uma pasta comum no seu computador onde uma persona trabalha com você: os acordos dela com você, o seu diário, o seu dossiê do que ela sabe do seu território e o trabalho que ela faz. É o escritório permanente da persona, como a pasta de uma Journey é a da Journey. O turno de uma persona sempre roda na mesa dela, então uma persona sem mesa ainda não pode responder: o lugar dela mostra a tela de configuração no lugar da conversa.

Escolha **Desk** no lugar dela para ver os arquivos da mesa como o **Field** de uma Journey mostra a pasta dela: a árvore, a prévia, abrir um arquivo ou a pasta dele, copiar um caminho e levar um arquivo ao composer. Um link que a persona escreve para um arquivo da mesa o abre ali. Sem mesa ainda, ou com uma mesa que sumiu, a Desk diz isso e leva à configuração.

## O que é o diário de uma persona?

É o registro próprio da persona de onde ela esteve com você, guardado em `journal.md` na mesa dela e escrito pela própria persona ao fim de um turno em que algo valeu ser contado. Abra a persona e escolha **Journal**: a vista mostra o arquivo como foi escrito, com a última vez em que mudou, e o lê de novo quando termina um turno com a persona; o ↻ dela o lê na hora, e o link da pasta sob o nome da persona mostra a mesa no gerenciador de arquivos. A vista não o edita: para mudá-lo, peça à persona. Não é o seu próprio diário no Mirror.

## Como monto uma mesa?

Abra a persona. O lugar dela mostra **Set up** seguido do nome da persona e de "desk", com a pasta em que a mesa ficaria, qual regra a escolheu e o que há nela agora. Pressione **Start and set up**.

- **Onde ela fica.** Ao lado das outras mesas deste Mirror, quando elas estão numa só pasta, ou em `~/Mirror Personas`, quando este Mirror ainda não tem nenhuma, numa pasta com o nome da persona. **Use an existing folder** deixa você escolher outra. Uma pasta que já tem arquivos é aceita, e nada nela é substituído. Um link, um arquivo, o seu Mirror home e qualquer coisa dentro dele são recusados.
- **Idioma.** O idioma dos arquivos da mesa e das respostas do agente ali. Começa com o idioma com que uma nova Journey começa.
- **O que ela cria.** A pasta, com `agreements.md`, `journal.md`, `dossier.md` e um `work/` vazio, cada um escrito só quando ainda não existe. O Mirror registra a pasta como a mesa da persona e guarda o briefing da persona, a página que diz ao agente como a mesa funciona.
- **O que ela coloca.** Uma mensagem no composer, escrita para você ler, mudar e enviar. Nada é enviado por você. Quando você a envia, o agente preenche a mesa e escreve o resto do briefing. Dali em diante, todo turno com essa persona roda ali, com o briefing.

Se a mesa foi criada mas o briefing não pôde ser escrito, a tela diz isso, e pressionar **Start and set up** de novo termina o trabalho sem mudar o que já está lá.

## Como monto a mesa de novo?

Em **Settings** da persona, aperte **Set up desk again**, ou na aba Personas clique com o botão direito na linha da persona (ou aperte a tecla de menu do teclado nela) e escolha ali. O app leva as duas seções que ele mantém no briefing da persona à versão atual, no idioma que o próprio briefing já nomeia, e coloca a mensagem de configuração no composer. A mensagem pode ser enviada quantas vezes você quiser: o agente compara a mesa com o que uma mesa montada guarda, acrescenta só o que falta e não muda mais nada, e diz isso quando nada faltava. A mensagem só é colocada num composer vazio, nunca sobre as suas palavras, e o app diz por quê quando não consegue.

## Onde a mesa fica guardada, e o que acontece quando apago a persona?

A mesa é uma pasta comum fora do seu Mirror home, então não está nos backups do home; faça o backup dela como de qualquer pasta. O Mirror guarda só o caminho dela, por Mirror home, então outro home ou uma build de teste nunca fica sabendo das suas mesas. Apagar uma persona remove do Mirror o briefing e o caminho registrado, e deixa no disco a pasta e tudo o que há nela; a confirmação diz isso, com o caminho da pasta.

## E se a pasta da mesa sumiu?

Se você mover ou apagar a pasta, o turno da persona não roda, e o lugar dela mostra a tela de configuração de novo, com a mesma pasta proposta, dizendo que a mesa não está lá. Escolha a pasta outra vez, ou pressione **Start and set up** para criá-la de novo.

## O que uma persona sabe das minhas Journeys?

Na sua mesa, uma persona enxerga as Journeys que você tem em movimento: o nome de cada uma, o estágio e uma linha do que ela é, como os briefings das suas próprias Journeys dizem, desenhadas como a sua árvore. Ela enxerga todas, seja qual for a persona, e nada mais delas: nem as conversas, nem os arquivos, nem os briefings. Quando uma Journey muda, a persona vê a mudança no turno seguinte. Quando você traz algo que não pertence a nenhuma delas, ela diz isso e propõe criar uma, ou pergunta onde aquilo se encaixa.

## Para onde vai o que uma persona aprende?

Como numa Journey, o Mirror aprende com a conversa de uma persona depois que ela fica meia hora quieta. O que ele aprende sobre uma das suas Journeys vai para essa Journey, e você o encontra na vista **Memory** da Journey, com o nome da persona; **Open the conversation** leva você de volta ao lugar da persona. O que não diz respeito a nenhuma das suas Journeys fica com a persona, no Mirror, e não aparece em nenhuma Journey.
