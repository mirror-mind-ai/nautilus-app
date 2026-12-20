[< Story](index.md)

# Revisão das oito páginas em português, rodada 1

**Revisora:** persona `revisora`, 2026-12-20. **Texto revisado:** `docs/manual/pt-BR/` no commit da US-3 da DS-007 (as oito páginas). Nada foi aplicado nas páginas: a decisão é de quem assina.

## Resumo

16 ocorrências: 14 escolhas de estilo, 1 erro objetivo (nº 15, elipse ambígua) e 1 possível contradição entre páginas (nº 16, "chip Apple" contra "Apple Silicon"). Nenhuma exige correção para o texto estar certo; todas as escolhas deixam o texto mais claro ou mais regular.

O que a revisão **não** fez, para não parecer completa:

- **As páginas foram escritas na mesma conversa em que foram revisadas,** pelo mesmo agente. A segunda leitura foi feita sobre o arquivo, com busca no texto, mas não é a leitura de quem não o escreveu. A sua é a que vale.
- **Fatos não foram conferidos.** Esta revisão verifica se o português concorda com o português; se o português concorda com o inglês é trabalho dos testes estruturais (endereços, trechos entre crases, blocos de código, frases entre aspas).
- **Travessões:** nenhum (conferido por caractere, não por busca visual).
- **Contradições internas, além da nº 16:** nenhuma encontrada. Datas, alphas, números (256 MiB, 20 MiB, 1 MiB, 5 MiB, 2 MiB, 512 px, 135 MB, 100 MB), nomes de telas e termos de glossário coincidem entre as páginas.

## Ocorrências

1. [eco de palavra, escolha de estilo] `guide/install-and-update.md`: "continua funcionando e continua se atualizando" → "segue funcionando e continua se atualizando" ("continua" duas vezes em oito palavras)
2. [referência ambígua, escolha de estilo] `guide/journeys-and-conversations.md`: "guarda só um sinal discreto disso, e ele diz que o trabalho terminou numa conversa" → "guarda só um sinal discreto, que indica que o trabalho terminou numa conversa" ("disso" e "ele" competem pelo mesmo referente)
3. [eco de palavra, escolha de estilo] `guide/journeys-and-conversations.md`: "de modo que a linha e a linha da conversa continuam juntas" → "de modo que as duas linhas continuam juntas" ("linha e a linha" soa como repetição involuntária)
4. [terminologia, escolha de estilo] `guide/journeys-and-conversations.md`: "se o preview estava expandido" → "se a pré-visualização estava expandida" ("preview" no texto corrido; o mesmo termo de 5, decidir os dois juntos)
5. [terminologia, escolha de estilo] `guide/the-journey-field.md`: "se o preview está expandido" → "se a pré-visualização está expandida" (o mesmo termo de 4; decidir os dois juntos, ou manter "preview" nos dois)
6. [registro, escolha de estilo] `guide/settings.md`: "Se você não estiver logado" → "Se você não estiver autenticado" ("logado" é coloquial; "login" aparece três vezes na página e é de uso corrente, então a decisão vale para o conjunto)
7. [regência, escolha de estilo] `guide/settings.md`: "Não há limite de quantas Journeys podem ter uma imagem própria" → "Não há limite para o número de Journeys que podem ter uma imagem própria" ("limite de quantas" é regência da fala)
8. [referência ambígua, escolha de estilo] `guide/what-stays-on-my-machine.md`: "Ela pergunta duas coisas" → "A tela pergunta duas coisas" ("Ela" pode remeter a "Create your Mirror" ou ao app)
9. [consistência de termo, escolha de estilo] `guide/what-stays-on-my-machine.md`: "pasta de dados do aplicativo" → "pasta de dados do app" (o resto do manual diz "app", e "aplicativo" aparece só aqui)
10. [colocação, escolha de estilo] `guide/what-the-app-and-the-core-do.md`: "É onde o seu Mirror mesmo vive." → "É onde o seu próprio Mirror vive." ("mesmo" posposto é de registro oral)
11. [referência ambígua, escolha de estilo] `guide/what-the-app-and-the-core-do.md`: "pelos quais o app as lê" → "pelos quais o app lê tudo isso" ("as" retoma três substantivos de gêneros e números diferentes)
12. [eco de palavra, escolha de estilo] `troubleshooting/when-a-turn-goes-wrong.md`: "quer dizer que o app mostra só o começo" → "significa que o app mostra só o começo" ("quer dizer que" abre as duas explicações da mesma frase)
13. [sintaxe, escolha de estilo] `troubleshooting/when-a-turn-goes-wrong.md`: "Um fim silencioso, um turno que termina e deixa você diante de uma tela que sabe de algo e não diz nada, é um defeito" → "Um fim silencioso, em que o turno termina e deixa você diante de uma tela que sabe de algo e não diz nada, é um defeito" (aposto longo entre vírgulas separa sujeito e verbo; a correção mínima o liga ao sujeito)
14. [terminologia, escolha de estilo] `troubleshooting/when-a-turn-goes-wrong.md`: "passa por uma comporta" → "passa por um controle de admissão" ("comporta" traduz "gate" ao pé da letra e não diz o que faz; o texto seguinte fala em "admitido")
15. [elipse ambígua, erro objetivo] `troubleshooting/when-a-turn-goes-wrong.md`: "Uma na alpha.38 ou posterior" → "Uma caixa vazia na alpha.38 ou posterior" (o substantivo omitido está a uma frase de distância)
16. [terminologia, possível contradição] `guide/settings.md`: "A build do macOS para Apple Silicon" → "A build do macOS para chip Apple" (install-and-update.md diz "chip Apple" em todo o capítulo e esta página diz "Apple Silicon" para o mesmo conjunto; o inglês também usa os dois, então encaminhar ao editor)

