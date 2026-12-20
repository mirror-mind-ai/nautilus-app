---
source: b7d4af19519a2aeed5a1497b16a4e43c010764c6ad7d4eec2c7c14d8e7f71089
---

[English](../../guide/the-journey-field.md) · Português

# O Journey Field

## O que é o Journey Field?

É a aba **Field** de uma Journey: a árvore da pasta da própria Journey, com um visualizador ao lado. Chama-se Journey Field (antes da RS040 se chamava Agentic Field); só o nome mudou, e tudo o que segue vale sob qualquer um dos dois nomes. É o lugar da própria Journey para o agente ler e criar arquivos, e nele você vê os mesmos arquivos com que o agente trabalha. Todas as conversas da Journey usam este único Field. Selecione um item na árvore para vê-lo no visualizador, que mostra Markdown, texto simples e imagens. A árvore pode ser escondida pelo glifo no início da navegação, e a barra de ferramentas tem Back e Forward.

Desde a alpha.35 o Field lembra, para cada Journey, as pastas abertas, o arquivo mostrado e se a pré-visualização está expandida (veja [Journeys e conversas](journeys-and-conversations.md)).

## Como aponto o agente para um arquivo específico?

Clique com o botão direito no arquivo da árvore e escolha **Take to the Composer**: ele é anexado à sua mensagem como um arquivo solto, e a conversa é mostrada. Uma pasta não pode ser anexada, então essa entrada não é oferecida para ela. Para falar ao agente de um arquivo ou de uma pasta numa frase, escolha **Copy full path** e cole o caminho na sua mensagem. Levar um arquivo ao Composer é recusado, com o motivo, enquanto a conversa não está pronta, um turno está rodando ou a Journey está recarregando.

## O que o "Copy full path" copia?

O caminho absoluto do item: a pasta da Journey unida ao lugar do item na árvore. Ele é oferecido para arquivos, para pastas e para a pasta da própria Journey. Fica desabilitado, com o motivo "The Journey's folder is not known.", quando o app não sabe onde está a pasta da Journey.

## Como abro um arquivo, ou a pasta em que ele está?

O menu de botão direito da árvore tem **Open**, que abre o arquivo no programa padrão do seu sistema, e **Reveal File...** (ou **Reveal Folder...**), que o mostra no seu gerenciador de arquivos. Desde a alpha.38, um duplo clique num arquivo da árvore faz o mesmo que **Open**. Com um arquivo mostrado no visualizador, a barra de ferramentas dele tem **Open file** e **Open containing folder**; para uma pasta, tem **Open folder**.

## O visualizador mostra imagens e outros arquivos de texto?

Sim, desde a alpha.35.
- **Imagens:** PNG, JPEG, GIF, WebP e SVG são desenhados, até 20 MiB. Um SVG é desenhado como imagem, então os scripts dele não rodam.
- **Markdown:** arquivos terminados em `.md` ou `.markdown` são renderizados.
- **Qualquer outro arquivo** é mostrado como texto simples se for texto, seja qual for o nome, até 1 MiB.
- Acima disso, o visualizador diz "This file is larger than the viewer shows: 1 MiB for text, 20 MiB for an image." Um arquivo que não é texto nem uma imagem que ele desenha, como uma foto HEIC, é informado como não suportado. Um texto que não é UTF-8 válido é informado como tal.

## O que o app faz com uma imagem que colo no composer?

Uma imagem sem arquivo próprio, como uma captura de tela, é salva na pasta da Journey, em `pasted/`, como `pasted-<date>-<time>.<extension>`, e anexada. Ela precisa ser uma imagem PNG, JPEG, GIF, WebP ou BMP de no máximo 20 MB. A pasta `pasted/` se mantém fora do Git com o seu próprio `.gitignore`; apague esse arquivo se quiser que as imagens sejam commitadas. Uma imagem que você remove dos anexos continua no disco.

No Windows, um arquivo copiado no Explorer e colado é anexado onde está, e nada é copiado. No macOS, uma imagem copiada de um arquivo é guardada como cópia em `pasted/`, e outro tipo de arquivo é recusado.
