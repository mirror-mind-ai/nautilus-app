---
source: 7b0aa559f4c5526c2273a64ea42201e45042fff50c22c56155b3a7eeebd88b09
---

[English](../../guide/personas.md) · Português

# Personas: conversar com uma e a sua mesa

## Como converso com uma persona?

Abra a aba **Personas** na barra lateral e escolha uma persona. O lugar dela abre em **Conversation**, a conversa contínua que essa persona mantém com você, separada de qualquer Journey. Acima do nome dela o cabeçalho diz **Active Persona**, onde o de uma Journey diz "Active journey". Uma persona com mesa que nunca iniciou a conversa mostra **Start conversation**; uma sem mesa mostra **Start and set up**. Com a Field Chamber ligada (Settings, **Chambers**), **Desk**, **Journal**, **Memory** e **Briefing** ficam ao lado dela, onde uma Journey mostra Field, Canvas, Memory e Briefing, e **Canvas** depois de **Journal** enquanto a mesa dela mantiver um (veja "Um projeto na mesa, e o seu Canvas"); ao voltar a uma persona com o app aberto, você encontra a vista em que a deixou. Com a câmara desligada, o lugar mostra só a conversa. A **Memory** de uma persona mostra o que o Mirror aprendeu com ela, em qualquer Journey (veja abaixo). Uma persona que a conversa de uma Journey chama enquanto você fala ali é outra coisa: ela responde dentro daquela Journey e nunca ganha um lugar nem uma mesa próprios. O nome dela ao lado de uma resposta leva você ao lugar dessa persona, na vista em que você a deixou por último, como a linha dela na aba Personas faz; uma persona que não está mais no Mirror fica só como nome.

A conversa de uma persona, enquanto está vazia, pergunta o que você quer fazer nesta conversa e diz que é com a persona e herda a mesa dela. Ela não oferece botões com primeiras mensagens.


## Como ordeno as personas, ou as leio de novo?

Os dois botões pequenos ao lado de **New persona** ordenam a aba Personas: **A–Z**, por nome, a ordem em que ela abre, e
**Recent**, primeiro a persona a quem você mandou mensagem por último, depois as que você nunca usou, por nome. O app guarda a
escolha quando é reaberto, separada da escolha da aba Journeys, e a busca e a lista do @ seguem essa ordem. Com a barra lateral
recolhida, a coluna tem uma ordem própria, dita mais abaixo. O app lê a lista de novo sempre que um turno termina, então uma persona que o agente criou, renomeou ou apagou numa conversa
aparece sozinha. Uma mudada fora do app (com o comando `mirror` num terminal, por exemplo) aparece depois do próximo turno, ou na
hora por **Reload personas**: clique com o botão direito na aba **Personas** (ou aperte nela a tecla de menu do teclado) e escolha essa opção.

## Como escolho qual persona responde na conversa de uma Journey?

Na conversa de uma Journey o Mirror escolhe, a cada turno, qual persona responde, pelo assunto da mensagem, ou nenhuma. O botão @ sob o composer, antes do 📎, deixa você escolher no lugar dele. Enquanto o Mirror escolhe ele fica apagado, e a dica dele diz qual persona respondeu o último turno. Clique nele para abrir a lista: **Mirror chooses**, **Keep** com a persona do último turno, e depois todas as personas na ordem da aba Personas, com um campo de busca e as setas do teclado. Escolha uma persona e o botão vira um chip com o nome dela: essa persona responde todos os turnos desta conversa, seja qual for o assunto, até você mudar, também depois que o app é reaberto. O **×** do chip, ou **Mirror chooses** na lista, devolve a escolha ao Mirror. A escolha é da conversa: outra conversa da mesma Journey, ou uma nova, começa com o Mirror escolhendo. Mensagens escritas enquanto uma compactação roda saem juntas como um turno, respondido pela persona escolhida para a última delas que tinha uma. Se uma persona escolhida for apagada, a conversa volta ao Mirror escolhendo e o botão diz por quê. O lugar de uma persona não tem o botão: ali a persona dela já responde.

