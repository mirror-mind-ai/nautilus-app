---
source: 9ee98f173dc316bea9e12db437f9c97e0361c48657f33365ac4a041b863e2970
---

[English](../../guide/install-and-update.md) · Português

# Instalar e atualizar

O Nautilus for Mirror roda no macOS (chip Apple e Intel), no Windows e no Linux, este como Preview. Toda build é alpha, e nenhuma tem assinatura da Apple nem assinatura de código para o Windows ainda, então cada sistema avisa na primeira vez. Este capítulo diz como instalar o app em cada sistema, o que significam esses avisos e o que acontece quando o app se atualiza sozinho.

## macOS

Há duas builds. Para saber qual é o seu Mac, abra o menu Apple e depois **About This Mac**: "Chip" com um Apple M quer dizer a build para chip Apple; "Processor" com Intel quer dizer a build Intel.

- Chip Apple (M1 ou posterior): <https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg>
- Intel: <https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg>

Abra o DMG e arraste o Nautilus para Applications. O app não é notarizado, então na primeira vez o macOS se recusa a abri-lo. Abra **System Settings › Privacy & Security** e escolha **Open Anyway**. Depois disso ele abre como qualquer outro app.

A build para chip Apple ainda não transcreve voz; a Intel transcreve.

Um app Intel num Mac com chip Apple segue funcionando e continua se atualizando como app Intel. Ele nunca vira a build para chip Apple sozinho: quem quiser a build nativa a baixa uma vez, e dali em diante ela se atualiza como build para chip Apple.

## Windows

**Uma linha no PowerShell.** Abra o PowerShell (menu Iniciar, digite *PowerShell*), cole esta linha e aperte Enter:

```powershell
irm https://raw.githubusercontent.com/mirror-mind-ai/nautilus-app/main/get.ps1 | iex
```

Ela baixa o instalador mais recente, confere com o SHA-256 publicado e o abre. Baixado assim, o Windows não mostra o aviso "Windows protected your PC".

**Ou baixe o instalador** em <https://updates.mirrormind.sh/nautilus/downloads/windows/nautilus-latest-setup.exe>, com <https://updates.mirrormind.sh/nautilus/downloads/windows/SHA256SUMS> ao lado para conferir o arquivo. Como ele ainda não tem assinatura de código, um download pelo navegador pode mostrar "Windows protected your PC": clique em **More info** e depois em **Run anyway**.

De qualquer das duas formas ele instala só para o seu usuário, sem senha de administrador. Desinstalar remove o programa, não o seu Mirror nem os dados do app.

### "An Application Control policy has blocked this file"

Isso é o **Smart App Control**, no Windows 11. Ele bloqueia todo programa que não tem assinatura de código, e o Nautilus ainda não tem. O Windows não abre exceção para um programa só, então não há nada a permitir só para o Nautilus.

