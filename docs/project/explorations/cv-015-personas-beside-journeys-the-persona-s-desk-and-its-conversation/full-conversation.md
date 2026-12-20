# Full Conversation: CV-015 Personas Beside Journeys, the Persona's Desk and Its Conversation

The exploration conversation, verbatim and in its original Portuguese.

- **Source:** Mirror Conversation `d0071258` ("CV-015 · Personas Beside Journeys"), Journey
  `mirror-desktop`, interface `nautilus`.
- **Span:** 2026-12-20, 16:38 to 18:49 UTC (13:38 to 15:49 in Brasília), sixteen turns, the whole
  conversation up to and including the turn that wrote this handoff. The turn after this record is
  the completeness request that produced this very file.
- **Extraction:** 2026-12-20, from a read-only copy of the production memory database. A Navigator
  message is the composer text as typed. A Mirror message is the turn's visible text as the app
  appended it: the text blocks of the turn concatenated, without the tool activity that ran between
  them. The `△` surfaces and the `◇` persona signatures are part of that text.
- **Privacy:** one personal financial figure was replaced with `[n]`. Everything else is verbatim.
- **Earlier evidence:** the persona thread of 2026-12-19 lives in the Conversation "Melhorias
  Pontuais" (`9006ddc9`) and is summarised in this conversation's second turn.

---


## Turno 1

**Navigator** (16:38 UTC):

Essa sessão será dedicada a desenvolvermos o CV CV-015 · Personas Beside Journeys. Ative o modo explorer para explorarmos o design e funcionamento dessa nova funcionalidade.

**Mirror** (16:38 UTC):

Vou carregar o modo Explorer e o material do CV-015.

There is a resumed exploratory story. Let me read it.

△ **Modo Explorer ativo** em `mirror-desktop`.

```
△ EXPLORATORY STORY RESUMED
journey: mirror-desktop · story id: cbef74b9 · status: active
current story: RS040 Chambers. Maps agrupa Briefing, Field, Canvas e Memory;
personas são Roles que cruzam Journeys, com Conversation, Prompt e Settings;
identidade é da pessoa, não uma câmara.
```

A história exploratória ativa é a de RS040, e RS040 já fechou os sete CRs. Ela não é a do CV-015. Mas deixou uma pista que importa: persona **cruza** Journeys, e o desenho dela (Conversation, Prompt, Settings com histórico de onde foi usada) ficou explicitamente para o CV-015.

Reli o CV. Desde 2026-11-07 a lista de personas na barra lateral, a criação, a exclusão, a imagem e a tela de edição já foram construídas (CR217 a CR223, CR367 com a aba própria). O que sobra do CV é o que a lista deixou pendente: **falar com uma persona**. As perguntas abertas do índice continuam as mesmas, e me parece que quase todas penduram numa só.

**Uma persona é um lugar onde se mora, ou uma lente que se escolhe?** Hoje o Core troca a persona a cada turno pelo doorman, então a persona é lente, escolhida pelo assunto. O CV quer o contrário: um relacionamento contínuo, com a Estrategista, a Escritora, a Tesoureira, que a pessoa escolhe e reencontra. Se a persona é um lugar, ela precisa ser **segurada** ao longo da conversa (mudança no Core), e precisa decidir a que Journey a conversa pertence, se a alguma. Se é só lente com um atalho, o desenho encolhe muito. O que você ganha com o lugar e perde com a lente é o que quero sondar primeiro.

Antes de abrir uma nova história exploratória para o CV-015, preciso do seu aval: abrir uma nova substitui a de RS040 como ativa. Como RS040 está fechado, eu abriria a nova, mas prefiro confirmar.

```
Abra a história exploratória do CV-015 e vamos começar pela pergunta: a persona é um lugar onde se mora ou uma lente que se escolhe?
```


## Turno 2

**Navigator** (16:40 UTC):

A gente já chegou a iniciar uma conversa sobre as personas nessa exploração: /Users/alissonvale/.mirror-journeys/vida-tecnica/desenvolvimento-de-produtos/mirror-mind/nautilus/nautilus-app/docs/project/refinement/rs040-chambers

**Mirror** (16:40 UTC):

Tem razão, e a conversa está guardada. Foi no dia 19, na conversa "Melhorias Pontuais" (`9006ddc9`), no meio do desenho das câmaras. Ali as personas apareceram de passagem e saíram com uma forma mais clara que a do CV.

Partiu de você: ao clicar numa persona, as abas seriam **Conversation, Prompt e Settings**, e Settings talvez mostrasse o histórico das vezes em que a persona foi usada, em que Journeys e em que turnos. Isso acabou servindo de prova de que persona não é câmara. As câmaras falam do valor que se gera *dentro* de uma Journey. A persona **atravessa** Journeys, e o histórico que você imaginou mostra justamente essa travessia. O apoio conceitual veio do framework: o mesmo participante agêntico exerce **Roles** diferentes, e uma persona é um Role que o agente do Mirror assume. Ficou registrado assim no índice da RS040, com uma consequência dita em voz alta e ainda não escrita: **o resultado do CV-015 cai**. Ele promete Field e Canvas para cada persona, como se ela fosse uma Journey, e as suas três abas tomam o lugar dessa promessa.

Naquele dia ficou uma pergunta sem verificar, e verifiquei agora, só lendo o banco de produção. **O Core não registra qual persona respondeu em cada turno.** A tabela `conversations` tem uma coluna `persona` (520 conversas a preenchem, com 27 personas distintas), mas é uma por conversa. Os metadados de cada mensagem não trazem persona. O rastro por turno existe só como texto, na assinatura `◇ nome` que o CR211 esconde entre comentários, e as memórias carregam a persona de origem. Por isso o histórico que você imaginou tem dois caminhos. Ou se lê das assinaturas, que é frágil, ou se pede ao Core que grave a persona em cada turno. É a segunda mudança no Core que este CV pede, ao lado de segurar a persona durante a conversa.

A pergunta que deixei no turno anterior, se a persona é um lugar ou uma lente, já tem meia resposta nessa conversa. Ela é **um Role com casa própria**: tem lugar na barra lateral e conversa própria, mas não tem território. A outra metade continua aberta. Quando converso com a Estrategista, a conversa pertence a alguma Journey? E a persona fica fixa até o fim, ou só abre a conversa?

Como a RS040 está fechada, eu abriria uma história exploratória nova para o CV-015, já semeada com esse material do dia 19 (persona como Role, as três abas, o histórico e as duas mudanças no Core), em vez de reabrir a de câmaras. Faço isso quando você disser.

```
Abra a história do CV-015 semeada com o que decidimos na RS040, e vamos à pergunta: a conversa com uma persona pertence a alguma Journey?
```


## Turno 3

**Navigator** (16:46 UTC):

