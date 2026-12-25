# Yūki Taiketsu

**Duelo de Classes Orgânicas** é um jogo estratégico de cartas para dois jogadores sobre o reconhecimento de classes orgânicas. Os participantes disputam o controle de sete classes usando alocação, escolhas oferecidas ao adversário e cartas ocultas.

## Partida

- **Jogadores:** 2
- **Duração estimada:** 15–20 minutos
- **Rodadas:** até 3, com 8 turnos cada (4 por jogador)
- **Baralho:** 7 cartas de classe e 21 cartas de compostos
- **Vitória:** controlar pelo menos 4 classes ou somar pelo menos 11 pontos ao final de uma rodada. Após a terceira rodada, vence a maior pontuação; empate total gera rodada extra.

As classes são alceno/alcino (2), haleto de alquila (2), amina (2), álcool (3), aldeído (3), cetona (4) e ácido carboxílico (5). Os números indicam o peso da classe e a quantidade de cartas correspondentes no baralho.

## Turno

Cada jogador compra uma carta e usa uma ação ainda disponível na rodada:

1. **Oculta:** reserva uma carta virada para baixo, revelada na resolução.
2. **Corte:** remove duas cartas da rodada, viradas para baixo.
3. **Divisão 3:1:** revela três cartas; o adversário escolhe uma para si e as outras duas ficam com quem realizou a ação.
4. **Divisão 2+2:** revela dois pares; o adversário escolhe um par para si e o outro fica com quem realizou a ação.

Ao final dos oito turnos, as cartas ocultas são reveladas. A maioria de cartas em cada classe determina seu controlador. Em empate, o controle anterior permanece; na primeira rodada, a classe segue sem controlador.

## Desenvolvimento

Este repositório é a base para a versão digital. O manual oficial fornecido pelo autor é a referência para a implementação das regras. Mecânicas digitais, identidade visual e modalidades adicionais serão documentadas conforme forem desenvolvidas.

## Direção gráfica das cartas

A organização visual está descrita em [docs/direcao-grafica.md](docs/direcao-grafica.md): sete cartas centrais maiores e sete famílias visuais correspondentes no baralho menor. A prévia em [preview/cartas.html](preview/cartas.html) é um estudo inicial substituído por essa direção e não representa a arte final.