A linha do PowerShell confere isso antes de baixar qualquer coisa: com o Smart App Control ligado, ela avisa e para, sem baixar nada. O único jeito de instalar é desligar o Smart App Control (**Windows Security › App & browser control › Smart App Control settings › Off**). Isso vale para todos os programas do computador, não só para o Nautilus. Leia o que essa tela diz antes de mudar: é ela que explica o que desligar significa neste computador. A Microsoft diz que as atualizações recentes do Windows 11 deixam religá-lo na mesma tela depois que o Nautilus estiver instalado; num Windows mais antigo, religá-lo exige uma redefinição ou uma reinstalação ([FAQ do Smart App Control, da Microsoft](https://support.microsoft.com/en-us/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003)). Enquanto o Windows ainda avalia se vai ligar o Smart App Control, ele não bloqueia nada, e a linha segue em frente.

### "Nautilus could not create its window, so it is closing"

O Nautilus nunca fica em execução sem nada na tela. Quando ele inicia e a janela não pode ser criada, no Windows ele primeiro fecha e inicia a si mesmo de novo, uma única vez, deixando só DLLs assinadas pela Microsoft entrarem no próprio processo; você pode notar que ele leva um segundo a mais para abrir. Isso foi visto com um módulo de proteção bancária que carrega as DLLs dele em outros programas: com elas dentro do Nautilus, a janela era recusada. Enquanto o Nautilus roda desse jeito, um programa que funciona carregando a própria DLL dentro de outros apps não o alcança. Os programas que o próprio Nautilus inicia não são afetados.

Se mesmo assim a janela não puder ser criada, ou no macOS e no Linux, o Nautilus diz "Nautilus could not create its window, so it is closing." e encerra. Abrir de novo pode funcionar. Se não funcionar, relate em <https://github.com/mirror-mind-ai/nautilus-app/issues>, dizendo qual versão você usa.

## Linux (Preview)

A build para Linux é um único AppImage para Intel e AMD de 64 bits (x86_64), publicado a cada release desde a 0.4.0-alpha.37. É um Preview: testado numa máquina Linux Mint 22 (Xfce, X11), e não em outras distribuições, no Wayland ou em ARM.

O que ela exige da máquina:

- **glibc 2.35 ou mais nova e WebKitGTK 4.1** (`libwebkit2gtk-4.1`). Ela é construída no Ubuntu 22.04; bases mais antigas não são garantidas.
- **Um `fusermount` com setuid no `PATH`**, que é o pacote `fuse3`. Não precisa do `libfuse2`. O Linux Mint já o tem. Sem ele, o AppImage para na hora, no terminal (código de saída 127).

Baixe em <https://updates.mirrormind.sh/nautilus/downloads/linux/nautilus-latest-amd64.AppImage>, com <https://updates.mirrormind.sh/nautilus/downloads/linux/SHA256SUMS> ao lado, e depois:

```bash
sha256sum -c SHA256SUMS
chmod +x nautilus-latest-amd64.AppImage
./nautilus-latest-amd64.AppImage
```

**Deixe-o numa pasta sua.** Uma atualização substitui o arquivo onde ele está, então essa pasta precisa ser gravável por você. Ele não tem item de menu nem ícone próprio: um AppImage se executa, ou se adiciona ao menu da área de trabalho por uma ferramenta que você já use.

**Sem `fusermount`,** inicie-o com a variável `APPIMAGE_EXTRACT_AND_RUN=1`:

```bash
APPIMAGE_EXTRACT_AND_RUN=1 ./nautilus-latest-amd64.AppImage
```

Ele desempacota o AppImage em `/tmp` primeiro (cerca de 3 segundos e cerca de 400 MB) e roda de lá. Use a variável, não a opção `--appimage-extract-and-run`: uma atualização reinicia o app pelo caminho dele, a variável acompanha a reinicialização e a opção não, então com a opção a atualização se instala e o app não volta.

## Atualizar

O Nautilus se atualiza sozinho. Quando existe uma versão nova, o chip de versão a oferece, e Settings › Updates também a mostra. O app baixa a atualização e confere a assinatura antes de instalar qualquer coisa. Enquanto instala, o app diz:

> Nautilus will close and reopen by itself in a few minutes. There is no need to open the app again until this process finishes.

Portanto **o app se fechar sozinho no meio de uma atualização é esperado.** Ele volta como a versão nova, com o seu Mirror, as suas Journeys e as suas conversas. O que se deve evitar é abri-lo de novo antes que ele volte.

- **macOS.** Cada build se atualiza dentro do seu tipo: um app para chip Apple só recebe atualizações para chip Apple, e um app Intel só as Intel.
- **Windows.** A atualização se instala em silêncio, sem janela de instalador, para atualizações a partir da 0.4.0-alpha.34. Antes de substituir o programa, o instalador encerra os processos de segundo plano do próprio app, que de outro modo segurariam os arquivos dele. Se uma instalação ainda assim ficar incompleta, o app abre numa tela com o título **Install Nautilus again**, que dá o motivo. O seu Mirror home não é afetado: instale o Nautilus de novo (a linha do PowerShell ou o instalador acima), e as suas Journeys, conversas e memória abrem como antes.
- **Linux.** A atualização substitui o arquivo AppImage onde ele está e o reinicia. Se essa pasta não for gravável por você, a atualização é recusada depois do download com "Permission denied (os error 13)", e o AppImage que estava lá continua intacto. Depois de uma atualização iniciada com `APPIMAGE_EXTRACT_AND_RUN=1`, a extração anterior (cerca de 400 MB) permanece em `/tmp`.

## Fontes

Para quem constrói o Nautilus, os documentos de que este capítulo foi tirado: [o README](https://github.com/mirror-mind-ai/nautilus-app/blob/main/README.md), [o guia de release do Linux](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/release/linux-release.md) e [o guia de release do macOS arm64](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/release/macos-arm64-release.md).