Abra a história do CV-015 semeada com o que decidimos na RS040, e vamos à pergunta: a conversa com uma persona pertence a alguma Journey?

A conversa com a persona deveria poder atravessar as journeys. Por exemplo, ao conversar com a estrategista, quero que ela possa falar comigo sobre os meus vários projetos em andamento, e é isso que torna essa conversa diferente: além de eu ter uma experiência de conversa com uma especialista, essa especialista sabe o que estou atravessando. 

A questão do campo é uma dúvida que tenho. Sem um campo, assumimos que a persona é para conversa, não para trabalho? faz sentido essa distinção? Um exemplo que cabe nessa discussão: posso conversar com o DevOps Engineer sobre como aumentar a segurança do meu server. Mas ele não faria, certo? apenas encaminharia para uma jornada?

**Mirror** (16:46 UTC):

```
△ EXPLORATORY STORY OPENED
journey: mirror-desktop

current story
CV-015 Personas Beside Journeys. Semeada a partir da RS040 (2026-12-19):
persona não é câmara nem Journey. É um Role que o agente do Mirror exerce,
atravessando Journeys, com Conversation, Prompt e Settings (histórico de
uso por Journey e turno), no lugar do Field e do Canvas prometidos.
Verificado hoje: o Core grava uma persona por conversa, não por turno.
Daí saem duas mudanças no Core: segurar a persona e gravá-la por turno.
Navigator: a conversa com a persona atravessa as Journeys. Tensão aberta:
sem campo, a persona serve para conversar e não para trabalhar? Leitura
proposta: o corte é panorama e território, não conversa e trabalho.

last card
Quando a conversa com uma persona vira fazer, a persona entra numa
Journey, ou a Journey vem até a persona?
```

O que você descreve com a Estrategista mostra o valor que a Journey não tem: **a vista de cima**. Dentro de uma Journey o agente sabe muito sobre uma coisa só. A persona na casa dela sabe um pouco de tudo o que está em movimento, e é daí que vem a pergunta que nenhuma Journey sozinha consegue fazer, algo como "você está tocando quatro frentes e o runway é de [n] meses, qual delas paga a travessia?". Para isso o Core precisa entregar um contexto que hoje não entrega. Ele carrega uma Journey por turno, e a persona vai precisar do **panorama**: todas as Journeys ativas com o estágio de cada uma. Seria uma terceira mudança no Core, e me parece a mais importante das três.

Sobre o campo, acho que **conversa e trabalho** não é o corte certo, embora esteja perto dele. O agente da persona roda no Pi como qualquer outro e tecnicamente poderia mexer no seu servidor. O que falta a ele é **lugar**. Trabalho sem lugar não tem pasta de onde partir, não deixa rastro numa Journey e gera memória sem endereço. Se o DevOps Engineer endurece o servidor a partir da casa dele, daqui a três meses você não vai saber onde procurar o que foi feito. Por isso o corte que proponho é **panorama e território**. Na casa da persona se vê tudo e não se toca em nada. Na Journey se toca numa coisa só, com registro.

O seu exemplo também esconde um gesto que me parece mais interessante que "encaminhar". Se encaminhar quer dizer que a persona entrega o assunto e sai, a conversa se quebra no momento em que fica concreta. A alternativa é a persona **entrar na Journey** junto com o assunto: abre-se uma conversa na Journey do servidor com o DevOps Engineer fixo nela, levando o fio do que foi conversado. A persona continua a mesma e muda de lugar. Assim a casa da persona é onde se pensa e a Journey é onde se faz, e o histórico do Settings passa a mostrar exatamente esse movimento.

Ficam duas incertezas que ainda não sei resolver. Quando não existe Journey para o assunto (o servidor talvez não tenha uma), a persona propõe criar uma, ou isso pesa demais para uma tarefa de meia hora? E existe um fazer leve que caberia na casa da persona, como a Tesoureira consultando um extrato, ou qualquer ação já pede território? A resposta à segunda decide se a casa da persona tem ferramentas ou é só conversa.

```
Gosto da persona entrar na Journey levando o fio. Vamos pensar o caso em que não há Journey para o assunto, e se existe um fazer leve que cabe na casa da persona.
```


## Turno 4

**Navigator** (16:51 UTC):

Gosto da persona entrar na Journey levando o fio. Quandonão há Journey para o assunto, o agente deveria sugerir criar uma ou ser informado de qual o assunto cabe sob o ponto de vista do navegador. Sim, existe um fazer leve que cabe na casa da persona. A grande questão é o problema do rastro. Continuo com a sensação de que temos que fazer uma escolha: ou a persona tem seu campo para deixar rastros ou ela nao trabalha, só conversa (posso estar enganado com esta visão ou isso ou aquilo).

**Mirror** (16:52 UTC):

```
△ STORY THICKENED
what changed
O caso sem Journey foi respondido; o fazer leve foi admitido; rastro e campo
foram separados; regra proposta: lê em qualquer lugar, escreve só na
conversa; uma persona com pasta própria foi reconhecida como uma Journey
com persona própria.

narrative summary
A persona lê em toda parte e escreve só na conversa dela. O trabalho que
deixa algo fora da conversa entra numa Journey, com a persona fixa ali.
Rastro sem campo.

last card
A conversa da persona basta como rastro para o fazer leve, ou ler o campo
de todas as Journeys pede confiança demais de uma casa sem paredes?
```

O caso sem Journey ficou registrado como você disse: o agente sugere criar uma ou pergunta onde o assunto cabe.

Sobre a escolha entre ter campo ou só conversar, desconfio que ela nasce de **colar rastro e campo como se fossem a mesma coisa**, e eles se separam. A casa da persona já deixa rastro sem ter campo, porque a conversa é gravada no Core com a persona dela e as memórias saem marcadas com essa persona. Quando a Tesoureira lê um extrato e diz "você gastou acima do burn em novembro", o rastro desse fazer é a própria resposta, guardada onde você vai procurá-la. O que falta na casa da persona é uma pasta, e uma pasta só faz falta quando o ato deixa alguma coisa no mundo.

Daí sai um critério que não depende do tamanho do ato. **A persona lê em qualquer lugar e escreve só na própria conversa.** Consultar um extrato, ler o canvas de três Journeys ou olhar a configuração do servidor sem mexer nela cabe na casa da persona. Já escrever um arquivo, aplicar uma regra de firewall ou editar um documento deixa marca fora da conversa, e essa marca precisa de endereço. Nesse caso a persona entra na Journey levando o fio. A pergunta deixa de ser "esse trabalho é pequeno?" e passa a ser "isso sobrevive fora da conversa?".

