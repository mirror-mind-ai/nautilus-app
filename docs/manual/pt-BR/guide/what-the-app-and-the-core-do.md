---
source: cd939de3c8424946095f1985fef7368f2785e9c02ccc7a91fbc86f8f85f12649
---

[English](../../guide/what-the-app-and-the-core-do.md) · Português

# O que o app faz e o que o Core faz

## O que o Nautilus faz por conta própria, e o que faz o Mirror Core?

Três partes trabalham juntas, e cada uma é dona de algo diferente.

- **O Nautilus, este app,** é dono da própria identidade, da navegação entre as suas Journeys e do espaço de trabalho local em torno delas, da execução do agente no seu computador com controle delimitado sobre ela, e do modo como a identidade, a memória e o contexto de Journey do seu Mirror são mostrados a você.
- **O Mirror Core** é dono da identidade canônica, da memória e das Journeys, e dos contratos pelos quais o app lê tudo isso. É onde o seu próprio Mirror vive.
- **O Pi,** o motor do agente, é dono da sessão do agente, da ascendência da transcrição dele, de quanto contexto está em uso e da compactação.

O app carrega a própria cópia do Mirror Core, fixada numa versão (para o release que este manual descreve, uma prévia publicada), e instala o próprio Pi no seu computador, então não precisa que nenhum dos dois esteja instalado à parte.

Os modelos que respondem aos seus turnos são chamados pelo Pi e pelo Core. O app só chama um modelo por conta própria para o que as suas próprias telas precisam, como a linha que o Activity mostra sob um nome: um modelo pequeno, só dele, escolhido em Settings, pela sua chave do OpenRouter.

Como o Mirror Core funciona, e o que ele pode fazer além do app, é documentado pelo próprio projeto Mirror: <https://github.com/mirror-mind-ai/mirror>. Este manual não o explica.
