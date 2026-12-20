[< Acceptance](README.md)

# Install and Update

**Q1. How do I install Nautilus on Windows, and why does Windows warn me?**
Source: `README.md` (Windows), `docs/release/windows-release.md`, CR317.
Must say (read): the one-line PowerShell `irm ... get.ps1 | iex`, or the `.exe` from the stable address
with `SHA256SUMS`; it installs for the user only, no administrator password; the build is not
code-signed yet, so a browser download may show "Windows protected your PC" (More info, Run anyway). Settled

**Q2. The installer says an Application Control policy blocked it. What do I do?**
Source: CR317, `get.ps1`.
Must say (read): Smart App Control on Windows 11 blocks any program that is not code-signed, with no
exception for one program; `get.ps1` detects it before downloading and stops; the only way is to turn
Smart App Control off, which applies to every program on the computer; read that screen first. Settled

**Q3. What do I need to run Nautilus on Linux?**
Source: `docs/release/linux-release.md`, `config/linux-compatibility.json`.
Must say (read): an x86_64 AppImage, a Preview proven on one machine; glibc 2.35 or newer and WebKitGTK
4.1; a setuid `fusermount` on the PATH (the `fuse3` package); `APPIMAGE_EXTRACT_AND_RUN=1` is the way
for a machine without it; it updates by replacing its own file, so keep it in a writable folder. Settled

**Q4. I have a Mac with an Apple chip. Which download is mine, and does it update to the right one?**
Source: `docs/release/macos-arm64-release.md`, `docs/releases/v0.4.0-alpha.36.md`, CV-018.
Must say (read): a Mac with an Apple chip has its own download (`nautilus-latest-arm64.dmg`); an Intel app on that Mac keeps working and keeps updating as an Intel app, and does not become the Apple chip build by itself, so whoever wants the native build downloads it once; the Apple chip build does not transcribe voice yet. The lanes behind this (`macos-arm64`), alpha.36 and CR326 are for whoever maintains updates and are not asked of the agent (cut on 2026-12-20: the first judged run failed the answer for lacking them, and the chapter, written for a person, leaves them out). Settled

**Q5. The app closed by itself in the middle of an update. Is something wrong?**
Source: CR295, CR298, CR318.
Must say (read): no; the update closes the app and it comes back by itself, and the note says not to open it again until the process finishes; an installation left incomplete on Windows shows "Install Nautilus again" and does not touch the Mirror home. What the Windows silent installer does to the app's own Node first (CR298) is for whoever maintains updates and is not asked of the agent (cut on 2026-12-20: three runs left it out, and a person does not need it). Settled