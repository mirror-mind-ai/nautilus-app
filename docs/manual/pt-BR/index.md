---
source: 4ea5d5bdb5312587b9cea969f7a9aab03e9e56b2401052ac87a3e774a3aef0c3
---

[English](../index.md) · Português

# O Manual do Nautilus

Como instalar, usar e entender o Nautilus for Mirror, o app de desktop onde você trabalha nas suas Journeys do Mirror com um agente que conhece o seu Mirror.

O manual é escrito uma vez, em inglês, e lido de duas formas: aqui no GitHub, e pelo agente dentro do app, que carrega as páginas do guia e da solução de problemas da versão instalada. Pergunte ao agente numa conversa, no seu idioma, e ele responde a partir dessas páginas e diz qual leu. Este índice e as páginas em português são para quem prefere ler aqui em português; o agente lê o inglês.

Todas as páginas do manual têm o seu par em português.

## Guia

O que uma pessoa faz com o app, passo a passo.

- [Instalar e atualizar](guide/install-and-update.md): como instalar o Nautilus no macOS, no Windows e no Linux, o que significam os avisos de cada sistema e o que acontece quando o app se atualiza sozinho.
- [O que fica na minha máquina](guide/what-stays-on-my-machine.md): o que sai do seu computador, o que uma desinstalação deixa, onde ficam as suas conversas e o que é um Mirror home.
- [Journeys e conversas](guide/journeys-and-conversations.md): como uma Journey e uma conversa se diferenciam, como o Activity mostra o fim de um turno, compactar enquanto outra trabalha, o título como manchete do cabeçalho e o que o app lembra de onde você estava.
- [Settings: provedores, voz, imagens e idioma](guide/settings.md): conectar um provedor de modelo e onde cada chave fica, o ditado por voz e se o áudio sai do computador, a imagem própria de uma Journey e o idioma dos textos iniciais dela.
- [O Journey Field](guide/the-journey-field.md): o que é o Field, apontar o agente para um arquivo, Copy full path, abrir um arquivo ou a pasta dele, o que o visualizador mostra e as imagens coladas.
- [Personas: conversar com uma e a sua mesa](guide/personas.md): conversar com uma persona pela aba Personas, o que é a mesa de uma persona, o que Start and set up cria e onde, e o que apagar uma persona deixa.
- [O que o app faz e o que o Core faz](guide/what-the-app-and-the-core-do.md): o app, o Mirror Core e o Pi, e o que cada um tem sob sua responsabilidade.

## Referência

O que o app guarda e onde, as suas configurações e o que sai do computador. Ainda não escrita.

## Solução de problemas

O que fazer quando um turno, uma atualização ou um Mirror home dá errado.

- [Quando um turno dá errado](troubleshooting/when-a-turn-goes-wrong.md): um pensamento cortado, uma Journey que não consegue carregar a conversa, um turno que termina em silêncio, um Enter duplo, uma caixa de código vazia.

## Técnico

Como o app é construído, para quem o constrói. Fica no GitHub e não é carregado pelo app. O registro dos construtores é [docs/architecture](https://github.com/mirror-mind-ai/nautilus-app/tree/main/docs/architecture).

Estas páginas não têm tradução: quem constrói o app lê o inglês.

- [How Nautilus Is Built](../technical/how-nautilus-is-built.md) (em inglês): a janela, o lado nativo e o host do Mirror, o que o app carrega e o que busca, e os três canais construídos da mesma fonte.
- [Where a Turn Goes](../technical/where-a-turn-goes.md) (em inglês): do composer ao Pi e de volta, o contexto do Mirror, e por que o fim de um turno é mais longo que a resposta.
- [Who Owns What](../technical/who-owns-what.md) (em inglês): o que o app pede ao Mirror Core, ao Pi, ao provedor do Claude e ao componente de voz, como, e onde a versão de cada um é fixada.
