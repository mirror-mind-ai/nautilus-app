# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS030 · Nautilus on Linux: the Shell** | 🔄 ativa · 1 captured · a CR335 a CR340 concluídas · uma CR por história da CV-016.DS-003 |
| ↳　CR345 · Paste an Image on Linux Through the Native Clipboard | 🟡 captured · a webview do Linux não entrega a imagem colada · nada construído |
| **RS032 · Nautilus on Linux: Updates and a Release Route** | 🔄 ativa · 1 captured · a CR352 a CR356 concluídas · uma CR por história da CV-016.DS-005 |
| ↳　CR357 · Say Why a Linux Update Could Not Be Installed | 🟡 captured · achado da US-2 · nada construído |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 3 in_progress · 8 captured · a CR365 a CR368, a CR373 e a CR374 concluídas |
| ↳　CR325 · Keep the arm64 Bundle Building in CI | 🔵 in_progress · ramo `cr325-arm64-bundle-in-ci` (CV-018) |
| ↳　CR326 · Add the Voice Component to the arm64 Build | 🟡 captured |
| ↳　CR344 · Make a Bare Path with a Space in It a Link | 🟡 captured · achada na bancada Linux, vale em todos os sistemas · entra numa release de melhorias para todas as plataformas |
| ↳　CR361 · Show Why a Tool Failed in the Chat | 🟡 captured · lida contra o código · o tratamento visual é a sua escolha |
| ↳　CR363 · Apagar uma conversa | 🔄 in_progress · construída contra a chamada do Core ainda sem release · validada por você no dev · fecha depois da release do Core e do novo pin |
| ↳　CR364 · Adopt a Mirror Home That Lives in WSL | 🔵 in_progress · ramo `cr364-adopt-a-wsl-home` · explica e oferece a cópia · falta rodar no Windows |
| ↳　CR369 · Add Another Mirror from Inside the App | 🟡 captured · "Create your Mirror" só existe no primeiro uso · um "Add a Mirror…" nas Configurações mostraria a mesma tela, com Cancel · nada construído |
| ↳　CR370 · Remember the Mirrors Opened and Switch Between Them | 🟡 captured · segue a CR369 · lista dos Mirrors abertos, com Switch de um clique · nada construído |
| ↳　CR371 · Give the Agent PowerShell on Windows | 🟡 captured · o `bash` do agente só existe com Git for Windows · PowerShell em todo Windows · resolve a #43 pela raiz · nada construído |
| ↳　CR372 · Return to the Point Where a Journey's Conversation Was Left | 🟡 captured · voltar a uma Journey leva ao fim, nada guarda onde você lia · regra de três casos proposta, a escolha é sua · nada construído |
| ↳　CR375 · Set Up Any Journey, and Set It Up Again | 🟡 captured · o botão errado por segundos numa Journey nova, Journeys existentes só iniciam, nada reconfigura depois de uma atualização · plano em quatro fatias com uma mensagem idempotente · nada construído |

## Roadmap

```
🟡 CV-009 · Trusted macOS Distribution · aguarda a Apple
 ├─ 🟡 DS-001 · Software Zen Publisher and Credential Custody
 ├─ 🟡 DS-002 · Signed macOS Release Runner
 └─ 🟡 DS-003 · Notarized Artifact Verification and Promotion

🟡 CV-011 · Embedded Pi · depois do lançamento, após a CV-009
🟡 CV-012 · A Canonical Core and Extensions · extensões depois do lançamento
🟡 CV-014 · A Demonstration Video · 7 DS · DS-001 é um protótipo de poucos segundos
🟡 CV-015 · Personas Beside Journeys · de volta ao design · DS-001 é o desenho no papel

🔵 CV-016 · Nautilus on Linux · DS-001 a DS-005 concluídas e na main · alpha.37 e alpha.38 publicadas
 ├─ 🟡 DS-006 · Voice on Linux
 └─ 🟡 DS-007 · Say What Linux Is

🔵 CV-017 · Journeys Ready to Work In · DS-001 a DS-004 concluídas
 ├─ 🟡 DS-005 · What the Canvas Shows on Day One · a US-1 não depende de nada
 ├─ 🟡 DS-006 · Existing Journeys Under the Same Agreement · depois da DS-004
 └─ 🟡 DS-007 · A Journey Icon From an SVG · por último

🔵 CV-018 · Nautilus on Apple Silicon · aprovada em 2026-12-04 · DS-001 a DS-003 concluídas
 ├─ 🔵 DS-004 · The First arm64 Release, to Its One Tester
 │   ├─ 🟠 TS-1 · The arm64 Steps in the Release Procedure · na main desde 2563f1d9
 │   └─ 🟡 US-2 · The Update to the Next Release
 └─ 🔵 DS-005 · The Site Offers Both
     ├─ 🟡 TS-1 · The Hand-off to the Website Journey
     └─ 🟡 US-1 · Choose Your Mac on the Site

🔵 CV-020 · The Person's MCP Servers in a Turn · DS-001 a DS-003 concluídas
 └─ 🟡 DS-004 · Say What Is Loaded
```

## Pendências

| Item | Estado |
| --- | --- |
| **Migração da Verônica · Mac antigo** | 🟡 decidir · o LaunchAgent do memory web continua instalado, parado |
| **Migração da Verônica · limpeza** | 🟡 tirar a chave SSH dos dois Macs, desligar o Login remoto, apagar ~/Migracao e o secrets/env |
