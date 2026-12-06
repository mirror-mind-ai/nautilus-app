# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS030 · Nautilus on Linux: the Shell** | 🔄 ativa · 1 in_progress · 1 planned · a CR335 a CR338 concluídas · uma CR por história da CV-016.DS-003 |
| ↳　CR339 · Attach an Image and a File on Linux | 🔵 in_progress · A1, A2, A4, A5 ok · o colar de arquivo fica como está (decidido) · A3 refutado, causa achada: a webview do Linux não entrega imagem ao colar · falta a sua decisão |
| ↳　CR340 · Come Back to My Work on Linux | 🟡 planned · DS-003.US-4 |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 1 in_progress · 3 captured · 3 planned |
| ↳　CR325 · Keep the arm64 Bundle Building in CI | 🔵 in_progress · ramo `cr325-arm64-bundle-in-ci` (CV-018) |
| ↳　CR326 · Add the Voice Component to the arm64 Build | 🟡 captured |
| ↳　CR327 · Open a File by Double-Clicking It in the Tree | 🟡 planned · nada construído |
| ↳　CR341 · Keep the End and the Motion of a Turn on the Conversation's Line in Activity | 🟡 planned · nada construído · para construir com a CR343 e a CR342 |
| ↳　CR342 · Make the Conversation's Title the Headline of the Active Journey | 🟡 planned · nada construído · visual, a ajustar na tela |
| ↳　CR343 · Write the Canvas Prompts in the Journey's Language | 🟡 captured · o texto em português ainda precisa da aprovação do Navigator |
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
| **CV-016 · Nautilus on Linux** | 🔵 In progress · a DS-001 e a DS-002 concluídas · o app roda da fonte na bancada Linux · a meta é o uso básico, com self update |
| ↳　DS-003 · A Shell That Behaves on Linux | 🔵 In progress · selecionada em 2026-12-06 · plano aprovado · TS-1, TS-2, US-1 e US-2 concluídas · US-3 em curso |
| ↳↳　DS-003.US-3 · Attach an Image and a File | 🔵 In progress · a bancada rodou quase tudo · o colar de arquivo decidido · a causa do A3 achada · falta a sua decisão sobre o colar de imagem |
| ↳↳　DS-003.US-4 · Come Back to My Work | 🟡 Planned |
| ↳　DS-004 · A Linux Bundle and Its CI | 🟡 Candidate |
| ↳　DS-005 · Linux Updates and a Release Route | 🟡 Candidate |
| ↳　DS-006 · Voice on Linux | 🟡 Candidate · pode seguir o primeiro lançamento |
| ↳　DS-007 · Say What Linux Is | 🟡 Candidate |
| **CV-017 · Journeys Ready to Work In** | 🔵 In progress · a DS-001 a DS-004 concluídas · as outras três não selecionadas |
| ↳　DS-005 · What the Canvas Shows on Day One | 🟡 Candidate · a US-1 não depende de nada |
| ↳　DS-006 · Existing Journeys Under the Same Agreement | 🟡 Candidate · depois da DS-004 |
| ↳　DS-007 · A Journey Icon From an SVG | 🟡 Candidate · por último |
| **CV-018 · Nautilus on Apple Silicon** | 🔵 In progress · aprovada em 2026-12-04 · a DS-001 a DS-003 concluídas · a DS-004 e a DS-005 em curso |
| ↳　DS-004 · The First arm64 Release, to Its One Tester | 🔵 In progress |
| ↳↳　DS-004.TS-1 · The arm64 Steps in the Release Procedure | 🟠 Implemented · na `main` desde `2563f1d9` |
| ↳↳　DS-004.US-1 · The Release and the Install on a Real Mac | 🟡 o testador relatou que funciona (2026-12-05) · falta o aceite do Navigator |
| ↳↳　DS-004.US-2 · The Update to the Next Release | 🟡 Candidate |
| ↳　DS-005 · The Site Offers Both | 🔵 In progress |
| ↳↳　DS-005.TS-1 · The Hand-off to the Website Journey | 🟡 Candidate |
| ↳↳　DS-005.US-1 · Choose Your Mac on the Site | 🟡 Candidate |

## Pendências

| Item | Estado |
| --- | --- |
| **Migração da Verônica · Mac antigo** | 🟡 decidir · o LaunchAgent do memory web continua instalado, parado |
| **Migração da Verônica · limpeza** | 🟡 tirar a chave SSH dos dois Macs, desligar o Login remoto, apagar ~/Migracao e o secrets/env |
