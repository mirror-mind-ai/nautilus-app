# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS030 · Nautilus on Linux: the Shell** | 🔄 ativa · 1 captured · a CR335 a CR340 concluídas · uma CR por história da CV-016.DS-003 |
| ↳　CR345 · Paste an Image on Linux Through the Native Clipboard | 🟡 captured · a webview do Linux não entrega a imagem colada · nada construído |
| **RS032 · Nautilus on Linux: Updates and a Release Route** | 🔄 ativa · 1 captured · a CR352 a CR356 concluídas · uma CR por história da CV-016.DS-005 |
| ↳　CR357 · Say Why a Linux Update Could Not Be Installed | 🟡 captured · achado da US-2 · nada construído |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 1 in_progress · 3 captured · 6 planned |
| ↳　CR325 · Keep the arm64 Bundle Building in CI | 🔵 in_progress · ramo `cr325-arm64-bundle-in-ci` (CV-018) |
| ↳　CR326 · Add the Voice Component to the arm64 Build | 🟡 captured |
| ↳　CR327 · Open a File by Double-Clicking It in the Tree | 🟡 planned · nada construído |
| ↳　CR358 · Rethink the Expand Preview and Show Workspace Tree Buttons | 🟡 planned · nada construído · associada à CR327 |
| ↳　CR359 · Leave No Empty Code Box Where an Ariad Block Was | 🟡 planned · nada construído · causa achada na mensagem gravada (card em caixa dentro de cerca) |
| ↳　CR341 · Keep the End and the Motion of a Turn on the Conversation's Line in Activity | 🟡 planned · nada construído · para construir com a CR343 e a CR342 |
| ↳　CR342 · Make the Conversation's Title the Headline of the Active Journey | 🟡 planned · nada construído · visual, a ajustar na tela |
| ↳　CR343 · Write the Canvas Prompts in the Journey's Language | 🟡 captured · o texto em português ainda precisa da aprovação do Navigator |
| ↳　CR346 · Write the Starting Messages in the Journey's Language | 🟡 planned · os quatro botões de início põem inglês no composer · para construir com a CR343 |
| ↳　CR344 · Make a Bare Path with a Space in It a Link | 🟡 captured · achada na bancada Linux, vale em todos os sistemas · entra numa release de melhorias para todas as plataformas |

## Roadmap

| Item | Estado |
| --- | --- |
| **CV-009 · Trusted macOS Distribution** | 🟡 Planned · aguarda a Apple |
| ↳　DS-001 · Software Zen Publisher and Credential Custody | 🟡 Planned |
| ↳　DS-002 · Signed macOS Release Runner | 🟡 Planned |
| ↳　DS-003 · Notarized Artifact Verification and Promotion | 🟡 Planned |
| **CV-011 · Embedded Pi** | 🟡 Candidate · depois do lançamento, após a CV-009 |
| **CV-012 · A Canonical Core and Extensions** | 🟡 Candidate · extensões depois do lançamento |
| **CV-014 · A Demonstration Video** | 🟡 Candidate · 7 DS · DS-001 é um protótipo de poucos segundos de ponta a ponta |
| **CV-015 · Personas Beside Journeys** | 🟡 Candidate · de volta ao design · DS-001 é o desenho no papel |
| **CV-016 · Nautilus on Linux** | 🔵 In progress · a DS-001 a DS-004 integradas na `main` (sem push) · a DS-005 concluída e integrada (`a567a853`) · `main` enviada à GitHub, workflow Linux verde (run 47809063146) · alpha.37 publicada e verificada nas quatro rotas (macOS, Windows, arm64, Linux; tag em `adec960c`, ramo `release/v0.4.0-alpha.37` até `6c5665ba`), ramo mesclado na `main` (`6ae44fe8`, sem push) · o AppImage publicado baixou, conferiu o hash e abriu na bancada · instalação do zero pelo site provada numa VM limpa (do download ao turno) · o duplo clique só abre depois de marcar o arquivo como executável, e o site não diz isso · falta ver uma atualização real pelo endpoint · o AppImage roda e se atualiza na bancada; falta a primeira publicação e a voz (DS-006) |
| ↳　DS-006 · Voice on Linux | 🟡 Candidate · pode seguir o primeiro lançamento |
| ↳　DS-007 · Say What Linux Is | 🟡 Candidate |
| **CV-017 · Journeys Ready to Work In** | 🔵 In progress · a DS-001 a DS-004 concluídas · as outras três não selecionadas |
| ↳　DS-005 · What the Canvas Shows on Day One | 🟡 Candidate · a US-1 não depende de nada |
| ↳　DS-006 · Existing Journeys Under the Same Agreement | 🟡 Candidate · depois da DS-004 |
| ↳　DS-007 · A Journey Icon From an SVG | 🟡 Candidate · por último |
| **CV-018 · Nautilus on Apple Silicon** | 🔵 In progress · aprovada em 2026-12-04 · a DS-001 a DS-003 concluídas · a DS-004 e a DS-005 em curso |
| ↳　DS-004 · The First arm64 Release, to Its One Tester | 🔵 In progress |
| ↳↳　DS-004.TS-1 · The arm64 Steps in the Release Procedure | 🟠 Implemented · na `main` desde `2563f1d9` |
| ↳↳　DS-004.US-2 · The Update to the Next Release | 🟡 Candidate |
| ↳　DS-005 · The Site Offers Both | 🔵 In progress |
| ↳↳　DS-005.TS-1 · The Hand-off to the Website Journey | 🟡 Candidate |
| ↳↳　DS-005.US-1 · Choose Your Mac on the Site | 🟡 Candidate |

## Pendências

| Item | Estado |
| --- | --- |
| **Migração da Verônica · Mac antigo** | 🟡 decidir · o LaunchAgent do memory web continua instalado, parado |
| **Migração da Verônica · limpeza** | 🟡 tirar a chave SSH dos dois Macs, desligar o Login remoto, apagar ~/Migracao e o secrets/env |