A sua alternativa, a persona com campo próprio, tem um destino curioso quando se leva até o fim. Um DevOps Engineer com pasta própria para os servidores é uma Journey "Infraestrutura" com o DevOps fixo nela. É o desenho do DS-003 voltando, a Journey escondida por persona. Mas o caminho aponta para algo legítimo, só que ao contrário: **a Journey pode ter uma persona própria**, e algumas Journeys suas já declaram uma no briefing. Então os dois lados que você via como escolha talvez sejam os dois lados do mesmo movimento. A persona tem casa sem paredes, e a Journey pode ter uma persona da casa.

Conferi um mecanismo agora. O Pi aceita uma lista de ferramentas permitidas (`--tools`), então a casa da persona poderia rodar só com leitura, sem `bash`, `edit` e `write`. Há um porém que não resolvi: as ferramentas MCP da pessoa (mandar um e-mail, criar um evento) também escrevem no mundo e não deixam marca numa pasta. Pelo critério, elas também ficariam fora da casa da persona, o que talvez seja rígido demais para a Tesoureira ou para a Estrategista marcando um bloco na agenda.

O cartão da história pergunta se ler o campo de todas as Journeys pede confiança demais de uma casa sem paredes. Penso nas Journeys de saúde e de família lidas pela persona de carreira.

```
Vamos ao cartão: o que a persona pode ler das outras Journeys, e o caso das ferramentas MCP que escrevem no mundo sem deixar arquivo.
```


## Turno 5

**Navigator** (17:00 UTC):

Deixar a persona sem bash vai deixá-la muito fraca, com bash ela pode tudo. Limitar o que ela pode fazer não é o caminho. Acho que a tese de dar um workspace pra ela trabalhar está ganhando força.

**Mirror** (17:00 UTC):

```
△ STORY THICKENED
what changed
A casa só de leitura foi recusada pelo Navigator. A tese do workspace passa
a liderar; a distinção entre arco e escritório separa o workspace de uma
Journey; o critério passa a ser de quem é o trabalho; com bash, as paredes
são convenção.

narrative summary
A persona tem um workspace: a mesa de um Role, não o arco de um projeto.
O trabalho do projeto vai para a Journey; o trabalho do Role fica na mesa.
Paredes por convenção, não por limite de ferramentas.

last card
Toda persona tem mesa desde o início, ou a mesa aparece na primeira vez
que a persona tem algo para guardar?
```

Você tem razão. Uma persona sem bash vira consultora que não consegue nem conferir o que afirma, e o critério "lê em qualquer lugar, escreve só na conversa" era uma cerca vestida de princípio. Retirei da história.

O risco do workspace é ele virar o DS-003 por outra porta: uma pasta, uma conversa, uma persona fixa, ou seja, uma Journey com outro nome. O que me parece separar as duas coisas é **arco e escritório**. Uma Journey é um projeto: tem estágio, tem direção, um dia termina. O workspace da persona é a mesa de um ofício e não tem arco. Ali fica o trabalho que pertence ao Role e a nenhum projeto, como a conciliação mensal da Tesoureira ou o endurecimento de um servidor que nenhuma Journey possui. E a persona continua vendo todas as Journeys, coisa que uma Journey não faz.

Com isso o critério muda de forma. A pergunta deixa de ser se o ato deixa marca fora da conversa e passa a ser **de quem é o trabalho**. Se é do projeto, a persona entra na Journey levando o fio. Se é do ofício, fica na mesa. Vale dizer que, com bash, as paredes da mesa são convenção e não trava: o workspace dá à persona um lugar e um endereço para o rastro, mas não a impede de tocar outra pasta. Me parece o preço certo, dado que limitar não é o caminho.

Repare também que isso devolve parte do que o CV-015 prometia em novembro, um Field para a persona. Só que agora a promessa tem um motivo que antes faltava.

O cartão fica numa pergunta prática que mexe com o desenho. Com 28 personas, criar 28 pastas vazias é ruído. Se a mesa só nasce quando há algo para guardar, cada persona nasce leve e ganha peso pelo uso.

◇ prompt-engineer

```
Vamos ao cartão: a mesa nasce com a persona ou na primeira vez que há algo para guardar? E onde essas pastas moram.
```


## Turno 6

**Navigator** (17:07 UTC):

a mesa nasce com o setup de uma persona, semelhante ao setup que fazemos nas journeys. Hoje journey gerar decisions.md, agreements.md, history.md, o que faria sentido termos para a persona nessa linha?

**Mirror** (17:08 UTC):

```
△ STORY THICKENED
what changed
A mesa nasce com o setup da persona. O conteúdo da mesa foi proposto
traduzindo o setup da Journey; decisions.md ficou de fora; o livro de casos
serve também de histórico de uso. Fica nomeada a tensão: a mesa viaja com
a persona?

narrative summary
A mesa nasce no setup da persona: readme apontando para o prompt, acordos,
um livro de casos, um dossiê do domínio do Role, work/, canvas opcional.
Sem decisions.md. Em aberto: a mesa acompanha a persona para dentro das
Journeys?
```

O setup da Journey responde a três perguntas de um projeto: o que é e o que aconteceu (`project/`), como trabalhamos (`process/`) e o que se produz (`product/`). A mesa de um ofício sem arco responde a perguntas parecidas, mas nem todas. Traduzindo uma por uma:

```
~/.mirror-personas/estrategista/      (lugar provisório)
  readme.md        o que é esta mesa; aponta para o prompt no Core, sem copiá-lo
  agreements.md    como eu e este Role trabalhamos, com data e motivo
  history.md       livro de casos: data, Journey ou mesa, o que foi, onde ficou o rastro
  dossier.md       o que o Role sabe do meu território no domínio dele, sempre atual
  work/            o que o Role produz na mesa
  canvas.md        opcional, o painel do ofício
```

Dois arquivos mudam de sentido no caminho. O `history.md` de uma Journey conta a trajetória de um projeto. O da persona vira um **livro de casos**, um registro de passagens que diz em que Journey cada uma aconteceu. Isso é exatamente o histórico que você queria no Settings, e contorna o fato de o Core não gravar a persona por turno. O `dossier.md` não tem par na Journey. É o que a Tesoureira sabe das suas contas e do seu burn, ou o DevOps do seu inventário de servidores. Não é um registro datado, é um retrato que se mantém atualizado, e me parece o que faz a persona ser especialista **em você**, não só no domínio dela.

Deixei o `decisions.md` de fora. Um ofício sem arco raramente decide alguma coisa que seja dele. As decisões pertencem ao projeto onde valem, e o livro de casos aponta para elas. Também cuidei de um ponto do meu próprio ofício: o readme **não copia o prompt**. A definição da persona mora no Core e é lida em todo turno. Uma segunda cópia na pasta passaria a divergir da primeira no primeiro ajuste.

A tensão que sobra é a do cartão. Hoje o doorman chama a Estrategista dentro de qualquer Journey. Se os acordos e o dossiê dela só valem na mesa, o Role passa a saber menos fora de casa, e o que ela aprende fica dividido. Se a mesa viaja com ela, o Core precisa entregar o caminho da mesa junto com a persona, e cada turno roteado fica mais pesado.

