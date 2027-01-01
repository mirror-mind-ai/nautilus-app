---
source: 552a197ca59dea2f0f230b2001885494909f93cc0c1de7e2843bd648c95ef926
---

[English](../../guide/settings.md) · Português

# Settings: provedores, voz, imagens e idioma

## Onde abro o Settings?

Na engrenagem no alto à direita da janela, ao lado da busca, dos turnos, do menu da Journey e do seu nome. Ela ficava na barra lateral e não está mais lá, então é a mesma em todo estado, inclusive na primeira tela de um Mirror novo, em que a barra lateral fica escondida.

## O que o meu nome no Settings muda, e como o meu Mirror me chama?

O nome que você dá no primeiro uso, "What should your Mirror call you?", faz duas coisas. Ele vira **Name** no Settings, **You**, que o Nautilus mostra nos seus turnos e no cabeçalho, e é gravado na identidade de usuário do seu Mirror no lugar do nome de usuário que o Mirror colocou primeiro, de modo que o agente diz o seu nome e não o da pasta. Mudar **Name** no Settings depois muda o que o Nautilus mostra e mais nada: o agente conhece você pela sua identidade, no Mirror, e você pede a ele que a mude. Um Mirror que já existia mantém o nome escrito no Settings, e nada é sobrescrito. Se o Mirror não pôde ser avisado do seu nome quando foi criado, o Settings ainda o mostra, e o agente continua lendo o nome da pasta até você pedir que mude a identidade.

## Como conecto um provedor de modelo, e onde fica a minha chave?

Em Settings, na aba **Models**, em **Model providers**, escolha um provedor em **Connect another provider**.

- **Claude:** escolha Claude Code e aperte **Connect**. O Nautilus instala uma cópia própria do Claude Code na pasta dele (cerca de 135 MB) e usa o login do Claude que já existe neste computador; o seu próprio Claude Code, os plugins e os hooks dele ficam intactos. Se você não estiver autenticado, **Sign in** aparece ao lado. **Sign out** desloga você neste computador, no Nautilus e no Claude Code de um terminal, igualmente.
- **Outros provedores:** aperte **Sign in** ou **Use an API key**, conforme o que o provedor oferece. **Disconnect** o remove.

À parte, na aba **Mirror**, **Mirror's context · OpenRouter** recebe uma chave do OpenRouter: antes de o modelo responder, o seu Mirror a usa para encontrar o que importa na sua identidade, nas suas Journeys e nas suas memórias. **Check and keep** a salva; **Test**, **Replace** e **Remove** a administram depois. Você cria uma chave em openrouter.ai/keys.

Abaixo dela, **The app's own model · OpenRouter** é o modelo que o app chama por conta própria, com essa mesma chave, para o que as suas próprias telas precisam: hoje, a linha curta que diz o que o último turno fez, sob um nome no Activity e sob cada conversa na lista de uma Journey. **Write a line for each finished turn** liga ou desliga (vem ligado), e **Model** recebe o id de um modelo do OpenRouter, por padrão `deepseek/deepseek-v4-flash`; **Save model** o guarda, e **Use** devolve o padrão. Ele envia só a resposta final do agente, e o custo entra na conta da chave. Sem chave guardada, ou desligado, nada é enviado e o Activity mostra o título da conversa, como antes.

Toda credencial fica no seu computador, e onde depende de quem a guarda:

- Um login ou uma chave de API de um provedor é guardado pelo Pi, o motor do agente, no arquivo próprio dele, `~/.pi/agent/auth.json`, na sua pasta pessoal, que qualquer Pi que você rode por conta própria compartilha. Ele não fica na pasta do app.
- A chave do OpenRouter fica na pasta do app, num arquivo que só você pode ler, e nunca é mostrada de novo.
- Um login do Claude é guardado pelo Claude Code; o Nautilus só pergunta a ele se você está logado.

O Nautilus não guarda nenhuma outra cópia. Os seus prompts, o contexto do seu Mirror e as respostas viajam entre o seu computador e o provedor que você escolheu, e não pela publicadora do app.

## Como funciona o ditado por voz, e o áudio sai da minha máquina?

Aperte o microfone no composer. Na primeira vez, o Nautilus pergunta se deve instalar a transcrição local: ele baixa um pequeno motor de fala para texto (`whisper.cpp`) e um modelo, cerca de 100 MB, do host de atualização da publicadora do app, confere as somas de verificação e os guarda na pasta de dados do app. Instalar não liga o microfone. Depois disso, cada gravação só começa quando você aperta o microfone, e o sistema pede permissão para o microfone.

