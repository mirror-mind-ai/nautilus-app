---
source: 36193bf1a3362add250d25ce27ee7eb62ff32f60f9e735ee4d8058fb488f3ce8
---

[English](../../guide/journeys-and-conversations.md) · Português

# Journeys e conversas

Uma Journey é o lugar onde o seu trabalho vive. Uma conversa é um fio de diálogo com o agente dentro dela. Este capítulo diz como as duas se relacionam, como o Activity mostra o fim de um turno, o que uma compactação faz, o que o cabeçalho mostra e o que o app lembra.

## Qual é a diferença entre uma Journey e uma conversa?

Uma Journey é a parte durável: ela guarda o seu trabalho e o contexto do seu Mirror sobre ele, e permanece quando uma conversa termina. Toda Journey tem uma conversa própria e pode ter outras, que você escolhe ou cria de dentro dela. Uma conversa pertence a uma Journey; a Journey não pertence a uma conversa.

Toda Journey tem também o seu próprio Field, o Journey Field (veja [O Journey Field](the-journey-field.md)): o lugar onde o agente lê e cria arquivos. Todas as conversas de uma Journey usam esse mesmo Field.

Uma conversa antiga que o app lista não é executável só por estar listada. Ela volta a rodar apenas quando você a retoma, por um passo explícito que o app confere.

As três altitudes, operational, tactical e strategic, são três vistas da mesma Journey, e não três Journeys.

## Com o que um Mirror novo começa?

Com uma Journey, **Meu Mirror** (**My Mirror** num Mirror criado em inglês). É o lugar para perguntar ao Mirror sobre o Mirror: o que é uma Journey, como criar a sua primeira Journey e como configurar ou mudar o que o seu Mirror guarda, no primeiro dia e em qualquer dia depois.

O Nautilus pede ao Mirror Core que crie o Mirror no idioma das Journeys novas, que segue o idioma do sistema até você escolher um em Settings, You. O Core tem textos próprios em inglês e em português do Brasil; qualquer outro idioma recebe os em inglês.

Na primeira vez que você abre o Meu Mirror, ele pergunta **Vamos Começar?** (**Ready to start?** em inglês), diz onde você está e o que o botão vai fazer, e mostra um único botão, **Comece agora** (**Start now** em inglês). Ao apertá-lo, a conversa da Journey começa e uma mensagem curta é enviada na hora: os outros botões de início colocam a mensagem deles para você ler, mudar e enviar, e este não, porque é a primeira coisa que faz quem acabou de chegar. A resposta diz o que é o Mirror e como ele pode ajudar você, se oferece para tirar as suas dúvidas e guiar você pelo app, e termina sugerindo o seu primeiro passo, criar uma primeira Journey, e toda resposta depois dela termina com o que você poderia escrever em seguida, em palavras simples. Quando chega a hora, ela guia você pelo próprio **+ New Journey** do app, na aba Journeys, em vez de criar a Journey ela mesma, e uma Journey que você cria com o Meu Mirror selecionado não fica dentro dele. Um Mirror que você cria abre na aba Journeys.

Até essa conversa começar, a janela mostra só essa tela: a barra lateral fica escondida, para que nada mais peça atenção antes do primeiro passo. Ao lado do botão, **Pular** (**Skip** em inglês) começa a conversa sem enviar mensagem nenhuma, para quem já conhece o Mirror; a linha embaixo dele diz isso, e o Mirror Guide continua à mão com `@mirror-guide`. **Settings**, entre os controles no alto à direita, continua ao alcance, e com ele a troca para outro Mirror. Quando a conversa começa, por qualquer um dos botões, a barra lateral aparece e não se esconde mais. Se o começo não se completa, a tela volta com o botão para tentar de novo. O app não guarda nada para isso: a tela aparece enquanto o Meu Mirror é a única Journey do Mirror e a conversa dele não começou, então um Mirror que você adotou ou já usou abre como sempre.

O Meu Mirror não é configurado e não tem uma pasta própria: a conversa dele não precisa de nenhum dos dois. A linha **Working in** dele mostra a pasta em que o agente trabalha, `~/Mirror Journeys/<mirror>/my-mirror`, em que `<mirror>` é o nome da pasta do seu Mirror, a mesma regra de toda Journey sem pasta própria. Clicar nela cria essa pasta, se nenhum turno a criou ainda, e a abre.

Quando um turno termina, o app lê de novo a lista de Journeys, e uma Journey que o agente criou numa conversa aparece sem **Reload Journey tree**.

Um Mirror criado antes disso mantém as Journeys como estavam e não ganha o Meu Mirror.

## Como eu crio uma Journey, e o que o formulário pede?

Na aba Journeys da barra lateral, aperte **+ New Journey**, acima da árvore. O mesmo formulário abre por **Create Journey…** no menu da aba Journeys (clique com o botão direito na aba) e por **Create a Journey** enquanto você não tem nenhuma. O formulário, **Create Journey**, cobre a janela até você criar a Journey ou cancelar. Ele pede duas coisas:

- **Name**: como a Journey se chama.
- **Description**: o que a Journey é, em pelo menos 20 caracteres.

O resto já vem escolhido, em **More options**, fechado até você abrir:

- **Slug**: o id da Journey no Mirror, proposto a partir do nome até você mudá-lo por conta própria; de três a oitenta letras minúsculas, dígitos e hifens, começando e terminando com letra ou dígito. As conversas, memórias e tarefas dela ficam guardadas sob ele, então ele não pode ser mudado depois. Quando o slug não serve, **More options** abre para mostrá-lo.
- **Language**: o idioma dos arquivos iniciais e das seções do briefing que o app escreve, e aquele em que o agente é orientado a trabalhar. Começa como o idioma das Journeys novas, de Settings, You.
- **Parent**: **Root**, ou a Journey sob a qual ela fica. Aberto pela aba Journeys, começa como a Journey selecionada, exceto o Meu Mirror, que nunca é proposto.
- **Folder**: **Create a folder for me**, que mostra onde a pasta vai ficar, ou **Use an existing folder**, com **Choose…**. A pasta que o app cria fica dentro da pasta da Journey mãe; para uma Journey na raiz, dentro da pasta que as suas outras Journeys da raiz compartilham, ou então em `~/Mirror Journeys/<mirror>/<slug>`, onde `<mirror>` é o nome da pasta do seu Mirror.

Quando o agente sugere um nome, um slug e uma descrição, ele também escreve na resposta um link, **Criar esta Journey**. Ao apertá-lo, este formulário abre com esses três campos já preenchidos, e nada precisa ser copiado da conversa; nada é criado até você apertar **Create Journey**.

**Create Journey** cria a Journey. O app seleciona a Journey nova e diz "Setting up the Journey…" enquanto cria a pasta e grava o working agreement dela, e então oferece **Start and set up**.

Essa primeira tela, de título **New Journey**, com **Set up** e o nome da Journey embaixo, diz numa frase o que configurar faz: o agente escreve o briefing da Journey e um mapa da pasta dela, para saber para que ela serve e onde está o seu trabalho. Ela oferece **Start and set up** e, ao lado, **Start without setting up**. **Start and set up** abre a conversa com a mensagem de configuração no composer, sob uma linha que diz o que a mensagem é, uma estrutura de memória que o agente constrói, e que recomenda enviá-la como está; nada é enviado até você enviar. As frases seguem o idioma da Journey; os botões ficam em inglês.

Enquanto a conversa está vazia e o briefing não está completo, como depois de **Start without setting up**, a tela pergunta o que você quer fazer na Journey e oferece **Set up this Journey**, que coloca a mesma mensagem de configuração, e espera enquanto o composer guarda as suas palavras. Quando o briefing está completo, uma conversa vazia pergunta "O que você quer fazer nesta conversa?" e diz que ela está no âmbito da Journey e herda o briefing e o campo de arquivos dela. A conversa de uma persona pergunta o mesmo e diz que é com a persona e herda a mesa dela. Em nenhuma delas há botões com primeiras mensagens.

## No Activity, uma Journey mostra "turn ended", mas eu estava trabalhando numa conversa. Qual delas terminou?

A conversa. Desde a alpha.38, quando um turno roda ou termina dentro de uma conversa de uma Journey, a barra deslizante, o glifo de trabalho e a marca de fim ficam na linha da própria conversa, sob a Journey. A linha da Journey guarda só um sinal discreto, que indica que o trabalho terminou numa conversa, para que você não seja levado a clicar na Journey quando o que terminou foi uma das conversas dela.

Um turno que pertence à conversa própria da Journey mantém a marca na linha da Journey. A linha da Journey ainda pode ficar no grupo **Need you** enquanto uma conversa sob ela precisa de você, de modo que as duas linhas continuam juntas.

## No Activity, o que significam a forma do ícone e a linha sob o nome?

O ícone de uma Journey é um quadrado arredondado, no Activity e na coluna recolhida. A linha sob o nome começa com uma pequena seta
ondulada. Quando a linha não tem nada a fazer nem nada esperando, ela diz o que o último turno fez, em poucas palavras que o modelo
próprio do app escreveu a partir da resposta final do agente, no idioma da Journey. Sem essa linha (sem chave do OpenRouter, com o
ajuste desligado, ou com um turno mais novo ainda sem ela) é o título da conversa em que o último turno foi enviado, quando o app o
conhece, e senão onde a Journey está. Um turno que falhou ou foi interrompido mantém a sua frase.

Na lista de conversas de uma Journey, a linha sob cada título diz o mesmo do último turno daquela conversa. Sem essa linha ela fica
vazia, e uma conversa ainda sem mensagem diz **Not started**.

## Posso compactar uma conversa enquanto outra trabalha?

Sim, desde a alpha.30. Uma compactação prende apenas a sua própria conversa: ela exclui um turno e outra compactação dessa mesma conversa, e nada do que uma conversa irmã da Journey faz. Duas conversas de uma Journey, ou de duas Journeys, podem compactar ao mesmo tempo.

Quando você inicia uma compactação à mão, a barra lateral vai para o Activity (uma barra lateral recolhida continua recolhida), e o aviso dela aparece na conversa própria da Journey. Uma Journey com três turnos rodando ainda desabilita **Compact now** numa quarta conversa.

## Por que o título da conversa aparece como manchete da Journey?

Desde a alpha.38, quando uma conversa está aberta, mesmo antes de ter qualquer mensagem, o título dela é a manchete do cabeçalho da Journey ativa, a linha mais forte da tela, com o status do agente ao lado. O nome da Journey, com a sua pasta, desce para uma linha pequena acima dele, e você continua vendo em que Journey está. Com a conversa própria da Journey aberta, o nome da Journey é a manchete, como antes.

## O Nautilus lembra onde eu estava em cada Journey?

Sim, desde a alpha.35, para cada Journey: as pastas abertas da árvore do Journey Field, o arquivo mostrado, se a pré-visualização estava expandida, a aba (Conversation, Field, Canvas e as outras) e a altitude. Sair da aba ou da Journey e voltar reencontra o lugar, e o que fica lembrado sobrevive ao fechamento do app, inclusive ao fechá-lo pelo X da janela.

Duas coisas não são lembradas: o histórico de voltar e avançar do Journey Field, e o ponto em que você estava lendo dentro de uma conversa. Voltar a uma Journey leva a conversa ao fim; guardar o ponto em que você lia é um pedido que o projeto registrou e não construiu.