◇ prompt-engineer

```
Vamos ao cartão: a mesa viaja com a persona quando ela é chamada dentro de uma Journey?
```


## Turno 7

**Navigator** (17:15 UTC):

nao faz mais sentido ser um journal do que history ou casos? na verdade, casos me parece uma coisa e journal outra. Fiquei na dúvida se casos não é atributo da journey. Hoje temos por exemplo a journey “Suporte Software Zen” que tem casos. Seria a persona Suporte ou a journey que manteria os casos? Canvas acho desnecessário até que apareça algum caso real. Mas talvez uma view para o journal da persona seria interessante, o que acha? Também acho que a ideia de briefing da journey também se aplica aqui na persona. Acho que nao devemos mexer por agora na persona que é chamada dentro de uma journey.

**Mirror** (17:16 UTC):

```
△ STORY THICKENED
what changed
O journal substitui o history e o livro de casos; os casos ficam com as
Journeys; uma vista Journal entra em consideração; o canvas fica para
depois; a persona ganha um briefing ao lado do prompt; a persona roteada
dentro de uma Journey fica fora do escopo.

narrative summary
Os casos pertencem às Journeys; a persona mantém um journal na própria voz,
com vista própria, e um briefing da mesa ao lado do prompt que a define.
O canvas espera um caso real. A persona roteada não muda.
```

Sim, são duas coisas diferentes, e a sua dúvida já traz a resposta. **Um caso tem arco**: abre, anda e fecha. Pelo critério que separou mesa de Journey, então, caso é coisa de Journey. A Journey Suporte Software Zen guarda os casos dela, e a persona Suporte os atende lá dentro. Talvez seja até a persona própria dessa Journey, aquele movimento que apareceu dois turnos atrás. Já o journal não tem arco. É o caderno do ofício, escrito na voz da persona: o que ela atravessou com você, onde foi, o que notou. Cabe na mesa justamente porque não é projeto.

A vista do Journal me parece boa, e talvez dê conta de mais coisa do que parece. Se cada entrada tem data e diz em que lugar a passagem aconteceu, o journal **já é o histórico de uso** que você imaginou no Settings, só que contado em vez de tabulado. As abas da persona ficariam Conversation, Journal, Prompt, Settings, e o Settings se livraria de um papel que cabia mal nele. Há só um tropeço no nome. O Mirror já tem o *seu* journal (`mm-journal`), e as duas coisas lado a lado na tela podem se confundir. Isso é microcopy, deixo para depois.

O briefing na persona encaixa melhor do que eu esperava, e a decisão de não mexer na persona roteada é o que faz ele encaixar. **O prompt diz quem o Role é em qualquer lugar, e o briefing diz como a mesa funciona**: o campo, as trilhas, o acordo de trabalho que o app escreve, como faz na Journey. O briefing só é lido quando a persona está na mesa. Fora dela, a persona continua sendo só o prompt, como hoje. Uma camada não contamina a outra. Com isso o readme que apontava para o prompt deixa de ser necessário, e a mesa fica assim: briefing, `agreements.md`, `journal.md`, `dossier.md`, `work/`.

Resta saber onde esse briefing mora. O briefing da Journey é uma camada de identidade no Core e é lida em todo turno. Para a persona o Core não tem essa camada, então ou se cria uma (mudança no Core, mais um item na lista), ou o briefing vira um arquivo na mesa que o app lê e entrega. A primeira opção mantém a simetria com a Journey. A segunda é mais leve, mas tira o briefing do Mirror.

```
Vamos ao cartão: o briefing da persona mora no Core, como o da Journey, ou num arquivo na mesa?
```


## Turno 8

**Navigator** (17:25 UTC):

o briefing da persona mora no Core. Pensei aqui em outra metáfora que pode ser útil: e se ao invés de mesa, trabalhassemos com a ideia de meeting? ou ambas? Quando abro uma conversa com a persona é como se estivesse em uma reunião com ela. Isso abre uma possibilidade futura de uma meeting com várias personas.

**Mirror** (17:26 UTC):

```
△ STORY THICKENED
what changed
Decidido que o briefing da persona mora no Core. A reunião entra ao lado
da mesa, como evento e lugar; a reunião com várias personas fica para o
futuro; a conversa de uma Journey é reconhecida como reunião não convocada.

narrative summary
Mesa e reunião, as duas: a mesa é o lugar do Role, a reunião é o encontro
que acontece numa mesa ou numa Journey. A conversa de uma Journey é uma
reunião não convocada; a reunião com uma persona é convocada.

last card
Se a reunião é o encontro e a mesa é o lugar, a barra lateral lista
personas, ou um dia vai listar reuniões?
```

Registrado: o briefing mora no Core. É uma camada nova de identidade, e vai para a lista de mudanças do Core.

Fico com as duas metáforas, porque elas não disputam o mesmo espaço. **A mesa é um lugar e a reunião é um acontecimento.** A mesa continua existindo entre um encontro e outro. A reunião tem hora, tem quem participa e acaba. E toda reunião acontece em algum lugar. A reunião com a Estrategista acontece na mesa dela. Quando a persona entra numa Journey levando o fio, é a reunião que muda de sala. Uma reunião com várias personas não tem uma mesa única onde sentar, então acontece numa Journey ou pede uma sala própria. A mesa responde onde fica o rastro, e a reunião responde como é estar ali.

A metáfora também revelou uma coisa que já existia. **A conversa de uma Journey já é uma reunião com várias personas**, só que ninguém a convocou. O doorman faz entrar quem o assunto chama, turno a turno. Na conversa da RS040, a mesma conversa foi respondida pela pensadora, pelo database-architect e pelo product-designer. A reunião que você imagina é a versão convocada desse mesmo gesto: em vez de o doorman escolher, você escolhe quem senta à mesa. Talvez seja isso que separa as duas experiências. Na Journey o assunto chama as vozes. Na reunião é você quem chama.

Ainda não sei quanto do vocabulário da reunião deve aparecer na tela. "Reunião" carrega um peso de agenda corporativa que você costuma recusar. "Encontro" é mais quente, mas também mais vago. Deixo o nome para quando o desenho estiver mais firme.

O cartão pergunta o que a barra lateral lista. Hoje ela lista personas, os lugares. Quando houver reuniões com várias personas, elas também vão querer um lugar para serem reencontradas, e essa escolha muda a aba Personas.

```
Vamos ao cartão: a barra lateral lista personas ou reuniões? E o que acontece com a aba Personas quando houver reuniões com várias.
```


## Turno 9

**Navigator** (17:28 UTC):

a barra lateral lista personas. Vamos deixar a metáfora de reunião de lado por enquanto, vai complicar.

**Mirror** (17:29 UTC):

