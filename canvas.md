# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 4 in_progress |
| ↳　CR300 · Build a Private Apple Silicon Test Bundle on the arm64 Runner | 🔵 in_progress · implementada · o Navigator envia o bundle ao Vinicius |
| ↳　CR314 · Take Ariad Blocks Out of the Live Comments of a Run | 🔵 in_progress · o turno recém-terminado mostrava o bloco cru até o turno seguinte · mergeada na `main` em 2026-12-01 · sem release · aguarda o Navigator |
| ↳　CR315 · Take a Mode Banner Out With the Code Fence It Came In | 🔵 in_progress · a cerca do banner do Explorer perdia o fechamento e o resto da resposta virava caixa de código · mergeada na `main` em 2026-12-01 · sem release · aguarda o Navigator |
| ↳　CR317 · Warn of the Smart App Control Block Before Downloading | 🔵 in_progress · o Smart App Control bloqueia o instalador sem assinatura e o script passou a avisar antes de baixar · PR #44 mesclado e revisado · medido numa VM em Avaliação, o estado Ativado não foi provocado · aguarda o Navigator |
| ↳　CR318 · Install a Windows Update Silently, and Say When Its Node Was Left Behind | 🔵 in_progress · o modo silencioso pula o node.exe preso e a tela oferecia criar outra home · PR #41 mesclado e revisado · falta a prova de campo · aguarda o Navigator |
| ↳　CR319 · Say What the App Kept of a Thought It Cut | 🟡 decided · a nota do raciocínio cortado diz o nosso limite em KB e o cabeçalho chama caracteres de KB · texto e medida decididos, nada implementado |

## Roadmap

| Item | Estado |
| --- | --- |
| **CV-011 · Embedded Pi** | 🟡 Candidate · depois do lançamento, após a CV-009 |
| **CV-012 · A Canonical Core and Extensions** | 🟡 Candidate · extensões depois do lançamento |
| **CV-014 · A Demonstration Video** | 🟡 Candidate · 7 DS · DS-001 é um protótipo de poucos segundos de ponta a ponta |
| **CV-015 · Personas Beside Journeys** | 🟡 Candidate · de volta ao design · DS-001 é o desenho no papel |
| **CV-016 · Nautilus on Linux** | 🟡 Candidate · não selecionada |
| ↳　DS-001 · The Bench and a Dev Run | 🔵 In progress · plano aprovado · TS-2 em curso |
| ↳　DS-002 · A Linux Host Runtime | 🟡 Candidate · depois da DS-001 |
| ↳　DS-003 · A Shell That Behaves on Linux | 🟡 Candidate · depois da DS-001 |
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
