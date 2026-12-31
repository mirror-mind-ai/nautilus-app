# Acordos de trabalho

Como trabalhamos nesta Journey. Cada acordo tem a sua data e o seu motivo.

## O fim do turno sugere o modelo do próximo turno (2026-12-31)

Todo turno que termina com uma sugestão de próxima mensagem diz também, logo antes do bloco da mensagem, qual faixa de modelo convém para rodá-la e por quê, numa linha. As faixas são três, definidas pelo Navigator:

- **Simples, de baixo custo:** turno simples, com ajustes de documentação, execução de comandos diretos ou respostas diretas a perguntas pouco interpretativas. Um erro ou uma resposta fraca tem pouca repercussão.
- **Médio, de custo baixo mas presente:** a resposta precisa ter qualidade; o modelo terá de tomar decisões, interpretar o contexto e a situação e executar com boa precisão o que foi pedido.
- **Premium, de custo alto:** precisa-se da melhor resposta possível dentro do contexto geral do que se tenta alcançar; um código, um plano, um processamento ou uma idealização com impacto permanente ou durável no projeto como um todo.

Cada faixa aponta para uma Model Intent do app:

| Faixa | Model Intent | Modelo principal |
|-------|--------------|------------------|
| Simples | Rotina Simples | `claude-haiku-5-5`, pensamento baixo |
| Médio | Rotina Confiável | `claude-sonnet-5-5`, pensamento médio |
| Premium | Execução Sólida | `claude-opus-5-5`, pensamento alto |

A intent Concepção Profunda (`claude-fable-5`) saiu da tabela em 2026-12-31, porque o Navigator não tem acesso a esse modelo. Por isso, o Premium para ideia, plano ou estratégia também usa Execução Sólida até que haja outra intent disponível. Se uma intent mudar de nome ou de modelo no app, a tabela muda junto.

Motivo: o Navigator escolhe a intent a cada envio e quer gastar o modelo caro só onde ele faz diferença.

## O canvas se redesenha no mesmo turno em que o roadmap ou a bancada mudam (2026-12-31)

Todo turno que muda um status, uma ordem, uma seleção ou uma entrega no roadmap ou na bancada (uma CR, uma RS, uma CV ou uma DS aberta, movida ou fechada) termina com `canvas.html` redesenhado por inteiro a partir das fontes, e com a resposta dizendo qual parte do desenho mudou e por quê. Isso já era o protocolo de `canvas-instructions.md`; o acordo diz que ele vale também quando o turno é de captura ou de abertura, e não só de entrega.

Motivo: o Navigator apontou que a captura da CR444 e a abertura da RS047 foram registradas sem redesenhar o canvas.
