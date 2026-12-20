---
source: b497557920c1efa68ad303103a6b959aea4833f3760822682c1ff308247d86e2
---

[English](../../troubleshooting/when-a-turn-goes-wrong.md) · Português

# Quando um turno dá errado

## O raciocínio diz que foi truncado. O modelo parou de pensar?

Não. Desde a alpha.35 o app diz o que guardou de um pensamento que cortou: "This thought is longer than the app keeps, so only its beginning is kept." significa que o app mostra só o começo desse pensamento longo, e "This turn's thinking already filled what the app keeps, so the rest was not kept." quer dizer que o turno já tinha usado tudo o que o app guarda do pensamento dele. O pensamento do próprio modelo não foi limitado: só o que o app guarda e mostra dele. O tamanho no cabeçalho do pensamento conta caracteres.

## Uma Journey diz que a conversa não pôde ser carregada, com o motivo `runtime_read_failed`. O que aconteceu?

A tela diz "This Journey conversation could not be loaded", com um motivo de disponibilidade `runtime_read_failed` e, entre parênteses, o que falhou. Quando isso é "exceeds its inspection bound", a sessão do Pi da Journey tinha passado de 256 MiB. Isso foi visto na alpha.29, numa conversa de cerca de 269 MB, e nada no arquivo estava quebrado. Desde a alpha.30 o app lê uma sessão assim em duas passadas e guarda por inteiro só o capítulo atual, então o limite vale para esse capítulo e não mais para o arquivo todo: a Journey abre sobre uma pequena parte do arquivo. Se a Journey não abrir na alpha.30 ou numa posterior, atualize primeiro, e avise se ainda assim ela não abrir. Outro motivo entre parênteses é outra causa, e esta página não a cobre.

## Um turno terminou e não vi resposta nem motivo. Existe uma regra?

Sim, uma regra a que o projeto se obriga: toda forma de um turno terminar de modo anormal ou se anuncia a você, ou oferece uma saída que não seja forçar o fechamento do app. Um fim silencioso, em que o turno termina e deixa você diante de uma tela que sabe de algo e não diz nada, é um defeito, e não algo para esperar passar. Relate em <https://github.com/mirror-mind-ai/nautilus-app/issues>, com o que você estava fazendo e a versão que você usa.

## Apertei Enter duas vezes e a mensagem foi enviada duas vezes. Por que isso não acontece?

Desde a alpha.32 ela não é enviada duas vezes. Um envio agora passa por um controle de admissão, e um Enter é admitido por envio até a execução dele ser reservada, de modo que um segundo Enter nessa janela curta não faz nada. Antes da alpha.32, dois Enters rápidos iniciavam a mensagem duas vezes, e o segundo início falhava.

## Uma caixa de código aparece vazia numa resposta. Isso é um defeito?

Era, por quatro caminhos, cada um corrigido na versão indicada:

- **alpha.32:** um bloco que o agente devolvia dentro de uma cerca de código deixava a cerca para trás como uma caixa vazia; a cerca agora sai junto com o bloco quando o bloco era tudo o que ela continha.
- **alpha.34:** os blocos dos comentários ao vivo de uma execução são retirados antes de o comentário ser desenhado.
- **alpha.34:** um banner de modo é retirado junto com a cerca de código em que veio.
- **alpha.38:** nenhuma caixa de código vazia fica onde havia um bloco.

Uma caixa vazia numa versão mais antiga que essas é esperada. Uma caixa vazia na alpha.38 ou posterior merece ser relatada em <https://github.com/mirror-mind-ai/nautilus-app/issues>.