Para pedir a uma persona uma única mensagem, escreva `@` e o id dela antes da mensagem, como em `@coach` o que você acha disto? Digitar `@` abre a lista de personas sobre o composer, filtrada enquanto você digita; as setas e o Enter (ou Tab) escolhem, e o app escreve `@` e o id da persona, que é como se nomeia uma persona cujo nome tem espaços (`@software-engineer`). Uma persona cujo nome não tem espaços também pode ser nomeada por ele, em maiúsculas ou minúsculas. Enquanto a mensagem nomeia uma persona, uma linha acima do composer diz isso, com a marca dela: "Coach answers this message". Só aquela mensagem é dessa persona; a seguinte volta a seguir o botão. Um `@` dentro de uma palavra, como num endereço de e-mail, ou antes de um nome que não é de persona, fica como texto, e quando uma mensagem nomeia duas personas responde a última. A mensagem vai como você escreveu. Numa correção enviada a um turno que já está respondendo, um `@` é só texto, e o composer avisa.

Na conversa, um `@` que nomeia uma persona, nas suas mensagens, nas que esperam e nas respostas do agente, aparece como uma pílula na cor da persona, com a marca dela e o `@` como foi escrito; clicar nela abre o lugar da persona, como o nome dela ao lado de uma resposta faz. Um `@` em código, numa correção, ou que não nomeia nenhuma persona fica como texto comum.

## Quem responde no Meu Mirror?

O Mirror Guide, uma persona que todo Mirror novo tem ao lado das outras (o próprio Meu Mirror está em [Journeys e conversas](journeys-and-conversations.md)). Ele guia você pelo seu próprio Mirror: o que são uma Journey e uma persona, como criar a sua primeira Journey e como configurar ou mudar o que o seu Mirror guarda. Ele não muda nada no seu Mirror sem a sua palavra nomeando o que mudar, e faz um backup antes.

Quando você aperta **Comece agora**, o app escolhe o Mirror Guide no botão @ da conversa do Meu Mirror, e assim ele responde essa primeira mensagem e todos os turnos depois dela, até você mudar, como acontece com qualquer persona que você escolhe ali. Em qualquer outra Journey você pode chamá-lo com `@mirror-guide`. Como qualquer persona, ele não tem mesa até você montar uma. Um Mirror criado antes disso não tem o Mirror Guide.

## Posso chamar outra persona na conversa de uma persona?

Sim, para uma mensagem. No lugar de uma persona, escreva `@` e o id de outra persona antes da mensagem, como em `@teacher` explique o que ele acabou de dizer. A lista abre como na conversa de uma Journey, sem a persona dona do lugar, e a linha acima do composer diz quem responde. Essa persona responde à mensagem com a conversa diante dela, as respostas anteriores incluídas, na mesa desta persona, e a resposta leva o nome dela. A mensagem seguinte volta para a persona dona da conversa, sem nada a desfazer. Um `@` da própria persona do lugar, ou antes de um nome que não é de persona, é uma mensagem comum. O lugar continua sem o botão @: a conversa pertence à sua persona.

A persona chamada só responde. O app diz a ela, nesse turno, que foi chamada para esta mensagem e não escreve nada nesta mesa: nem o diário, nem os acordos, nem o briefing. É uma instrução ao agente, não uma trava nos arquivos da mesa. O que o Mirror aprende com o turno fica com a persona dona da conversa.

## Posso ter mais de uma conversa com uma persona?

Sim. Abra a linha da persona na aba Personas pela seta à direita para ver as conversas dela (a seta fica esmaecida até a mesa da persona ser configurada, porque antes disso a única conversa dela é a configuração), e escolha **New conversation** para começar uma. Cada uma roda na mesa da persona, com as mesmas vistas, e guarda a própria história; a conversa contínua da persona continua sendo a própria linha, e escolher a linha traz você de volta a ela de qualquer uma das outras. A linha da persona leva a mesma marca de estado da de uma Journey, e ela acompanha os turnos da persona como a linha dela em Activity. Renomeie ou apague uma conversa pelo menu dela, como numa Journey; apagar pergunta antes, espera enquanto a persona trabalha, e o Mirror guarda um backup da sua casa antes de apagar.
## Onde acompanho uma persona trabalhando?