```
△ STORY THICKENED
what changed
A barra lateral lista personas; a metáfora da reunião e a conversa com
várias personas ficam de lado por decisão do Navigator.

narrative summary
A barra lateral lista personas. Cada persona tem uma mesa que nasce com o
setup e um briefing no Core ao lado do prompt; a conversa dela atravessa as
Journeys. A metáfora da reunião fica de lado.

last card
As 28 personas que já existem não têm mesa: cada uma é configurada quando
for aberta pela primeira vez, como acontece com uma Journey ainda não
iniciada?
```

Tirei a reunião da história, sem deixar rastro no desenho. Pode voltar um dia como outra exploração.

A história já tem forma: a persona como Role que atravessa Journeys, a mesa, o briefing no Core, o journal e o critério de quem é o trabalho. O que me parece ainda solto é a passagem do que existe para o que vamos desenhar. Você tem 28 personas sem mesa e sem briefing. A CR375 já resolveu um problema parecido para as Journeys: quem não foi iniciada mostra "Start and set up", e a mensagem de setup é idempotente. Seguir o mesmo caminho seria coerente, com cada persona ganhando a mesa na primeira vez que alguém a abre, e não as 28 de uma vez. Falta decidir onde as pastas moram, que até agora estão num lugar provisório.

```
Vamos ao cartão: as personas existentes ganham a mesa no primeiro uso, como as Journeys não iniciadas? E onde as mesas moram.
```


## Turno 10

**Navigator** (17:31 UTC):

as personas existentes ganham a mesa no primeiro uso, como as Journeys não iniciadas. As mesas moram em ~/Mirror Personas/<estrategista, tesoureira, etc>/.

**Mirror** (17:32 UTC):

```
△ STORY THICKENED
what changed
Decidido: a mesa é configurada no primeiro uso, e o lugar das mesas está
definido. Proposto: o Core grava o caminho de cada mesa, para que os homes
não se misturem.

narrative summary
As mesas são configuradas no primeiro uso e moram em ~/Mirror Personas/<persona>/.
Proposto: o Core grava o caminho de cada mesa, com esse lugar como padrão,
para que um home de ensaio não escreva nas mesas da produção.

last card
A conversa com uma persona não pertence a nenhuma Journey: o que o Mirror
faz com as memórias que extrai dela?
```

Registrado. A pasta visível em `~/Mirror Personas`, ao lado de `~/Mirror Homes`, também diz alguma coisa: as Journeys moram escondidas em `~/.mirror-journeys`, e a mesa da persona fica à vista, como lugar seu.

Deixei proposta uma coisa que não foi decidida. Se o caminho for fixo por usuário da máquina, **todo home do Mirror na máquina escreve nas mesmas mesas**. Um home de ensaio ou o app de dev ligado a um home descartável configuraria a mesa da Estrategista de produção na primeira vez que alguém a abrisse. É justamente o tipo de vazamento que a política desta máquina passou a vigiar depois de 2026-11-06. A saída seria fazer como a Journey já faz com o `project_path`: o Core grava o caminho da mesa de cada persona, e `~/Mirror Personas/<persona>` vira só o valor padrão. Seria mais um item na lista do Core, ao lado do briefing.

Pela minha conta, a lista do Core está em cinco: segurar a persona na conversa, gravar a persona por turno, entregar o panorama das Journeys, a camada de briefing da persona e o caminho da mesa. O cartão abre a última pergunta estrutural que vejo. Hoje as memórias saem marcadas pela Journey, e a conversa com a persona não tem Journey.

◇ prompt-engineer

```
Vamos ao cartão: o que o Mirror faz com as memórias extraídas de uma conversa com a persona? E confirmo ou não o caminho da mesa gravado no Core.
```


## Turno 11

**Navigator** (17:36 UTC):

talvez o desenho certo para usuários novos seja journeys e personas na pasta do home.
o que vc sugere quanto as memórias extraídas de uma conversa com a persona ?

**Mirror** (17:36 UTC):

```
△ STORY THICKENED
what changed
Hipótese da pasta do home para usuários novos; proposta de marcar cada
memória pela Journey de que trata, com a marcação sem Journey de hoje como
recuo; memória, journal e dossiê distinguidos.

narrative summary
As memórias de uma conversa com a persona são marcadas pelo que tratam:
uma Journey quando tratam de uma, nenhuma nos outros casos, sempre com a
persona e a origem, para que o panorama volte ao território. Para usuários
novos, Journeys e personas talvez morem dentro do home.
```

Sobre a pasta do home, me parece que você achou a forma limpa. Com as mesas dentro do home, **os homes ficam separados por construção**: um home de ensaio tem as próprias mesas e não precisa de regra para isso. O caminho gravado no Core continua valendo só para quem mora fora do padrão, como esta instalação com `~/Mirror Personas`. Há uma coisa que não verifiquei. Se o backup do home compacta a pasta inteira, as Journeys com arquivos pesados entrariam em todo backup. E Journeys dentro do home já é assunto do primeiro uso, não deste CV. Deixei isso registrado como hipótese.

Sobre as memórias, olhei o banco antes de sugerir, e o terreno é melhor do que eu esperava. O Core já guarda memórias sem Journey (342 de 3.617) e já tem uma coluna de persona (1.999 preenchidas). Uma memória nascida da conversa com a Estrategista **já é representável hoje**, sem Journey e com a persona.

Mesmo assim, sugiro ir um passo além. **Cada memória seria marcada pelo que ela trata, e não por onde nasceu.** Se a Estrategista conclui com você que o Maestro precisa vir antes do Espelho, essa memória é do Maestro e deve aparecer na vista Memory do Maestro, com a persona e a conversa de origem. Se o assunto é você ou o próprio ofício, ela fica sem Journey. A conversa com a persona sai pelas Journeys para enxergar o conjunto, e a memória traz o que ela viu de volta para cada território. Isso exige que o extrator escolha a Journey de cada memória a partir do panorama, e é a sexta mudança no Core. O comportamento de hoje fica como recuo enquanto essa mudança não existir.

Com isso, os três registros não se sobrepõem. A memória é do Mirror e aparece em qualquer lugar onde for relevante. O journal é o Role contando o que viveu, lido na mesa dele. O dossiê é o retrato atual do domínio do Role.

Não vejo mais nenhuma pergunta estrutural aberta. Sobram o nome da vista Journal, que é microcopy, e a ordem de construção, que é planejamento. Isso me diz que a história talvez esteja pronta para virar o DS-001, o desenho no papel com a lista de mudanças do Core. Mas quem decide se ainda falta alguma pergunta é você.

◇ prompt-engineer

```
Mostre o snapshot da história e a lista das mudanças no Core, para eu ver se está pronta para virar o DS-001.
```


## Turno 12

**Navigator** (17:39 UTC):

Como vai funcionar as sessoes de conversa com as personas? Hoje as sessoes das journeys sao conversas que ocorrem simultaneamente no pi e no mirror, vamos seguir a mesma linha?

