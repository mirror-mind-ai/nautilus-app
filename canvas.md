# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS029 · Nautilus on Linux** | 🔄 ativa · 2 in_progress · uma CR por história da CV-016.DS-002, mais a CR334 achada na US-1 · a CR328 a CR332 concluídas |
| ↳　CR333 · Connect a Provider and Send a Turn on Linux | 🔵 in_progress · rodou na bancada: provedor, turno e tela principal normais · o navegador não abriu (P7, causa a achar) · falta a validação |
| ↳　CR334 · Draw the Provider Dropdown Itself on WebKitGTK | 🔵 in_progress · construída no branch (`80949411`) · a bancada confirmou o dropdown legível · falta a validação |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 1 in_progress · a alpha.34, publicada em 2026-12-02, levou a CR314, a CR315, a CR316, a CR317 e a CR318, validadas em produção |
| ↳　CR300 · Build a Private Apple Silicon Test Bundle on the arm64 Runner | 🔵 in_progress · implementada · o Navigator envia o bundle ao Vinicius |
| ↳　CR319 · Say What the App Kept of a Thought It Cut | 🟡 decided · a nota do raciocínio cortado diz o nosso limite em KB e o cabeçalho chama caracteres de KB · texto e medida decididos, nada implementado |

## Roadmap

| Item | Estado |
| --- | --- |
| **CV-011 · Embedded Pi** | 🟡 Candidate · depois do lançamento, após a CV-009 |
| **CV-012 · A Canonical Core and Extensions** | 🟡 Candidate · extensões depois do lançamento |
| **CV-014 · A Demonstration Video** | 🟡 Candidate · 7 DS · DS-001 é um protótipo de poucos segundos de ponta a ponta |
| **CV-015 · Personas Beside Journeys** | 🟡 Candidate · de volta ao design · DS-001 é o desenho no papel |
| **CV-016 · Nautilus on Linux** | 🔵 In progress · selecionada em 2026-12-05 · a DS-001 concluída · a meta é o uso básico no Linux, com self update · a DS-002 é a primeira |
| ↳　DS-002 · A Linux Host Runtime | 🔵 In progress · plano aprovado em 2026-12-05 · TS-1 a TS-4 e US-1 concluídas · US-2 em curso |
| ↳↳　DS-002.US-2 · Connect a Provider and Send a Turn | 🔵 In progress · a bancada rodou · o filtro da TS-3 provado · falta a validação · o navegador não abre |
| ↳　DS-003 · A Shell That Behaves on Linux | 🟡 Candidate · depois da DS-002 · fechar a janela encerra o app |
| ↳　DS-004 · A Linux Bundle and Its CI | 🟡 Candidate · depois da DS-002 |
| ↳　DS-005 · Linux Updates and a Release Route | 🟡 Candidate · depois da DS-004 |
| ↳　DS-006 · Voice on Linux | 🟡 Candidate · pode seguir o primeiro lançamento |
| ↳　DS-007 · Say What Linux Is | 🟡 Candidate · depois da DS-005 |
| **CV-017 · Journeys Ready to Work In** | 🔵 In progress · a DS-001 concluída e integrada na `main` · a DS-002, a DS-003 e a DS-004 concluídas e publicadas na alpha.33 em 2026-12-01, integradas na `main` em 2026-12-01 com o CI verde · as outras três não selecionadas |
| ↳　DS-005 · What the Canvas Shows on Day One | 🟡 Candidate · a US-1 não depende de nada |
| ↳　DS-006 · Existing Journeys Under the Same Agreement | 🟡 Candidate · depois da DS-004 |
| ↳　DS-007 · A Journey Icon From an SVG | 🟡 Candidate · por último |
| **CV-009 · Trusted macOS Distribution** | 🟡 Planned · aguarda a Apple |
| ↳　DS-001 · Software Zen Publisher and Credential Custody | 🟡 Planned |
| ↳　DS-002 · Signed macOS Release Runner | 🟡 Planned |
| ↳　DS-003 · Notarized Artifact Verification and Promotion | 🟡 Planned |

## Pendências

| Item | Estado |
| --- | --- |
| **Migração da Verônica · Mac antigo** | 🟡 decidir · o LaunchAgent do memory web continua instalado, parado |
| **Migração da Verônica · limpeza** | 🟡 tirar a chave SSH dos dois Macs, desligar o Login remoto, apagar ~/Migracao e o secrets/env |
