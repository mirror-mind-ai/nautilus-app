---
source: 08b33ee93dd3a223e5a5a60388623dd968165e6c92ae1b14b29d87ecf167d69c
---

[English](../../guide/personas.md) · Português

# Personas: conversar com uma e a sua mesa

## Como converso com uma persona?

Abra a aba **Personas** na barra lateral e escolha uma persona. O lugar dela abre em **Conversation**, a única conversa que essa persona mantém com você, separada de qualquer Journey. **Prompt** abre o prompt da persona, que você pode ler e editar. Uma persona que a conversa de uma Journey chama enquanto você fala ali é outra coisa: ela responde dentro daquela Journey e nunca ganha um lugar nem uma mesa próprios.

## O que é a mesa de uma persona?

Uma mesa é uma pasta comum no seu computador onde uma persona trabalha com você: os acordos dela com você, o seu diário, o seu dossiê do que ela sabe do seu território e o trabalho que ela faz. É o escritório permanente da persona, como a pasta de uma Journey é a da Journey. O turno de uma persona sempre roda na mesa dela, então uma persona sem mesa ainda não pode responder: o lugar dela mostra a tela de configuração no lugar da conversa.

## Como monto uma mesa?

Abra a persona. O lugar dela mostra **Set up** seguido do nome da persona e de "desk", com a pasta em que a mesa ficaria, qual regra a escolheu e o que há nela agora. Pressione **Start and set up**.

- **Onde ela fica.** Ao lado das outras mesas deste Mirror, quando elas estão numa só pasta, ou em `~/Mirror Personas`, quando este Mirror ainda não tem nenhuma, numa pasta com o nome da persona. **Use an existing folder** deixa você escolher outra. Uma pasta que já tem arquivos é aceita, e nada nela é substituído. Um link, um arquivo, o seu Mirror home e qualquer coisa dentro dele são recusados.
- **Idioma.** O idioma dos arquivos da mesa e das respostas do agente ali. Começa com o idioma com que uma nova Journey começa.
- **O que ela cria.** A pasta, com `agreements.md`, `journal.md`, `dossier.md` e um `work/` vazio, cada um escrito só quando ainda não existe. O Mirror registra a pasta como a mesa da persona e guarda o briefing da persona, a página que diz ao agente como a mesa funciona.
- **O que ela coloca.** Uma mensagem no composer, escrita para você ler, mudar e enviar. Nada é enviado por você. Quando você a envia, o agente preenche a mesa e escreve o resto do briefing. Dali em diante, todo turno com essa persona roda ali, com o briefing.

Se a mesa foi criada mas o briefing não pôde ser escrito, a tela diz isso, e pressionar **Start and set up** de novo termina o trabalho sem mudar o que já está lá.

## Como monto a mesa de novo?

Na aba Personas, clique com o botão direito na linha da persona (ou aperte a tecla de menu do teclado nela) e escolha **Set up desk again**. O app leva as duas seções que ele mantém no briefing da persona à versão atual, no idioma que o próprio briefing já nomeia, e coloca a mensagem de configuração no composer. A mensagem pode ser enviada quantas vezes você quiser: o agente compara a mesa com o que uma mesa montada guarda, acrescenta só o que falta e não muda mais nada, e diz isso quando nada faltava. A mensagem só é colocada num composer vazio, nunca sobre as suas palavras, e o app diz por quê quando não consegue.

## Onde a mesa fica guardada, e o que acontece quando apago a persona?

A mesa é uma pasta comum fora do seu Mirror home, então não está nos backups do home; faça o backup dela como de qualquer pasta. O Mirror guarda só o caminho dela, por Mirror home, então outro home ou uma build de teste nunca fica sabendo das suas mesas. Apagar uma persona remove do Mirror o briefing e o caminho registrado, e deixa no disco a pasta e tudo o que há nela; a confirmação diz isso, com o caminho da pasta.

## E se a pasta da mesa sumiu?

Se você mover ou apagar a pasta, o turno da persona não roda, e o lugar dela mostra a tela de configuração de novo, com a mesma pasta proposta, dizendo que a mesa não está lá. Escolha a pasta outra vez, ou pressione **Start and set up** para criá-la de novo.