Em **Activity**, como você acompanha uma Journey. Quando você envia uma mensagem a uma persona, a sidebar vai para Activity, e a
persona aparece ali entre as Journeys: em **Working** enquanto o turno dela roda, com o que está fazendo e o relógio, e em **Need
you** quando o turno terminou enquanto você estava em outro lugar, até você abrir a resposta, ou quando um turno falhou ou foi
interrompido. Um turno numa das outras conversas dela aparece na linha dessa conversa, sob a linha da persona, que leva até lá; com a linha aberta, a lista das conversas diz como cada turno terminou: **Ready** para
uma resposta que você ainda não abriu, **Failed** ou **Interrupted**, como a lista de uma Journey faz.
Escolher a linha leva à conversa contínua dela, e o clique direito abre o menu da persona. Uma persona fica em Activity por um dia
depois da última vez que você trabalhou com ela, também quando o app é reaberto; uma sem nada rodando e sem nada trabalhado no último dia não aparece ali, então
todas as personas estão na aba Personas e só as que estão trabalhando, ou foram trabalhadas hoje, estão em Activity.

Em Activity e na coluna recolhida, o ícone de uma persona é um círculo e o de uma Journey um quadrado arredondado, para você
distinguir as duas sem ler. Sob o nome, uma pequena figura de pessoa marca a linha de uma persona, em itálico, e uma pequena seta
ondulada a de uma Journey. Quando a linha não tem nada a fazer nem nada esperando, ela diz o que o último turno fez, em poucas palavras
que o modelo próprio do app escreveu a partir da resposta final do agente (Settings, **The app's own model**). Sem elas, é o título da
conversa em que o último turno foi enviado: sem prefixo enquanto uma resposta espera por você, e depois de **Done:** quando a linha está em repouso. Ela só nomeia uma
conversa que não é a própria da Journey, cujo título o app não guarda: quando o último turno foi na conversa própria da Journey, ou a
conversa não tem título, a linha é o que era antes, onde a Journey está ou **Persona**. Um turno que falhou ou foi interrompido mantém a sua frase.

Com a sidebar recolhida, a coluna estreita é a mesma em qualquer aba: as personas que estão vivas, cada uma com a
imagem em círculo, ou o ◇, e a mesma marca de estado, e as Journeys, numa lista só. As Journeys que você fixou vêm primeiro, na sua ordem; as
outras seguem pela última mensagem enviada, a uma persona ou a uma Journey, a mais recente primeiro, e o que você nunca trabalhou fica por último. Criar ou
alterar uma persona ou uma Journey não a move, nem o estado dela, que só a marca conta. Uma persona está ali nas mesmas condições em que está
em Activity, e a aberta permanece, só marcada; uma persona sem nada a reportar fica só na aba Personas. Um clique abre a persona e o clique
direito, o menu dela.

## Como levo uma conversa para uma Journey?

Quando a conversa com uma persona vira trabalho que pertence a uma Journey (a próxima resposta diz qual), escolha **Carry to a Journey…** no menu **⋯** do lugar da persona, escolha a Journey e, em **Into**, uma conversa nova ou uma que já existe, inclusive a própria conversa da Journey. A Journey abre nessa conversa com uma mensagem pronta que pede ao agente dela para ler a conversa da persona; você envia quando quiser. Uma conversa que já tem algo escrito no composer, ou que está trabalhando, não é usada, então nada seu se perde. A conversa da persona fica como estava. Uma conversa nova mostra no topo uma linha que leva você de volta a ela; uma que já existia mostra essa linha acima do composer enquanto a mensagem espera. No próximo turno na conversa de onde o fio saiu, a persona anota no diário para onde ele foi. Uma conversa sem nada enviado ainda não tem o que levar.

## Para onde vai um projeto: a mesa ou uma Journey?

O que decide é de quem é o assunto e onde o resultado fica. Um projeto sobre o ofício da própria persona, cujo produto são documentos dela (um inventário, um plano, um registro de decisões), fica na mesa dela, em `work/`, mesmo quando tem começo e fim: reorganizar as suas personas, com a persona que cuida do seu Mirror, é um deles. Um projeto sobre um território da sua vida em que mais de um papel entra vai para uma Journey, onde a etapa e o estado dele ficam à vista dos outros; a persona diz qual Journey e sugere levar a conversa para lá. O que um projeto da mesa mudaria fora dela, como a identidade do seu Mirror ou os arquivos de uma Journey, só se faz quando você diz, nomeando o quê; a mesa guarda a proposta e o registro.

A persona lê isso no briefing da mesa dela. Uma mesa montada antes desta regra ainda tem a antiga, que mandava todo projeto para uma Journey: escolha **Set up desk again** nela (abaixo) para levar a nova até ela. O que você ou a persona escreveram em `agreements.md` fica como está.

## Um projeto na mesa, e o seu Canvas

Um projeto que a persona leva na mesa dela tem a sua pasta em `work/` e um arquivo de estado, `work/<project>/project.md`: para que ele serve, a sua etapa, as decisões tomadas com as suas datas, o que falta e a condição que diz que ele terminou. A persona o mantém, como o acordo da mesa pede: a seção **Desk** do briefing dela nomeia os projetos em andamento, uma conversa sobre um deles começa da etapa e do que falta sem que você precise contá-lo de novo, e o fim de um turno atualiza o arquivo quando o projeto andou. Um projeto que termina diz isso, com a data, e sai da lista.

Enquanto houver um projeto em andamento, a mesa também mantém `canvas.html` na raiz dela, um desenho de todos os projetos em andamento, feito a partir dos arquivos `project.md`. O lugar da persona então mostra **Canvas** depois de **Journal**, desenhado como o Canvas de uma Journey, com a hora em que foi desenhado, **View in Browser** e ↻; ele é lido de novo quando termina um turno com a persona. Não há botão para ensiná-lo ou redesenhá-lo: a persona o redesenha quando um projeto anda. Quando o último projeto termina, a persona apaga o arquivo, e o Canvas sai do lugar. Uma mesa sem projeto mostra as vistas de sempre.

Uma mesa montada antes disso ainda não sabe disso: escolha **Set up desk again** nela (abaixo).

## Como eu crio uma persona, e o que o formulário pede?

Aperte **＋ New persona** na aba Personas da barra lateral. O formulário, **New persona**, cobre a janela até você criar a persona ou cancelar. Ele pede:

- **Name**: como a persona se chama, no máximo 80 caracteres, em uma linha.
- **Id**: o id dela no Mirror, que o nome propõe (letras minúsculas, dígitos e hifens simples, no máximo 80 caracteres) até você digitar um por conta própria. Ele não pode ser mudado aqui depois que a persona existe; "Posso mudar o id de uma persona?" explica como.
- **Description**: pelo que o Mirror escolhe a persona, no máximo 2.000 caracteres. Pode ficar vazia.
- **Prompt**: o que a persona ouve toda vez que fala. É o único campo que não pode ficar vazio.
- **Routing keywords**: palavras que levam o Mirror até a persona, separadas por vírgulas ou linhas, cada uma com no máximo 80 caracteres. Pode ficar vazio.

**Create persona** a cria. O formulário fecha e a persona nova entra na lista já selecionada, como um clique na linha dela a selecionaria. A imagem não é pedida no começo: escolha-a depois, pelo **Edit…** da persona. Uma persona criada com o agente numa conversa, ou com o comando `mirror`, aparece na lista depois que o turno termina, sem formulário nenhum.

## Onde mudo o prompt, o nome ou a mesa de uma persona?

Na aba Personas, clique com o botão direito na linha da persona e escolha **Edit…** (ou aperte a tecla de menu do teclado na linha), como **Edit Journey…** abre o formulário de uma Journey. Ali ficam a imagem, o nome, a descrição e as palavras-chave pelas quais o Mirror escolhe a persona, e o prompt, com **Delete persona…**, que mantém a pasta. É o mesmo formulário que o **＋** abre para criar uma persona; ao editar, ele mostra o id da persona, que **Change id…** muda (veja "Posso mudar o id de uma persona?"). A imagem é guardada na hora; o resto, com **Save**.

Quando a mesa da persona guarda o ícone que o agente dela desenhou, `icon.png`, o formulário também mostra **Use the desk's icon**. Ele toma esse arquivo como a imagem da persona, preparado como um arquivo que você escolhe seria, e deixa o arquivo na mesa como está. Ele só substitui uma imagem que a persona já tem porque você o apertou.

O briefing que o agente escreveu fica na vista **Briefing** da persona, para ler, com o ↻ dela e **Set up desk again**; ali ele não é editado. A pasta da mesa abre pelo link sob o nome da persona.

## Posso mudar o id de uma persona?

Sim, pelo formulário dela: **Change id…**, ao lado de **Delete persona…** e à parte de **Save**. Digite o novo id, e o nome também se ele deve mudar, e escolha **Review**. O Mirror responde o que muda junto com o id (a definição e o briefing da persona, as conversas e as memórias dela) e o que passará a nomear o novo id (uma persona que herda dela, uma Journey de que ela é a persona padrão, o padrão fixo do Mirror); o Nautilus acrescenta o que ele move neste computador (as conversas da persona, quem responde nelas, os rascunhos, o modelo escolhido para elas e a imagem). **Change id** faz a mudança atrás de um backup que o Mirror tira antes. A janela então lê tudo de novo, e o lugar da persona abre sob o novo id.

Quando a pasta da mesa tem o nome do id antigo, como tem uma mesa que o Nautilus montou, **Rename the desk folder** vem marcado: a pasta recebe o novo id onde está, e o Mirror a registra ali. Uma pasta com outro nome fica onde está, e o mesmo vale para uma mesa que já tem ao lado uma pasta com o nome do novo id.

A mudança espera enquanto a persona está trabalhando, e enquanto um turno trabalha em qualquer outra conversa, já que a janela lê tudo de novo depois dela. Um id que outra persona tem, ou um sob o qual o Mirror ainda guarda histórico (uma persona apagada com as suas conversas, por exemplo), é recusado, e nada muda quando o Mirror recusa.

O que já foi escrito mantém o id antigo nas suas palavras: mensagens, títulos e o texto das memórias. O próximo turno da persona recebe de novo o prompt e o briefing dela, sob o novo id. A cor dela vem do id, então muda junto com ele. O Nautilus guarda à parte os arquivos que moveu do id antigo, na pasta `renamed-personas` dos dados dele para esta home; quando não consegue terminar de movê-los depois que o Mirror mudou o id, ele diz o que falta e tenta de novo a cada vez que o app abre. Uma home cujas personas são semeadas de arquivos com `mirror seed` traz o id antigo de volta no próximo seed, a menos que o arquivo dela mude também.

## O que é a mesa de uma persona?

Uma mesa é uma pasta comum no seu computador onde uma persona trabalha com você: os acordos dela com você, o seu diário, o seu dossiê do que ela sabe do seu território e o trabalho que ela faz. É o escritório permanente da persona, como a pasta de uma Journey é a da Journey. O turno de uma persona sempre roda na mesa dela, então uma persona sem mesa ainda não pode responder: o lugar dela mostra a tela de configuração no lugar da conversa.

Escolha **Desk** no lugar dela para ver os arquivos da mesa como o **Field** de uma Journey mostra a pasta dela: a árvore, a prévia, abrir um arquivo ou a pasta dele, copiar um caminho e levar um arquivo ao composer. Um link que a persona escreve para um arquivo da mesa o abre ali. Sem mesa ainda, ou com uma mesa que sumiu, a Desk diz isso e leva à configuração.

## O que é o diário de uma persona?

É o registro próprio da persona de onde ela esteve com você, guardado em `journal.md` na mesa dela e escrito pela própria persona ao fim de um turno em que algo valeu ser contado. Abra a persona e escolha **Journal**: a vista mostra o arquivo como foi escrito, com a última vez em que mudou, e o lê de novo quando termina um turno com a persona; o ↻ dela o lê na hora, e o link da pasta sob o nome da persona mostra a mesa no gerenciador de arquivos. A vista não o edita: para mudá-lo, peça à persona. Não é o seu próprio diário no Mirror.

## Como monto uma mesa?

Abra a persona. O lugar dela mostra **Set up** seguido do nome da persona e de "desk", com a pasta em que a mesa ficaria, qual regra a escolheu e o que há nela agora. Pressione **Start and set up**.

- **Onde ela fica.** Ao lado das outras mesas deste Mirror, quando elas estão numa só pasta. Quando este Mirror ainda não tem nenhuma, em `~/Mirror Personas`, numa pasta com o nome da pasta do Mirror home e, dentro dela, numa com o nome da persona, para que dois Mirrors no mesmo computador nunca proponham a mesma mesa. **Use an existing folder** deixa você escolher outra. Uma pasta que já tem arquivos é aceita, e nada nela é substituído. Um link, um arquivo, o seu Mirror home e qualquer coisa dentro dele são recusados.
- **Idioma.** O idioma dos arquivos da mesa e das respostas do agente ali. Começa com o idioma com que uma nova Journey começa.
- **O que ela cria.** A pasta, com `agreements.md`, `journal.md`, `dossier.md` e um `work/` vazio, cada um escrito só quando ainda não existe. O Mirror registra a pasta como a mesa da persona e guarda o briefing da persona, a página que diz ao agente como a mesa funciona.
- **O que ela coloca.** Uma mensagem no composer, escrita para você ler, mudar e enviar. Nada é enviado por você. Quando você a envia, o agente preenche a mesa e escreve o resto do briefing. Dali em diante, todo turno com essa persona roda ali, com o briefing.
- **O ícone dela.** Para uma persona sem imagem e sem medalha neste dispositivo, a mensagem também pede ao agente que desenhe um ícone na mesa, `icon.svg` e `icon.png`: um símbolo sobre um quadrado liso, dentro do círculo que o avatar redondo mostra. Ele nunca desenha sobre um arquivo que já está lá, e a uma persona com imagem ou medalha é dito que não desenhe nenhum. O ícone só vira a imagem da persona quando você escolhe **Use the desk's icon** no formulário dela (abaixo), e o agente é orientado a lhe dizer isso depois de desenhá-lo.

Se a mesa foi criada mas o briefing não pôde ser escrito, a tela diz isso, e pressionar **Start and set up** de novo termina o trabalho sem mudar o que já está lá.

## Como monto a mesa de novo?

Escolha **Set up desk again…** no menu ⋯ acima da conversa da persona, ou **Set up desk again** na vista **Briefing** dela, ou na aba Personas clique com o botão direito na linha da persona (ou aperte a tecla de menu do teclado nela) e escolha ali. O app leva as duas seções que ele mantém no briefing da persona à versão atual, no idioma que o próprio briefing já nomeia, e coloca a mensagem de configuração no composer. A mensagem pode ser enviada quantas vezes você quiser: o agente compara a mesa com o que uma mesa montada guarda, acrescenta só o que falta e não muda mais nada, e diz isso quando nada faltava. A mensagem só é colocada num composer vazio, nunca sobre as suas palavras, e o app diz por quê quando não consegue.

## Onde a mesa fica guardada, e o que acontece quando apago a persona?

A mesa é uma pasta comum fora do seu Mirror home, então não está nos backups do home; faça o backup dela como de qualquer pasta. O Mirror guarda só o caminho dela, por Mirror home, então outro home ou uma build de teste nunca fica sabendo das suas mesas. Apagar uma persona remove do Mirror o briefing e o caminho registrado, e deixa no disco a pasta e tudo o que há nela; a confirmação diz isso, com o caminho da pasta.

## E se a pasta da mesa sumiu?

Se você mover ou apagar a pasta, o turno da persona não roda, e o lugar dela mostra a tela de configuração de novo, com a mesma pasta proposta, dizendo que a mesa não está lá. Escolha a pasta outra vez, ou pressione **Start and set up** para criá-la de novo.

## O que uma persona sabe das minhas Journeys?

Na sua mesa, uma persona enxerga as Journeys que você tem em movimento: o nome de cada uma, o estágio e uma linha do que ela é, como os briefings das suas próprias Journeys dizem, desenhadas como a sua árvore. Ela enxerga todas, seja qual for a persona, e nada mais delas: nem as conversas, nem os arquivos, nem os briefings. Quando uma Journey muda, a persona vê a mudança no turno seguinte. Quando você traz algo que não pertence a nenhuma delas, ela diz isso e propõe criar uma, ou pergunta onde aquilo se encaixa.

## Para onde vai o que uma persona aprende?

Como numa Journey, o Mirror aprende com a conversa de uma persona depois que ela fica meia hora quieta. O que ele aprende sobre uma das suas Journeys vai para essa Journey, e você o encontra na vista **Memory** da Journey, com o nome da persona; **Open the conversation** leva você de volta ao lugar da persona. O que não diz respeito a nenhuma das suas Journeys fica com a persona, no Mirror, e não aparece em nenhuma Journey.

## O que há na Memory de uma persona?

O que o Mirror aprendeu nas conversas em que essa persona respondeu: na conversa dela e em qualquer Journey em que ela foi a voz de um turno, das mais novas para as mais antigas, desenhado como a **Memory** de uma Journey. Abra uma memória para lê-la: ela mostra a Journey a que pertence, ou **No Journey**, e **At the desk** quando foi aprendida na própria conversa da persona. **Open the conversation** leva você a onde ela foi aprendida, o lugar da persona ou a conversa da Journey. Só aparecem as memórias gravadas com o id atual da persona; as mais antigas, que o Mirror guardou com outro nome, não.