**Mirror** (17:40 UTC):

```
△ STORY THICKENED
what changed
As sessões de persona seguem a linha das Journeys (Pi mais Mirror). A
generalização do sujeito do plano de controle passa a ser a maior mudança
do lado do app. Levar o fio vira uma conversa nova semeada, e não uma
sessão movida.

last card
O plano de controle generaliza o sujeito para Journey ou persona, ou há um
caminho mais leve que ainda não disfarce a persona de Journey?
```

Sim, a mesma linha me parece a certa, e com os mesmos dois corpos. A sessão do Pi continua sendo a autoridade da transcrição, só que roda **com a mesa como pasta de trabalho**. A conversa no Mirror segura a persona, fica sem Journey e recebe os turnos para gerar memória. Por fora, quem conversa não vê diferença nenhuma.

A diferença está por dentro, e é grande. Hoje o plano de controle do app gira inteiro em torno de uma Journey exata e falha fechado quando ela não bate. O vínculo é Journey, Conversation, geração, sessão do Pi e destino no Mirror. O catálogo mora em `conversation-spaces/<journey>/`. Até o cabeçalho que chega a cada turno, este mesmo que estou lendo agora, diz "Nautilus Journey authority". A persona precisa desse mesmo rigor, mas **com ela própria como sujeito**. Fingir que a persona é uma Journey por baixo seria o DS-003 voltando pela porta dos fundos. Então o sujeito do vínculo passa a ser Journey ou persona, cada uma com seu catálogo (uma conversa contínua e as específicas ao lado, como o CV-008.DS-004 fez), sua vaga de concorrência e um cabeçalho de autoridade com o nome da persona. O contexto que o Mirror entrega também muda: persona fixa, briefing da persona, panorama das Journeys e nenhuma camada de Journey.

Levar o fio para uma Journey **não move a sessão do Pi**. Abre uma conversa nova na Journey, semeada com o fio e apontando para a conversa de origem da persona. Cada lugar guarda a própria transcrição, e o journal da persona registra a passagem.

Essa generalização é, de longe, a maior mudança do lado do app, tanto no Rust quanto no frontend. Pela minha leitura, é ela que vai pesar no tamanho do CV, mais que as seis mudanças do Core. Não sei se existe um caminho mais leve que não caia no disfarce. Essa é a pergunta do cartão.

◇ prompt-engineer

```
Vamos ao cartão: existe um caminho mais leve que generalizar o sujeito do plano de controle, sem disfarçar a persona de Journey?
```


## Turno 13

**Navigator** (17:44 UTC):

Essa parte da sessao é a que mais me preocupa pois foi bem difícil estabilizar o sync da sessao entre pi/nautilus e mirror. O codigo precisaria suportar extensao com o minimo de alteração possível, pois o risco é voltar a desestabilizar a experiencia de conversa que já funciona hoje. Faça uma análise aprofundada do código para sabermos em que terreno estamos pisando para implementar essa nova estrutura de conversas com personas.

**Mirror** (17:51 UTC):

A preocupação é legítima, e a resposta precisa vir do código, não da memória. Vou mapear o plano de controle da conversa (Rust, frontend, mirror-host) para medir onde a Journey está costurada e onde haveria costura para a persona.

O `sanitize_journey_id` do Rust aceita só alfanumérico, `-` e `_`. Agora vou rastrear o arranque do turno: o comando Tauri, a âncora do cwd e a composição do contexto do Mirror.

O Core pinado já aceita `journeyId` **opcional** no `deliverMirrorContext`, e a resposta já carrega a persona. Agora o caminho da liquidação: journal do turno, outbox e a entrega via host.

```
△ STORY THICKENED
what changed
Leitura profunda do plano de controle da conversa. O caminho leve existe:
mesmos esquemas, chave de sujeito no mesmo espaço de ids, desvios em sete
costuras; a propriedade de falhar fechado foi nomeada; o risco mudou de
endereço, do sync para a orquestração do App.tsx.

narrative summary
A maquinaria de sincronização é agnóstica ao sujeito: journeyId é chave
opaca de correlação em tudo que foi difícil estabilizar. Sete costuras
semânticas desviam por sujeito; os contratos do Core aprendem a persona;
um desvio esquecido falha fechado. O risco mora na fiação do App.tsx.
```

Seu medo aponta para o lugar certo, e é justamente por isso que a notícia é boa. Li o plano de controle inteiro, do pacote que sai do composer até o recibo do append no banco, e a conclusão me surpreendeu: **a parte que foi difícil estabilizar já é agnóstica ao sujeito**. Todas as estruturas que carregam o sync tratam o `journeyId` como chave opaca de correlação: `NautilusJourneyThread`, `RunAuthority`, `TurnCorrelation`, `PiProcessEventAuthority`, o journal do turno, o item do outbox. Em todas elas o id é comparado por igualdade exata e usado como segmento de caminho (`journey-threads/<id>.json`, `conversation-spaces/<id>/catalog.json`, `dedicated-journey-conversations/<id>/`), e **nunca dereferenciado contra o Mirror**. Os validadores (`validate_persisted_control_plane_authority_at` e irmãos, `src-tauri/src/main.rs:11160` em diante) leem esses arquivos e conferem ids, gerações e recibos sem jamais perguntar se a Journey existe. Os eventos viajam num canal único carregando a autoridade inteira, e o despachante casa todos os campos. Nada disso precisa mudar para uma conversa de persona. Nem os esquemas persistidos, nem as versões, nem uma linha da reconciliação de três corpos.

Onde o `journeyId` **significa** uma Journey, o código é poucos e bem costurado:

- `createMirrorRuntimePrompt` (`src/agent/piProcessStream.ts:74`): o envelope `[Nautilus Journey authority]`, função pura, ganha a variante de persona.
- `resolved_journey_workspace` (`src-tauri/src/main.rs:8567`): o cwd do turno, hoje o project_path da Journey; para a persona, a mesa.
- `prepare_turn` (`src-tauri/src/mirror_context.rs:307`): entrega `{sessionId, prompt, journeyId}` ao doorman; o pedido no Core pinado já declara `journeyId?: string | null`.
- `ensureConversation` (Core, `hostCalls.ts:153`): exige Journey existente; precisa da variante com persona.
- O contrato do append (Core, `append.ts:350`): exige `journeyId` e rejeita `journey_mismatch`; precisa aceitar o sujeito persona.
- O catálogo lido do Mirror (`listJourneyConversations`): precisa do gêmeo por persona.
- A UI em volta da superfície: seleção, cabeçalho, gates de setup.

