# Marcadores de ação

Cada jogador tem quatro marcadores quadrados de 887 × 887 px. A frente colorida indica uma ação disponível. O verso em cinza identifica a mesma ação depois do uso.

| Jogador | Cor | Diretório |
| --- | --- | --- |
| A | Verde-jade | [jogador-a](jogador-a/) |
| B | Âmbar | [jogador-b](jogador-b/) |

| Número | Ação | Símbolo |
| --- | --- | --- |
| 1 | Oculta | A Semente |
| 2 | Corte | O Rompimento |
| 3 | Oferta | A Bifurcação |
| 4 | Pares | A Dualidade |

## Uso na interface

O [manifest.json](manifest.json) organiza os WebP por jogador e número da ação. Cada entrada contém `acao`, `frente` e `verso`. Os caminhos são relativos à raiz do projeto. Para carregar uma peça a partir do endereço do manifesto, use o exemplo abaixo.

```js
// Exemplo para uma página na raiz do projeto
const url = new URL('assets/marcadores-acao/manifest.json', document.baseURI)
const marcadores = await (await fetch(url)).json()
const marcador = marcadores.B[3]
const usada = false
const face = marcador[usada ? 'verso' : 'frente']
```

Use o verso correspondente ao jogador e à ação. A imagem já inclui o tratamento em cinza.