## Lista "de → para"

Uma linha por ocorrência, com o mesmo número acima; aprovar, rejeitar ou comentar por número.

1. [eco de palavra, escolha de estilo] guide/install-and-update.md: "continua funcionando e continua se atualizando" → "segue funcionando e continua se atualizando"
2. [referência ambígua, escolha de estilo] guide/journeys-and-conversations.md: "guarda só um sinal discreto disso, e ele diz que o trabalho terminou numa conversa" → "guarda só um sinal discreto, que indica que o trabalho terminou numa conversa"
3. [eco de palavra, escolha de estilo] guide/journeys-and-conversations.md: "de modo que a linha e a linha da conversa continuam juntas" → "de modo que as duas linhas continuam juntas"
4. [terminologia, escolha de estilo] guide/journeys-and-conversations.md: "se o preview estava expandido" → "se a pré-visualização estava expandida"
5. [terminologia, escolha de estilo] guide/the-journey-field.md: "se o preview está expandido" → "se a pré-visualização está expandida"
6. [registro, escolha de estilo] guide/settings.md: "Se você não estiver logado" → "Se você não estiver autenticado"
7. [regência, escolha de estilo] guide/settings.md: "Não há limite de quantas Journeys podem ter uma imagem própria" → "Não há limite para o número de Journeys que podem ter uma imagem própria"
8. [referência ambígua, escolha de estilo] guide/what-stays-on-my-machine.md: "Ela pergunta duas coisas" → "A tela pergunta duas coisas"
9. [consistência de termo, escolha de estilo] guide/what-stays-on-my-machine.md: "pasta de dados do aplicativo" → "pasta de dados do app"
10. [colocação, escolha de estilo] guide/what-the-app-and-the-core-do.md: "É onde o seu Mirror mesmo vive." → "É onde o seu próprio Mirror vive."
11. [referência ambígua, escolha de estilo] guide/what-the-app-and-the-core-do.md: "pelos quais o app as lê" → "pelos quais o app lê tudo isso"
12. [eco de palavra, escolha de estilo] troubleshooting/when-a-turn-goes-wrong.md: "quer dizer que o app mostra só o começo" → "significa que o app mostra só o começo"
13. [sintaxe, escolha de estilo] troubleshooting/when-a-turn-goes-wrong.md: "Um fim silencioso, um turno que termina e deixa você diante de uma tela que sabe de algo e não diz nada, é um defeito" → "Um fim silencioso, em que o turno termina e deixa você diante de uma tela que sabe de algo e não diz nada, é um defeito"
14. [terminologia, escolha de estilo] troubleshooting/when-a-turn-goes-wrong.md: "passa por uma comporta" → "passa por um controle de admissão"
15. [elipse ambígua, erro objetivo] troubleshooting/when-a-turn-goes-wrong.md: "Uma na alpha.38 ou posterior" → "Uma caixa vazia na alpha.38 ou posterior"
16. [terminologia, possível contradição] guide/settings.md: "A build do macOS para Apple Silicon" → "A build do macOS para chip Apple" (sem proposta, decidir)

## Decisões

Navigator, 2026-12-20: "aplique as suas recomendações nas páginas em português". As dezesseis foram aplicadas como estão na lista, inclusive a nº 16 ("chip Apple", a recomendação dada). O inglês não mudou, então nenhum hash mudou e a checagem de defasagem segue sem páginas atrasadas. O "login" de `settings.md` foi mantido, como a nº 6 previa.