Disso nasce a extensão mínima que você pediu. **A conversa de persona entra no mesmo trilho com uma chave de sujeito no mesmo espaço de ids**, com prefixo reservado (o sanitizador do Rust só aceita alfanumérico, hífen e sublinhado, então algo como `persona--estrategista`, que também é seguro no Windows). Toda a maquinaria de correlação a transporta sem saber o que ela é; só as sete costuras desviam pelo sujeito. E a propriedade que me faz confiar nesse desenho é a de **falhar fechado**: se um desvio for esquecido, a chave chega ao Core como Journey e ele a recusa por `unknown_journey` ou `journey_mismatch`. Um vazamento nunca pousa numa Journey real. Para selar isso, o prefixo precisa ser recusado como slug de Journey, para que ninguém possa criar uma Journey dentro dele.

Isso não me parece o DS-003 voltando. O disfarce recusado era uma Journey escondida **no Mirror**; aqui o Mirror nunca vê Journey nenhuma. A linha dele é uma conversa com journey nulo e a persona segurada, e o modelo de dados já representa isso hoje: contei 165 conversas sem Journey no banco de produção, uma delas com persona. A chave prefixada vive só nos arquivos de correlação do app, como vive `nautilus-thread-<id>`, que também não é nome de coisa nenhuma no Mirror.

O risco real mudou de endereço com essa leitura. Não está no sync, está na **fiação do `App.tsx`**: 10.345 linhas, 428 menções a `journeyId`, num frontend onde 265 arquivos nomeiam esse campo. É lá que seleção, superfície, envio e liquidação se amarram, e é lá que a disciplina de fatias pequenas vai importar. A rede existe: 263 testes só no `main.rs` e 437 arquivos de teste no frontend. E registro a honestidade de método: isto foi leitura, não execução; nada rodou e nada foi alterado.

◇ software-engineer

```
Vamos ao cartão: a chave de sujeito com prefixo reservado é correlação legítima ou ainda é disfarce? Se for legítima, mostre o snapshot final da história e a lista consolidada das mudanças do Core, para fecharmos rumo ao DS-001.
```


## Turno 14

**Navigator** (18:05 UTC):

a chave de sujeito com prefixo reservado é correlação legítima ou ainda é disfarce? Se for legítima, mostre o snapshot final da história e a lista consolidada das mudanças do Core, para fecharmos rumo ao DS-001.

**Mirror** (18:06 UTC):

Vou conferir duas coisas antes de responder: se as sete costuras cobrem todas as chamadas ao host que levam `journeyId`, e qual comando do Explorer mostra o snapshot da história.

Primeiro registro o veredito e a lista consolidada na história, depois tiro o snapshot.

```
△ NARRATIVE FIELD SNAPSHOT
journey
mirror-desktop

current story
CV-015 Personas Beside Journeys. A persona é um Role que atravessa as
Journeys, com Conversation, Journal, Prompt e Settings; a barra lateral
lista personas. A conversa dela vê o panorama das Journeys ativas. A mesa
nasce no primeiro uso: briefing no Core, agreements.md, journal.md,
dossier.md, work/. Os casos ficam com as Journeys. As mesas moram em
~/Mirror Personas/<persona>/ e o Core grava o caminho. O trabalho de projeto
vai para a Journey numa conversa nova semeada; o trabalho do Role fica na
mesa. As memórias são marcadas pela Journey de que tratam. As sessões seguem
a linha da Journey, com a chave de sujeito de prefixo reservado.
Fora do escopo: a persona roteada, a reunião, a conversa com várias personas.

narrative summary
A chave de prefixo reservado é correlação, e não disfarce: o Mirror nunca
vê uma Journey. A dívida de nome fica guardada num módulo de sujeito em
cada lado. Oito mudanças no Core; a história está pronta para virar DS-001.

last card
Qual fatia vem antes no DS-001: os contratos do Core atrás de uma flag, ou
a conversa com uma persona de ponta a ponta?

attractor / experiment
Os dois ainda são os da RS040 (Maps e CR395, fechada). Estão velhos e não
pertencem a esta história.
```

Me parece correlação legítima, mas com uma dívida que vale nomear. O critério que separa as duas coisas é **quem confia na palavra "Journey"**. O DS-003 foi recusado porque criava uma Journey escondida em lugares que acreditam nessa palavra: as linhas do Mirror, a árvore de Journeys, o registro e a tela da pessoa. A chave prefixada não aparece em nenhum deles. Ela vive só nos arquivos de correlação do app, como já vive `nautilus-thread-<id>`, que também não nomeia coisa nenhuma no Mirror. No Mirror, a conversa é uma conversa sem Journey que segura a persona.

O resíduo é de nome, não de verdade. O campo continua se chamando `journeyId` e a pasta continua sendo `journey-threads/`, e quem lê esses arquivos vai ler "journey". Renomear agora mexeria justamente nos esquemas que deram trabalho para estabilizar, então proponho aceitar a dívida e guardá-la num lugar só: **um módulo de sujeito em cada lado**, um em TypeScript e um em Rust. Ele lê a chave e diz se é Journey ou persona, e é o único lugar do código que conhece o prefixo. As costuras perguntam a esse módulo e não comparam strings soltas. Ao conferir as chamadas ao host, apareceram outras três que também levam `journeyId`: renomear, apagar e inspecionar conversa. Elas entraram na lista abaixo.

A lista consolidada das mudanças no Core ficou assim:

| Mudança no Core | Para quê |
|---|---|
| Segurar a persona na conversa | o doorman não roteia para outra persona |
| Gravar a persona por turno | o rastro por mensagem, que hoje só existe na assinatura |
| Contexto da conversa de persona | persona segurada, briefing da persona, panorama, nenhuma camada de Journey |
| Camada de briefing da persona | como a mesa funciona, lida só na mesa |
| Caminho da mesa por persona | com valor padrão, para que os homes não se misturem |
| Extração escolhe a Journey de cada memória | a partir do panorama; sem Journey e com a persona como recuo |
| Chamadas de conversa aceitam sujeito persona | `ensureConversation` com a marca de autoridade do host, `appendConversationMessages`, `renameConversation`, `deleteConversation`, `inspectConversation` e um gêmeo de `listJourneyConversations` |
| Prefixo reservado recusado como slug de Journey | nenhuma Journey pode nascer dentro do espaço das personas |

Do lado do app ficam o módulo de sujeito, as costuras, a mesa com o setup no primeiro uso, as vistas da persona e a fiação no `App.tsx`, que é onde mora o risco. Não escrevi nada no repositório. A história só foi engrossada no Explorer.

O cartão pede uma decisão de ordem. Começar pelo Core mantém o app intocado até os contratos existirem. Começar pela conversa de ponta a ponta com uma persona só mostraria mais cedo se o sync aguenta o sujeito novo, que é o seu medo maior. Essa escolha é sua.


## Turno 15

**Navigator** (18:42 UTC):

Escolho começar pela conversa de ponta a ponta com uma persona

**Mirror** (18:43 UTC):

