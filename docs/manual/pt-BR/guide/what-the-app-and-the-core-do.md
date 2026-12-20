---
source: 508b395c9ead70798da5d0723e9be32532878cc8f4eeaeef55d5d4c7b57fb9c6
---

[English](../../guide/what-the-app-and-the-core-do.md) · Português

# O que o app faz e o que o Core faz

## O que o Nautilus faz por conta própria, e o que faz o Mirror Core?

Três partes trabalham juntas, e cada uma é dona de algo diferente.

- **O Nautilus, este app,** é dono da própria identidade, da navegação entre as suas Journeys e do espaço de trabalho local em torno delas, da execução do agente no seu computador com controle delimitado sobre ela, e do modo como a identidade, a memória e o contexto de Journey do seu Mirror são mostrados a você.
- **O Mirror Core** é dono da identidade canônica, da memória e das Journeys, e dos contratos pelos quais o app lê tudo isso. É onde o seu próprio Mirror vive.
- **O Pi,** o motor do agente, é dono da sessão do agente, da ascendência da transcrição dele, de quanto contexto está em uso e da compactação.

O app carrega a própria cópia do Mirror Core, fixada numa versão (para o release que este manual descreve, uma prévia publicada), e instala o próprio Pi no seu computador, então não precisa que nenhum dos dois esteja instalado à parte.

Como o Mirror Core funciona, e o que ele pode fazer além do app, é documentado pelo próprio projeto Mirror: <https://github.com/mirror-mind-ai/mirror>. Este manual não o explica.
