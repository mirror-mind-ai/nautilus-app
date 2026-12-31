# Exploratory Story: Mirror Pocket: acesso remoto ao Nautilus local por uma tela de toque

## Source

- Journey: `mirror-desktop`
- Story id: `a6b287c8`
- Mode: Explorer Mode

## Continuous Thickening Narrative

## Problema

A pessoa quer continuar uma Conversation, ler uma resposta ou mandar uma ideia de onde estiver, sem estar diante do computador onde o Nautilus roda. Uma versão hospedada na web (Nautilus for Web) não é o que se quer: ela mudaria onde o Mirror mora. O que se quer é alcance: o Mirror continua na máquina da pessoa e outro aparelho chega até ele.

## Evidência

Foi montado um acesso por tela remota (rede privada entre os aparelhos mais compartilhamento de tela do sistema). Resultado: a rede e a velocidade não são o problema; a operação é. Clicar, arrastar, selecionar e digitar numa interface de desktop vista por tela remota num celular é difícil. O custo real está numa interface de toque, não no transporte.

## Direção

Um cliente de toque com três telas (lista de Journeys e personas, Conversation com rolagem, caixa de texto), instalável como PWA, falando com uma Porta dentro do app de desktop. A Porta é um servidor pequeno, desligado por padrão e ligado por um interruptor no app. Ela chama as mesmas funções que a janela já chama, sobre o motor de turnos existente. Há uma casa só e nenhuma cópia: a Conversation vista no celular é a mesma do computador; um turno mandado do celular fica gravado na mesma sessão. O app precisa estar aberto e o computador acordado.

Fora do escopo inicial: anexos, steering, criar ou apagar Journey, configurações, login do provedor, altitudes, canvas, acesso a arquivos.

## Pedidos mínimos da Porta

Listar Journeys e personas (nome, id, se há turno rodando). Ler uma Conversation a partir de um ponto, paginada. Enviar mensagem com id do cliente, para que reenviar não duplique; recusada como ocupada se a Journey já tem turno ativo. Acompanhar o turno por canal que empurra eventos e retoma de onde parou. Cancelar o turno. O cliente nunca envia caminho de arquivo nem nome de pasta; só ids, que o computador resolve.

## Segurança

A premissa é que quem passa pela Porta comanda um agente que executa na máquina com os mesmos poderes da sessão local. Camadas: escuta só dentro da rede privada dos aparelhos, nunca na rede local nem na internet; desligada por padrão; pareamento por código de uso único trocado por token longo e aleatório, com só uma impressão do token guardada no computador; token em todo pedido e bloqueio temporário depois de tentativas erradas; conferência da origem do pedido; o token vale só para os cinco pedidos; lista de aparelhos pareados com último uso e botão de revogar, e registro de pedidos sem conteúdo; pareamento com prazo de 30 dias e temporizador opcional desligado por padrão. Todo aparelho nasce só leitura e é promovido a escrita no computador, por gesto consciente. Risco residual: um celular desbloqueado em outras mãos pode mandar mensagens; a defesa é o bloqueio de tela, a revogação pelo computador e a remoção do aparelho da rede privada.

## Decisões já tomadas

A Porta vive dentro do app atual, atrás de um interruptor, porque o motor de turnos é muito acoplado ao shell nativo. Cancelar está incluído, com um toque extra de confirmação. O primeiro corte começa pela Porta, testada com um cliente cru. O cliente é uma PWA, não um app nativo. O nome Mirror Pocket foi escolhido pelo Navigator em 2026-12-31 (antes, Nautilus Pocket). A semana de teste da tela remota está encerrada. A máquina hospedeira atual na tomada basta; hardware é decisão fora deste handoff.

## Plano de entrega em seis passos, precedidos de um estudo

Cada passo é uma fatia vertical com tela e Porta, termina em algo que a pessoa usa no celular e é validado antes do seguinte, no app de desenvolvimento contra um home de ensaio, nunca contra o de produção.

Estudo, sem entrega: o motor roda um turno completo comandado de fora da janela? Se não, o plano muda. Verificar também se a Porta pode acompanhar um turno iniciado na janela; se não, a v1 aceita que o celular acompanhe só os que ele inicia.

