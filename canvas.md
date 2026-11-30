# Mirror Desktop · posição

## Workbench

| Item | Estado |
| --- | --- |
| **Fila até o lançamento** | vazia · nenhuma ordem decidida |
| **RS016 · Ongoing Product Improvements and Adjustments** | 🔄 ativa · 7 in_progress |
| ↳　CR298 · Stop the App's Own Node Processes Before an Update Installs | 🔵 in_progress · opção B mesclada (PR #38) · entra na alpha.31 · valida na VM a partir da atualização seguinte |
| ↳　CR300 · Build a Private Apple Silicon Test Bundle on the arm64 Runner | 🔵 in_progress · implementada · o Navigator envia o bundle ao Vinicius |
| ↳　CR309 · Refresh the Chapter Index of a Session Past the Byte Bound | 🔵 in_progress · entra na alpha.31 · valida em produção, compactando o Nautilus App |
| ↳　CR310 · Open a Chat Link Written from the Journey Folder with "./" | 🔵 in_progress · PR #39 mesclado · entra na alpha.31 · aguarda a validação do Navigator |
| ↳　CR311 · Show the Notice of a Manual Compaction in the Journey's Own Conversation | 🔵 in_progress · construída numa branch da alpha.31 · regressão da CR308, não da CR309 · aguarda o Navigator |
| ↳　CR312 · Take the Code Fence Out With the Ariad Block It Held | 🔵 in_progress · construída numa branch · o app deixava uma caixa de código vazia onde o bloco Ariad devia aparecer · aguarda o Navigator |
| ↳　CR313 · Admit One Enter per Send Until Its Run Is Reserved | 🔵 in_progress · construída na mesma branch · dois Enters seguidos iniciavam o envio duas vezes · aguarda o Navigator |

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
| **CV-017 · Journeys Ready to Work In** | 🔵 In progress · a DS-001 concluída e integrada na `main` · a DS-002 em curso · as outras cinco não selecionadas |
| ↳　DS-002 · The Briefing and Its Working Agreement | 🔵 In progress · plano aprovado em 2026-11-30 · quatro histórias construídas no ramo da CV-017 · faltam os turnos medidos e a validação do Navigator |
| ↳↳　DS-002.TS-1 · The Fixed Text as One Constant | 🔵 In progress · construída · falta a validação do Navigator |
| ↳↳　DS-002.TS-2 · A Write Path Into the Briefing | 🔵 In progress · construída · falta a validação do Navigator |
| ↳↳　DS-002.TS-3 · The Briefing Check | 🔵 In progress · construída · falta a validação do Navigator |
| ↳↳　DS-002.US-1 · Read the Briefing and What the Check Found | 🔵 In progress · construída · falta a validação do Navigator |
| ↳↳　DS-002.TS-4 · The Agreement Holds in a Turn | 🔵 In progress · home descartável pronto · faltam os turnos medidos com o Navigator |
| ↳　DS-003 · The Journey's Language | 🟡 Candidate · pode correr ao lado da DS-002 |
| ↳　DS-004 · Start and Set Up | 🟡 Candidate · depois da DS-001 e da DS-002 |
| ↳　DS-005 · What the Canvas Shows on Day One | 🟡 Candidate · a US-1 não depende de nada |
| ↳　DS-006 · Existing Journeys Under the Same Agreement | 🟡 Candidate · depois da DS-002 e da DS-004 |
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