O áudio é transcrito no seu computador e não vai a nenhum serviço. Ele fica na memória e num arquivo temporário, apagado depois de cada transcrição. O texto é acrescentado ao que você estava escrevendo, para você ler e editar; enviar é sempre decisão sua, e o ditado nunca inicia um turno sozinho. O componente e o modelo de fala são administrados, e removidos, na aba **Sound & Voice** de Settings.

A voz é oferecida no macOS com chip Intel e no Windows. A build do macOS para chip Apple (desde a alpha.36) e a build para Linux ainda não têm componente de voz; acrescentá-lo está planejado e não foi construído.

## Posso dar a uma Journey uma imagem própria? Existe limite?

Sim. Abra **Edit Journey…** no menu da Journey e, em **Journey appearance**, escolha um dos ícones ou **Choose custom image…**. Não há limite para o número de Journeys que podem ter uma imagem própria (desde a alpha.29). Cada imagem precisa ser PNG, JPEG ou WebP de no máximo 5 MiB; ela é salva como um PNG quadrado privado de 512 px, de no máximo 2 MiB.

Quando a pasta da Journey guarda o ícone que a configuração pediu ao agente que desenhasse, `icon.png` na raiz da pasta, o mesmo lugar mostra também **Use the Journey's icon**. Ele toma esse arquivo como a imagem da Journey, preparado como um arquivo que você escolhe seria, e deixa o arquivo na pasta como está. Ele só substitui uma imagem que a Journey já tem porque você o apertou. A mensagem de configuração pede ao agente que lhe fale desse botão quando o ícone estiver desenhado.

## Em que idioma o app escreve as mensagens iniciais e os prompts do canvas de uma Journey?

No idioma da Journey, desde a alpha.38. O idioma é escolhido no formulário da Journey (**Language**, ao criá-la ou em **Edit Journey…**). O Nautilus escreve os próprios textos em inglês e em português do Brasil: uma Journey em português do Brasil os recebe em português, e uma Journey em outro idioma os recebe em inglês, com o idioma dela nomeado para o agente. Os rótulos das mensagens iniciais ficam em inglês, exceto **Comece agora**, o único botão da primeira Journey de um Mirror novo, que também é escrito no idioma (veja [Journeys e conversas](journeys-and-conversations.md)).

Uma Journey criada antes disso, ou em outro aparelho, pode não ter idioma guardado pelo app; o formulário dela então diz isso e deixa o briefing como está.

## O que é uma câmara?

Journeys e personas são para onde você vai; uma câmara é o que você vê lá, um conjunto de vistas que o app fez crescer ao lado da conversa. Existe uma, a **Field Chamber**. Numa Journey ela reúne **Field**, os arquivos da pasta dela; **Canvas**, o desenho que o agente dela mantém; **Memory**, o que o Mirror guardou dela; e **Briefing**, o texto que o agente lê a cada turno. Numa persona ela reúne **Desk**, os arquivos da mesa dela; **Journal**, o registro dela própria de por onde andou com você; **Canvas**, enquanto a mesa dela mantiver um dos projetos em andamento; **Memory**, que diz que vem em breve; e **Briefing**.

Ligue ou desligue a câmara em Settings, na aba **Chambers**. Ela começa desligada: assim, cada Journey e cada persona mostra só a sua conversa.

## Posso ler o meu Mirror pelo celular?

O **Mirror Pocket** está no app do macOS, numa aba **Pocket** do Settings; o Windows e o Linux não o têm. Ele deixa um celular listar as Journeys e as personas do Mirror ligado, ver qual delas tem um turno rodando e ler as Conversations delas, e deixa um celular que você autorizou a escrever enviar uma mensagem, por uma rede privada que você mesmo configura: o app não roda nenhum comando de rede e escuta só neste computador.

A Porta para o celular começa desligada a cada abertura do app. **Allow access from the phone** liga e desliga; desligada, nada escuta. Em **Name in your private network**, cole o endereço que a sua rede privada imprimiu quando você compartilhou com ela a Porta do computador: a Porta só responde sob esse nome e o endereço do próprio computador. **Turn off by itself** fecha a Porta depois de 15 minutos, 1 hora ou 4 horas; vem desligado e vale a partir da próxima vez que você ligar a Porta. A Porta usa uma porta deste computador, então só um Nautilus (este ou uma build de desenvolvimento) consegue mantê-la aberta por vez.