I1. Conectividade e lista de Journeys e personas. Só no app de desenvolvimento, home de ensaio, escutando só na rede privada, só o pedido de listar. Não entra em release sem a I2.
I2. Segurança: interruptor, pareamento por código, token, aparelho só leitura, expiração.
I3. Ler a Conversation ao tocar numa Journey ou persona. Nenhuma leitura de Conversation antes da I2.
I4. Mandar um turno e receber a resposta só ao fim. Exige promover o aparelho a escrita.
I5. Acompanhar o turno.
I6. Cancelar o turno, com confirmação.

## Relação com outras frentes

É o irmão menor de um programa maior de uso em vários aparelhos, que compartilha dados em vez de conexão e resolve também o caso de dois computadores alternados. O Mirror Pocket compartilha conexão, tem uma casa só e não depende da identidade global desse programa. A tela de toque e a Porta podem depois servir de cliente de uma casa em servidor sempre ligado, trocando só o endereço. O handoff registra referência cruzada, sem dependência.

## Incertezas

O motor emite eventos para a janela; falta saber se eles se separam bem para outro destino (muito uso do handle do shell nativo). Falta saber se cancelar é seguro em qualquer ponto do turno. Falta saber como o login do provedor e a pasta da Journey se comportam quando o pedido vem de fora.

## Current Exploratory Story

Mirror Pocket: acesso remoto ao Nautilus local por PWA de três telas e uma Porta dentro do app do Mac, sobre o motor de turnos existente. Decisões do Navigator fechadas (ver registro anterior). Plano de entrega ajustado pelo Navigator: estudo curto antes da I1, sem entrega, para responder se o motor roda um turno completo comandado de fora da janela; I1 conectividade e lista de Journeys e personas, com a segurança adiada de propósito porque só o Navigator usa, a lista é pouco sensível e o giro de entrega fica menos complexo; I2 segurança (interruptor, pareamento por código, token, aparelho só leitura, expiração); I3 ler a Conversation ao tocar numa Journey ou persona; I4 mandar um turno e receber a resposta só ao fim; I5 acompanhar o turno; I6 cancelar o turno. Cada iteração é uma fatia vertical com tela e Porta. Salvaguardas que proponho para a decisão de adiar a segurança: a I1 roda só no app de desenvolvimento contra um home de ensaio, escutando só no Tailscale, só leitura da lista, e não entra em release sem a I2; nenhuma leitura de Conversation (I3) antes da I2.

## Narrative Summary

Plano de seis passos com estudo prévio: segurança na I2 por decisão do Navigator, com a I1 contida em desenvolvimento, home de ensaio e sem release isolada.

## Last Story Card

Exploração pronta para a proposta de handoff, com o Navigator tendo ajustado a ordem de segurança.

## Attractors

- **Um Nautilus de bolso: do celular, ler a Conversation e rolar com o dedo, escrever com o teclado do próprio aparelho e trocar de Journey por uma lista simples, falando com o Mirror que continua em casa.** (`proposed`)
  - Confirmado pelo Navigator como suficiente para o primeiro uso remoto. Fora do escopo inicial: altitudes, canvas, painéis laterais e anexos. A rede (Tailscale) já se mostrou rápida; o custo está numa tela de toque própria e num servidor que exponha o motor de turnos. A fronteira de transporte do app de hoje precisa ser aberta.

## Experiment Proposal

**Uma semana de Nautilus à distância, sem código** (`proposed`)

Antes de construir servidor ou layout móvel, medir o desejo. O Mac fica acordado e na tomada em casa. Instalar Tailscale no Mac e no celular, ativar o Compartilhamento de Tela do macOS e abrir a tela do Nautilus a partir do celular e de outro computador, pela rede privada. Durante sete dias, anotar cada acesso: de onde, para quê (ler, continuar uma Conversation, abrir uma Journey, anexar arquivo), o que doeu. Resultado esperado: dizer se basta ler e responder (servidor pequeno), se o layout móvel é o custo real, ou se o desejo era menor do que parecia.

## What Changed Through Exploration

This section should preserve the evolution of the exploration: the original question, the meaningful pivots, the corrections that changed the story, and the current point of promotion. If this document was generated from a short runtime summary, Builder should ask the Navigator whether more conversation evidence must be folded in before roadmap work starts.
