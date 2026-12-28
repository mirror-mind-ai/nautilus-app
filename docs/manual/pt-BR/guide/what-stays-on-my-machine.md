---
source: 6c946794ccd61d9e06843215722fd8b9efd9bfe47707ae78ee7fa84a82bc3df4
---

[English](../../guide/what-stays-on-my-machine.md) · Português

# O que fica na minha máquina

O Nautilus guarda o seu trabalho no seu computador. Este capítulo diz o que sai dele, o que uma desinstalação deixa para trás, onde o app guarda as suas conversas e o que é um Mirror home. A página de privacidade de onde ele vem é [docs/privacy.md](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/privacy.md).

## O Nautilus envia as minhas conversas para algum lugar?

Não para a publicadora do app. As suas conversas, o seu Mirror e os arquivos das suas Journeys ficam no seu computador. O app não tem telemetria, análise de uso, relatório de falhas nem conta, e a publicadora do app não tem servidor que guarde o seu Mirror, as suas conversas, os arquivos das suas Journeys ou os seus prompts.

O que sai do computador:

- **Os seus prompts, o contexto do seu Mirror e as respostas viajam até o provedor de modelo que você conectou** em Settings, sob os termos e a política de privacidade do próprio provedor. Esse tráfego não passa pela publicadora do app.
- **A resposta final do agente vai ao modelo próprio do app, no OpenRouter.** Quando um turno termina, o app envia a mensagem que o encerra, e nada mais do turno (nem a sua mensagem, nem os comentários do agente, o raciocínio ou as ferramentas dele), direto à API do OpenRouter com a sua chave do OpenRouter, para que um modelo pequeno escreva a linha que o Activity mostra sob o nome. O custo entra na conta dessa chave. Sem chave guardada, ou com **Write a line for each finished turn** desligado em Settings, nada é enviado.
- **Os pedidos do próprio app vão ao seu host de atualização.** A verificação de atualização pergunta a `updates.mirrormind.sh` se existe uma versão mais nova. O pedido leva a versão e a plataforma do app e, como qualquer pedido web, o endereço de onde vem, que o host guarda nos seus registros comuns de servidor. Ele não leva nada do seu Mirror nem do seu trabalho. Uma atualização só é instalada quando você a aceita.
- **Quando você instala a transcrição de voz, o componente dela é baixado do mesmo host**, uma vez, e só quando você aceita. As suas gravações nunca saem do computador.
- **O app instala o próprio Pi, o motor do agente, e, quando você conecta o Claude, o próprio Claude Code**, baixando-os do registro npm. Cada pacote é conferido antes de ser usado, e nenhum script de pacote é executado.

O canvas de uma Journey que o agente desenha em HTML aparece num quadro onde nenhum script roda. Ele carrega as imagens que o desenho nomeia, do endereço que o agente escreveu, então esses hosts recebem um pedido comum de imagem vindo do seu computador.

## Se eu desinstalar o Nautilus, perco o meu Mirror e as minhas conversas?

Não. Desinstalar remove o programa e não os seus dados: o seu Mirror home, a pasta do próprio app e a pasta do Pi continuam onde estavam, então uma instalação futura os encontra de novo. Apagá-los é um ato à parte, feito por você no seu gerenciador de arquivos.

## Onde ficam em disco as conversas das minhas Journeys?

O app guarda o seu estado de trabalho de cada Mirror home na sua pasta de dados do app, que leva o nome do identificador do app. Para o app de release o identificador é `ai.mirrormind.nautilus`, e para a build de desenvolvimento é `ai.mirrormind.nautilus.dev`.

- macOS: `~/Library/Application Support/ai.mirrormind.nautilus/`
- Linux: `~/.local/share/ai.mirrormind.nautilus/`

Dentro dela, `homes/<home id>/` guarda uma pasta por Mirror home que o app já vinculou, e nela o estado das conversas das suas Journeys, em pastas como `pi-sessions/`, `journey-threads/` e `dedicated-journey-conversations/`.

Este manual não dá o caminho do Windows, porque ele não foi lido numa máquina Windows. E as pastas citadas aqui são onde o app guarda o seu estado, não uma afirmação de qual delas é o único registro do que foi dito.

## O que é um Mirror home, e por que o app mostra "Create your Mirror"?

Um Mirror home é a pasta do seu computador que guarda as suas Journeys, conversas e memória. A primeira tela diz: "Your Mirror keeps your Journeys, Conversations and memory in one folder on this computer. Nothing outside it is written."

**Create your Mirror** aparece quando o app não tem nenhum Mirror home vinculado. A tela pergunta duas coisas, "What should your Mirror call you?" e "Your Mirror name", mostra a pasta que vai criar (por padrão em `~/Mirror Homes`) e oferece **Create my Mirror**, **Create it in another folder…** ou, se você já tem um home que o Nautilus criou, **Open an existing Mirror home…**.

Se um home que o app abriu antes não puder mais ser aberto, a mesma tela diz isso e deixa você criar um novo ou abrir outro.

Se a própria instalação estiver incompleta, o app abre em **Install Nautilus again**. O seu Mirror home não é afetado: as suas Journeys, conversas e memória abrem como antes assim que o Nautilus for instalado de novo.

## Posso ter mais de um Mirror?

Pode. Em Settings, na aba **Mirror**, a seção **Mirror home** oferece **Add a Mirror…** ao lado de **Choose Mirror home…**. Ele abre a tela do primeiro uso, com o título **Add a Mirror** e as suas duas portas: criar um Mirror, ou abrir um que já existe, com a mesma revisão do primeiro uso. **Cancel** volta para o Mirror que estava aberto, sem mudar nada.

Criar ou abrir um Mirror liga o app a ele e recarrega a janela, que passa a mostrar as Journeys desse Mirror. O Pi, os seus provedores de modelo, as suas chaves e o modelo pertencem ao app e não a um Mirror, então o segundo Mirror não pede nada disso de novo. O Mirror que você deixou fica no disco como estava, e **Choose Mirror home…** o abre de novo.

Enquanto um agente trabalha, numa Journey ou na conversa de uma persona, o app não abre outro Mirror, porque recarregar a janela cortaria o turno. Ele diz "An agent is working in" e onde, "Wait for its turn to end, or stop it, then open another Mirror." Quando não consegue saber se há um agente trabalhando, pede que você tente de novo em um instante.