Para parear um celular, ligue a Porta e escolha **Get a code**. O código tem oito caracteres, serve uma vez e vence em cinco minutos. O celular o troca por uma chave própria, que o app guarda só como impressão digital, na pasta de dados dele e separada para cada Mirror, nunca no home do Mirror; assim, um celular pareado com um Mirror não lê outro. Depois de cinco tentativas erradas, a Porta recusa novas tentativas por quinze minutos. **Paired devices** lista os celulares deste Mirror com o último uso. Um celular começa só lendo; **Allow writing…** pergunta antes de deixá-lo enviar mensagens ao agente, e **Make read-only** desfaz isso. **Revoke** remove um celular na hora, e um pareamento termina sozinho depois de 30 dias. **Requests** lista os últimos pedidos que a Porta respondeu, com hora, celular, pedido e resposta, nunca o que eles levavam; a lista se apaga quando o app fecha.

No celular, abra no navegador o endereço da Porta. Um celular ainda não pareado mostra **Pair this phone**: digite o código, mantenha ou troque o nome pelo qual o computador vai listá-lo e escolha **Pair**. O celular guarda a chave no navegador, só para aquele endereço, e a envia em cada pedido, nunca no endereço; a próxima visita já abre na lista. Se o celular for revogado, se o pareamento vencer ou se o app for ligado a outro Mirror, o celular esquece a chave e pede um código novo, dizendo por quê. Um navegador que se recusa a guardar qualquer coisa, como uma aba privada, guarda a chave só durante aquela visita.

O celular abre em **Activity**: as Journeys e as personas que tiveram um turno, a mais recente primeiro, cada uma com a sua imagem, o seu nome, a frase que o app escreveu para o último turno dela e quando esse turno foi. Um subject com turno rodando diz **working…** no lugar da frase. A barra de baixo troca para **Journeys**, na ordem da janela, e **Personas**, por nome; o campo no topo acha um subject pelo nome na seção aberta, no próprio celular. As imagens são as que a janela mostra: a imagem de uma persona, a imagem própria de uma Journey ou o ícone dela, e a sua foto de Settings; um subject sem imagem mostra o ◇ da persona na cor dela, ou a inicial da Journey. Elas são buscadas com a chave do celular e buscadas de novo só quando mudam no computador.

Toque numa Journey ou numa persona para ler a Conversation dela. Ela abre no fim, com as mensagens mais recentes, e **Load earlier messages**, no topo, traz a página anterior sem perder o seu lugar. O celular mostra o que você enviou e a resposta que encerrou cada turno, limpa como a janela a mostra, com a persona que a assinou quando é uma Journey; as notas que o agente deixou pelo caminho, as chamadas de ferramenta e o raciocínio ficam no computador. Ela se lê como um chat, sobre um fundo próprio: as suas mensagens à direita com a sua foto, as do agente à esquerda com a imagem e o nome da persona que respondeu, ou a imagem da própria Journey quando nenhuma respondeu, cada uma com a sua hora, e o dia entre um dia e outro. O cabeçalho mostra a imagem e o nome do subject, e **working…** enquanto um turno roda. Uma linha curta marca os arquivos que uma mensagem enviou (quantos, não os nomes), e uma pequena etiqueta no meio marca o lugar onde um capítulo da Conversation fechou e um turno que não terminou. Enquanto um turno roda, tenha ele sido enviado pelo celular ou começado na janela, o celular mostra a resposta conforme o agente a escreve: só o texto da mensagem atual dele, nunca o que ele faz ou pensa, trocado pela resposta guardada quando o turno termina. A tela desce junto com a resposta enquanto você está no fim, e vai ao fim quando você envia; se você rolou para cima para ler, ela fica onde você está e **New text below ↓** aparece acima do campo de mensagem, levando você ao fim e voltando a acompanhar. Se a conexão cai, o celular retoma de onde parou sem repetir texto; voltar à página conecta de novo e relê o fim. Só a Conversation da própria Journey aparece, não as outras conversas listadas sob ela no computador.