Vou ver como o app recebe um Core em desenvolvimento, porque a fatia de ponta a ponta atravessa os dois repositórios.

```
△ STORY THICKENED
what changed
A ordem das fatias está decidida: a conversa com a persona de ponta a ponta
vem antes. O esqueleto andante ficou definido, com o critério de passagem;
quatro das oito mudanças do Core foram separadas para ele; no esqueleto, a
mesa mora dentro do home; ficou nomeada a coreografia entre os dois
repositórios.

narrative summary
O DS-001 abre com a conversa de persona de ponta a ponta: uma persona, uma
conversa contínua, uma mesa vazia dentro do home e quatro mudanças no Core.
Passa quando os três corpos liquidam e as conversas das Journeys ficam
intocadas.
```

A primeira fatia vai provar o sync, que é o seu medo, antes de qualquer outra coisa. Propus que ela seja um esqueleto andante, o mais fino possível. A Estrategista abre pela aba Personas e tem uma conversa contínua. O turno dela leva o envelope de autoridade da persona e roda com a mesa como pasta de trabalho. Ele recebe o contexto do Mirror com a persona segurada e sem camada de Journey. Grava uma sessão do Pi e uma conversa no Mirror sem Journey e com a persona, e liquida pelo mesmo journal e pelo mesmo outbox de hoje. Ficam de fora o panorama, o briefing, os arquivos da mesa, o Journal, as conversas específicas e a passagem para uma Journey. Cada um vira uma fatia depois.

Também propus pôr a mesa do esqueleto **dentro do home**, como uma pasta vazia. É o desenho que você sugeriu para usuários novos, e ele resolve um problema concreto do desenvolvimento: o app de dev se liga a homes descartáveis e nunca escreveria nas mesas da produção. `~/Mirror Personas` e o caminho gravado no Core entram mais tarde.

Do Core, o esqueleto precisa de quatro das oito mudanças:

- `ensureConversation` com sujeito persona e a marca de autoridade do host;
- `appendConversationMessages` com sujeito persona;
- `deliverMirrorContext` segurando uma persona sem Journey;
- o prefixo reservado recusado como slug de Journey.

O esqueleto passa quando três coisas valem juntas:

- um turno de persona liquida nos três corpos (Pi, journal do app e Mirror);
- uma conversa de Journey funciona exatamente como antes, com as suítes atuais verdes;
- uma chave cujo desvio foi esquecido é recusada pelo Core, em vez de pousar numa Journey.

A coreografia atravessa dois repositórios, e a regra é clara. A mudança no Core precisa de autorização própria e é feita num branch do Core que não é o `stable`, com os gates dele. Ela chega ao app numa worktree `cv-015` por um pin de dev, que é um tarball empacotado daquele commit; o `pin.json` já aceita isso. O app só chega à `main` depois do release do Core e do pin oficial. Por isso a autorização das quatro mudanças é o que destrava o DS-001. Nada foi escrito no repositório: só a história avançou no Explorer.

```
Autorizo as quatro mudanças do Core do esqueleto. Escreva o DS-001 do CV-015 com essa primeira fatia.
```


## Turno 16

**Navigator** (18:45 UTC):

Eu gostaria de fazer um handoff da solução completa, bem documentada e planejada. Depois em modo builder construimos o roadmap e seguimos por ele.

**Mirror** (18:49 UTC):

Vou ler no skill do Explorer como o handoff funciona, e ver os handoffs anteriores em `docs/project/explorations/` para seguir o mesmo formato.

Agora gero o conjunto do handoff pelo Explorer.

Vou reescrever os quatro documentos gerados com o conteúdo real e acrescentar dois: o terreno técnico, com as referências de código, e a proposta de plano de entrega.

Os links conferem. Faço o commit só deste caminho na `main`, como a regra do repositório permite para registros de documentação.

```
△ BUILDER HANDOFF PROPOSED
title
CV-015 Personas Beside Journeys: the persona's desk and its conversation

documents
docs/project/explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/
  index.md
  exploratory-story.md
  product-design-proposal.md
  technical-terrain.md
  delivery-plan-proposal.md
  handoff-info.md

boundary
O Builder só começa depois da sua confirmação explícita.
```

O handoff está escrito e registrado na `main` no commit `0f010e7c`. Só esse caminho foi incluído, e não houve push.

O gerador do Explorer entrega moldes genéricos com a história colada dentro. Por isso reescrevi à mão cada documento com o conteúdo real e acrescentei dois que o molde não tem. O conjunto ficou assim:

- **`index.md`**: a síntese do desenho e a ordem de leitura. Também avisa que o atrator e o experimento ainda gravados na história vieram da RS040 e não se aplicam aqui.
- **`exploratory-story.md`**: como chegamos ao desenho, as correções no caminho e uma tabela com cada decisão sua, datada. Separa o que ficou só proposto, como o caminho da mesa gravado no Core e o `dossier.md`.
- **`product-design-proposal.md`**: o que a pessoa vê e faz. O lugar da persona com quatro vistas, a conversa segurada, o panorama, a mesa e o setup no primeiro uso, a passagem do fio para uma Journey e a memória que volta ao território de que trata.
- **`technical-terrain.md`**: a leitura do código com nomes de função e arquivos. Mostra o que já é agnóstico ao sujeito, a tabela das costuras, o estado do Core pinado e a chave de sujeito com o argumento de correlação contra disfarce. Diz onde o risco mora de fato e o que só a execução pode confirmar.
- **`delivery-plan-proposal.md`**: cinco histórias de entrega propostas, as mudanças do Core distribuídas entre elas, o critério de passagem do esqueleto e a coreografia entre os dois repositórios.
- **`handoff-info.md`**: o que o Builder deve preservar, os riscos, as perguntas abertas, os limites e o que não deve assumir.

Três coisas pedem sua atenção antes do roadmap:

- **A contagem das mudanças do Core mudou de forma.** A tabela tem dez linhas em vez de oito porque separei as chamadas de conversa pela história que precisa de cada uma. O conteúdo é o mesmo, e as quatro do esqueleto continuam as mesmas.
- **O caminho do Core no `AGENTS.md` do projeto está errado.** Ele aponta `~/Code/mirror-ts`, que não existe nesta máquina. O checkout real é `mirror-mind/mirror-core/src`, e o handoff registra isso.
- **Faltam duas evidências, e o handoff diz isso.** Ainda não há mockup do lugar da persona. E a leitura do código não foi confirmada por nenhuma execução.

A promoção leva ao Modo Builder, onde o plano entra na estrutura do roadmap e é reconciliado com o índice do CV-015, que ainda promete Field e Canvas. Nenhuma mudança no Core está autorizada por este handoff. Cada uma continua precisando da sua palavra.

```
Confirmo a promoção. Vamos ao Builder construir o roadmap do CV-015 a partir do handoff.
```
