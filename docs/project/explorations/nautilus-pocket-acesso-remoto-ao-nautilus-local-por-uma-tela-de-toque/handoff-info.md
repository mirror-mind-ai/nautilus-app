# Handoff Info: Nautilus Pocket: acesso remoto ao Nautilus local por uma tela de toque

## Handoff Summary

Permitir que a pessoa use o Nautilus de um celular ou de outro computador, mantendo o Mirror e o agente na máquina onde já vivem. O celular é um cliente de toque com três telas; o app ganha uma Porta, um servidor pequeno, ligado por interruptor, sobre o motor de turnos que já existe. Entrega em seis passos precedidos de um estudo técnico.

## Handoff Completeness Checklist

- [x] continuous exploratory thickening
- [ ] source evidence list
- [x] surfaces and story state
- [x] phases or evolution narrative
- [ ] examples or simulations
- [x] product decisions
- [ ] user conversation flows
- [x] transition rules
- [x] risks
- [x] boundaries
- [x] open questions
- [x] what Builder should preserve
- [x] what Builder should not assume

Missing or weak evidence before Builder should treat this as complete:
- source evidence list
- examples or simulations
- user conversation flows

## What Builder Should Preserve

- The exploration is not only a feature request. It carries discovery context and product judgment.
- The attractor and experiment proposal should guide Builder's first roadmap framing.
- The product design proposal should be translated into roadmap/story docs only after Builder reads the project.

## Risks

- Builder may over-treat exploratory material as settled delivery scope.
- Builder may flatten open questions into implementation assumptions.
- Builder may focus on mechanism before preserving the user-facing product shape.

## Open Questions

- Which parts of this exploration should become roadmap stories?
- What validation route proves the product behavior externally?
- What should remain outside the first delivery slice?

## Boundaries

- This handoff is not a delivery plan.
- Builder must still read the project, create or update roadmap/story docs, and validate with the Navigator.
- Explorer preserved uncertainty; Builder should not erase it prematurely.

## Non-Assumptions

- Do not assume implementation architecture from this handoff.
- Do not assume all open questions are in scope.
- Do not assume the experiment proposal has already been validated.

## Attractors

- **Um Nautilus de bolso: do celular, ler a Conversation e rolar com o dedo, escrever com o teclado do próprio aparelho e trocar de Journey por uma lista simples, falando com o Mirror que continua em casa.** (`proposed`)
  - Confirmado pelo Navigator como suficiente para o primeiro uso remoto. Fora do escopo inicial: altitudes, canvas, painéis laterais e anexos. A rede (Tailscale) já se mostrou rápida; o custo está numa tela de toque própria e num servidor que exponha o motor de turnos. A fronteira de transporte do app de hoje precisa ser aberta.

## Experiment Status

**Uma semana de Nautilus à distância, sem código** (`proposed`)

Antes de construir servidor ou layout móvel, medir o desejo. O Mac fica acordado e na tomada em casa. Instalar Tailscale no Mac e no celular, ativar o Compartilhamento de Tela do macOS e abrir a tela do Nautilus a partir do celular e de outro computador, pela rede privada. Durante sete dias, anotar cada acesso: de onde, para quê (ler, continuar uma Conversation, abrir uma Journey, anexar arquivo), o que doeu. Resultado esperado: dizer se basta ler e responder (servidor pequeno), se o layout móvel é o custo real, ou se o desejo era menor do que parecia.

## Promotion Boundary

Builder executes only after explicit confirmation from the Navigator.
