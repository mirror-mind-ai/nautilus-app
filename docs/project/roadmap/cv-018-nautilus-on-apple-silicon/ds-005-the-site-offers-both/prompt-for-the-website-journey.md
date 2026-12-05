[< Story](index.md)

# Prompt for the Website Journey

**Status:** written 2026-12-05 for the Navigator to paste into the Journey `mirror-mind-website`. It is not sent from here: this Journey does not write into another one. The plan it serves is [the plan of DS-005](plan.md).

The text between the lines is the prompt, in Portuguese, as the Navigator would say it.

---

Quero preparar as páginas do Nautilus para oferecer dois downloads de macOS: um para Mac com chip Apple e outro para Mac com chip Intel. A ideia é fazer o trabalho agora, num branch e num pull request em rascunho, e **não mesclar** até eu dizer. Mesclar na `main` publica o site na hora, e hoje só uma pessoa usa a versão para chip Apple.

**O que mudou no app (Journey `mirror-desktop`, já publicado em 2026-12-05, versão 0.4.0-alpha.36)**

O Nautilus passou a ter um build nativo para Macs com chip Apple (M1 ou posterior), além do build Intel. Os endereços estão no ar:

- chip Apple: `https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg`
- chip Intel, sem mudança: `https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg`
- Windows, sem mudança: `https://updates.mirrormind.sh/nautilus/downloads/windows/nautilus-latest-setup.exe`

Confirme com `curl -I` que os três respondem 200 antes de escrever.

**O que precisa mudar**

Seis páginas dizem hoje que o macOS é "feito para Macs Intel; Apple Silicon ainda não foi testado" e têm um botão só para macOS. Procure no repositório por `Intel` e `Apple Silicon` para achar todas, e confira estas:

- `nautilus/index.html` e `nautilus/pt-br/index.html`
- `site/en/nautilus/index.html` e `site/pt-br/nautilus/index.html`
- `site/en/install/macos/index.html` e `site/pt-br/instalar/macos/index.html`

Proposta, para você adaptar à voz e ao desenho do site:

1. **Dois botões de macOS**, sem tentar detectar o chip (o Safari diz que o Mac é Intel mesmo num chip Apple, então detectar erra). Em português: "Baixar para Mac com chip Apple (M1 ou posterior)" e "Baixar para Mac com chip Intel". Em inglês: "Download for Mac with Apple chip (M1 or later)" e "Download for Mac with Intel chip".
2. **Uma linha de como descobrir**, perto dos botões: menu Apple, "Sobre Este Mac"; se aparece "Chip" com um Apple M qualquer, é chip Apple; se aparece "Processador" com Intel, é Intel.
3. **O aviso de alpha** passa a dizer algo como: "Alpha. No macOS há dois builds, para chip Apple e para Intel; nenhum tem assinatura nem notarização ainda. O build para chip Apple ainda não transcreve voz. No Windows, o instalador ainda não tem assinatura de código." (e o equivalente em inglês).
4. **A página de instalação do macOS** mantém os passos do Gatekeeper (o app não é notarizado; na primeira vez, abrir pelo menu de contexto ou por Privacidade e Segurança, "Abrir mesmo assim"), e passa a nomear os dois botões.
5. O Windows não muda.

**O que não fazer**

- Não mexer em nada que não seja isso. A árvore de trabalho do repositório do site tem alterações minhas que não fazem parte desta tarefa (`site/favicon.png`, `brand/`, `canvas-instructions.md`); não as inclua no branch.
- Não ler `latest.json` do servidor nem adicionar script: os botões ligam direto ao DMG.
- Não prometer voz no chip Apple, nem notarização, nem atualização automática do Intel para o chip Apple. Quem já usa o app Intel num Mac com chip Apple continua atualizando como Intel; mudar para o nativo é baixar uma vez.

**Como entregar**

Branch e pull request em rascunho, no acordo do repositório. Rode `scripts/check-site.py` e mostre a saída. Descreva no PR o que mudou em cada uma das seis páginas. **Não mescle.** Me diga o número do PR e eu aviso quando a condição abrir: o Vinicius ter usado o build para chip Apple e ele ter se atualizado numa release seguinte. Só então eu autorizo o merge, que publica.
