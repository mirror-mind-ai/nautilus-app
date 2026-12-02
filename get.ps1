<#
.SYNOPSIS
    Install Nautilus for Mirror on Windows from PowerShell:

        irm https://raw.githubusercontent.com/mirror-mind-ai/nautilus-app/main/get.ps1 | iex

.DESCRIPTION
    Downloads the latest released installer and its SHA256SUMS, checks the file
    against the published hash, and opens the installer, the same wizard as the
    .exe downloaded by hand. It installs for the current user, with no
    administrator password.

    Why this exists: Windows SmartScreen warns about a file that carries the
    "mark of the web", which a browser writes on every download, while the
    .exe is not code-signed. A file PowerShell downloads carries no such mark,
    so the wizard opens without the warning; the SHA-256 check takes the place
    of the browser's reputation check. If the hash does not match, nothing is
    run and the file is deleted.

    The same form, and the same reasons, as the Mirror Mind installer's
    get.ps1 (github.com/mirror-mind-ai/mirror-installer).

    Smart App Control (Windows 11) is another matter: it blocks a program that
    is not code-signed however it was downloaded, and makes no exception for
    one program. When it is on, this script says so and downloads nothing. It
    never changes a Windows protection.

    Optional, through the environment:
      NAUTILUS_INSTALLER_URL            where to download from (default: the
                                        release channel's stable download); a
                                        mirror, or a test server
      NAUTILUS_INSTALLER_DOWNLOAD_ONLY  1 = download and check, print the path,
                                        do not open the installer
      NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL
                                        1 = go on with Smart App Control on
      NAUTILUS_INSTALLER_POLICY_KEY     the registry key Smart App Control's
                                        state is read from; for the tests
#>
& {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"   # Windows PowerShell 5.1 crawls when it draws progress
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $pt = (Get-Culture).Name -like "pt*"
    function Say([string]$en, [string]$ptText) { Write-Host ("Nautilus: " + $(if ($pt) { $ptText } else { $en })) }

    # Smart App Control keeps its state here: 0 off, 1 on, 2 evaluating (it blocks nothing while it evaluates).
    # Any other value is not a state this script can vouch for, so it is treated as one that blocks.
    $policyKey = if ($env:NAUTILUS_INSTALLER_POLICY_KEY) { $env:NAUTILUS_INSTALLER_POLICY_KEY } else { "HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy" }
    $smartAppControl = try { (Get-ItemProperty -Path $policyKey -Name VerifiedAndReputablePolicyState).VerifiedAndReputablePolicyState } catch { 0 }
    if ($smartAppControl -notin 0, 2 -and $env:NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL -ne "1") {
        # The file stays ASCII (see the test): the accented letters of the Portuguese text are named here.
        $a = [char]0xE1; $ao = [char]0xE3; $c = [char]0xE7; $o = [char]0xF5; $e = [char]0xE9
        Say "Smart App Control is on in this Windows. It blocks programs that are not code-signed, and Nautilus is not code-signed yet." "O Controle Inteligente de Aplicativos est$a ligado neste Windows. Ele bloqueia programas sem assinatura digital, e o Nautilus ainda n${ao}o $e assinado."
        Say "Nothing was downloaded." "Nada foi baixado."
        Say "Windows makes no exception for one program. To install Nautilus, Smart App Control has to be turned off: Windows Security > App & browser control > Smart App Control settings > Off." "O Windows n${ao}o abre exce${c}${ao}o para um programa s$([char]0xF3). Para instalar o Nautilus $e preciso desligar esse controle: Seguran${c}a do Windows > Controle de aplicativos e do navegador > Configura${c}${o}es do Controle Inteligente de Aplicativos > Desativado."
        Say "That applies to every program on this computer. The choice is yours, and that screen is worth reading before you change it." "Isso vale para todos os programas deste computador. A escolha $e sua, e vale ler o que essa tela diz antes de mudar."
        Say "To try with it on: `$env:NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL = '1' and run this line again." "Para tentar com ele ligado: `$env:NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL = '1' e rode esta linha de novo."
        return
    }

    $base = if ($env:NAUTILUS_INSTALLER_URL) { $env:NAUTILUS_INSTALLER_URL.TrimEnd("/") } else { "https://updates.mirrormind.sh/nautilus/downloads/windows" }
    $name = "nautilus-latest-setup.exe"
    $dir = Join-Path $env:TEMP ("Nautilus-Setup-" + [Guid]::NewGuid().ToString("N").Substring(0, 8))
    New-Item -ItemType Directory -Force -Path $dir | Out-Null

    $sums = (Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS").Content
    if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
    $lines = @($sums -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    # One line, naming the stable download and nothing else: anything different is not ours to run.
    if ($lines.Count -ne 1 -or $lines[0] -notmatch "^([0-9a-fA-F]{64})\s+nautilus-latest-setup\.exe$") {
        Remove-Item -Recurse -Force $dir
        throw "SHA256SUMS at $base does not name $name alone. Nothing was run."
    }
    $expected = $Matches[1]
    $exe = Join-Path $dir $name

    $version = try { (Invoke-RestMethod -Uri "$base/latest.json").version } catch { $null }
    $what = if ($version) { "Nautilus for Mirror $version" } else { "Nautilus for Mirror" }
    Say "downloading $what" "baixando $what"
    Invoke-WebRequest -UseBasicParsing -Uri "$base/$name" -OutFile $exe
    # .NET's hash, not Get-FileHash: Windows PowerShell started from PowerShell 7 inherits its module
    # path and no longer finds that command (met on a GitHub runner). The check must not depend on it.
    $stream = [IO.File]::OpenRead($exe)
    try { $actual = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($stream)).Replace("-", "") } finally { $stream.Dispose() }
    if ($actual -ne $expected.ToUpperInvariant()) {
        Remove-Item -Recurse -Force $dir
        throw "SHA-256 mismatch for ${name}: expected $expected, got $actual. Nothing was run."
    }
    # A PowerShell download carries no mark of the web today; clear it in case
    # a later PowerShell writes one. The hash above is the check that matters.
    try { Unblock-File -Path $exe } catch { }
    Say "SHA-256 verified" "SHA-256 conferido"

    if ($env:NAUTILUS_INSTALLER_DOWNLOAD_ONLY -eq "1") { Write-Output $exe; return }
    Say "opening the installer" "abrindo o instalador"
    # Removed also when Windows refuses to open it: a blocked installer is not left behind.
    try { Start-Process -FilePath $exe -Wait } finally { Remove-Item -Recurse -Force $dir -ErrorAction SilentlyContinue }
}