Um celular autorizado a escrever tem um campo de mensagem embaixo da Conversation. **Send** entrega a mensagem ao computador, que a guarda antes de qualquer outra coisa, então ela não se perde se a janela estiver escondida, dormindo ou fechada: ela roda quando a janela puder rodá-la, uma vez só, por mais que você aperte Send sem resposta. O celular diz **Sent. The computer has it.**, depois **Waiting for the computer's window.** se a janela não a tiver começado em vinte segundos, depois que um turno está rodando, com a resposta conforme ela é escrita. O turno roda na janela como qualquer outro, no modelo da própria conversa, e aparece lá sem mudar o que a janela mostra; o celular não envia arquivos, não escolhe intent e não chama persona. Enquanto um turno roda na Journey ou na persona, ou outra mensagem espera por ela, o celular avisa e guarda o que você digitou; guarda também, com o motivo, quando o computador não consegue rodar a mensagem. Uma mensagem esperando no computador fica na pasta de dados do app até a janela tomá-la, e o texto dela sai de lá quando ela é tomada ou recusada.

Enquanto um turno roda, um celular autorizado a escrever mostra **Stop** no lugar de **Send**, para um turno que ele enviou ou que começou na janela. Ele para o turno como o Stop da janela para, na hora e sem perguntar, e funciona mesmo com a janela escondida. O que o agente já tinha escrito fica no celular, com **The agent was stopped. Check what it was changing on the computer.**: parar encerra o agente onde ele está, então um arquivo que ele alterava ou um comando que ele tinha começado pode ficar pela metade, no celular como na janela. Um turno que terminou antes do toque é dito assim, sem erro. Um celular que só lê não vê o Stop.

## Posso escolher a intenção do modelo a cada envio, em vez de embaixo do composer?

Pode. Suas Model Intents, as configurações com nome que você guarda em Settings na aba **Agent**, são escolhidas embaixo do composer por padrão: a intenção mostrada ali é da conversa, e toda mensagem a usa até você trocar. Em **Choose the intent**, na mesma aba, você pode escolher **When sending** no lugar.

Aí o botão de enviar e o Enter abrem a lista das suas intenções, logo acima do botão de enviar: uma linha para cada uma, o nome da intenção com o modelo que ela roda, e a linha que diz quando usá-la sob o ponteiro. Uma intenção com mais de um modelo mostra o que está valendo e uma marca como ‹ 1/2 ›: as setas para a esquerda e para a direita, ou um clique na marca, trocam o modelo naquela linha. A lista abre na intenção do último turno, no modelo em que esse turno rodou; as setas percorrem a lista, o Enter envia a mensagem com a intenção sob o cursor, e o Esc fecha sem enviar, deixando a mensagem no composer. A escolha vale só para aquela mensagem e não fica guardada como a da conversa. Sem intenções a mensagem segue como sempre seguiu, e com uma só ela vai direto com essa. Uma correção para um turno em andamento e uma mensagem esperando numa fila nunca abrem a lista.

Embaixo do composer o rótulo deixa de abrir um menu: ele diz **Current turn** e o modelo enquanto um turno roda, e **Last turn** com a intenção e o modelo depois. Depois que o app reinicia, ele só consegue dizer o modelo em que o último turno rodou.

## Posso levar as minhas Model Intents para outra máquina?

Sim. Em **Model Intents**, na aba **Agent**, **Move them to another machine** oferece **Export…** e **Import…**. Exportar grava as suas intenções num arquivo que você escolhe, `model-intents.json` por padrão: os nomes, a linha que diz quando usar cada uma, os modelos e os níveis de raciocínio, e a ordem dos provedores, nunca uma chave ou um login.

Importar lê um arquivo assim e mostra o que mudaria antes de qualquer mudança: quantas intenções o arquivo tem, quais são novas e quais têm um nome que você já usa, e todo modelo que esta máquina não consegue rodar, com o motivo. Aí você escolhe. **Replace my intents** faz do conjunto do arquivo o seu. **Add the new ones** mantém as suas, inclusive as que têm um nome que o arquivo também usa, e acrescenta o resto; não aparece disponível quando nada é novo ou quando o resultado passaria de doze intenções. **Cancel** não muda nada. Uma intenção cujo modelo falta aqui é mantida: a lista marca o modelo como indisponível, e escolher a intenção usa os outros modelos dela. Um arquivo que não é um conjunto de Model Intents é recusado com uma frase que diz por quê, e nada muda.
