# Product Design Proposal: Nautilus Pocket: acesso remoto ao Nautilus local por uma tela de toque

## Product Intent

Permitir que a pessoa use o Nautilus de um celular ou de outro computador, mantendo o Mirror e o agente na máquina onde já vivem. O celular é um cliente de toque com três telas; o app ganha uma Porta, um servidor pequeno, ligado por interruptor, sobre o motor de turnos que já existe. Entrega em seis passos precedidos de um estudo técnico.

## User-Facing Behavior

Nautilus Pocket: acesso remoto ao Nautilus local por PWA de três telas e uma Porta dentro do app do Mac, sobre o motor de turnos existente. Decisões do Navigator fechadas (ver registro anterior). Plano de entrega ajustado pelo Navigator: estudo curto antes da I1, sem entrega, para responder se o motor roda um turno completo comandado de fora da janela; I1 conectividade e lista de Journeys e personas, com a segurança adiada de propósito porque só o Navigator usa, a lista é pouco sensível e o giro de entrega fica menos complexo; I2 segurança (interruptor, pareamento por código, token, aparelho só leitura, expiração); I3 ler a Conversation ao tocar numa Journey ou persona; I4 mandar um turno e receber a resposta só ao fim; I5 acompanhar o turno; I6 cancelar o turno. Cada iteração é uma fatia vertical com tela e Porta. Salvaguardas que proponho para a decisão de adiar a segurança: a I1 roda só no app de desenvolvimento contra um home de ensaio, escutando só no Tailscale, só leitura da lista, e não entra em release sem a I2; nenhuma leitura de Conversation (I3) antes da I2.

## What The Product Should Feel Like

The product should preserve the exploratory shape discovered by Explorer Mode. It should show the user what is happening at the product level, not expose implementation mechanics first.

## Interaction Flow

- User works in Explorer Mode while uncertainty is still alive.
- Explorer surfaces story changes visibly.
- Explorer names attractors and proposes small experiments.
- Explorer proposes Builder handoff only when the user asks or confirms readiness.
- Builder begins only after explicit confirmation.

## Product-Level States

- Exploratory Story active.
- Attractor proposed or accepted.
- Experiment proposal proposed or accepted.
- Builder handoff proposed.

## Acceptance Behavior

- The user can understand what is being proposed without reading implementation details.
- The proposal preserves uncertainty and open questions.
- The proposal gives Builder enough product shape to create roadmap or story plans.

## Explicit Non-Goals

- This document does not define implementation architecture.
- This document does not create delivery tasks by itself.
- This document does not replace Builder planning.

## Open Product Questions

- Which behavior is necessary for the first delivery slice?
- What should remain exploratory after Builder starts?
- What user validation will prove the product behavior works?
