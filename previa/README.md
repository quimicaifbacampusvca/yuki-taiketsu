# Yūki Taiketsu · Prévia local

A partir da raiz do repositório, execute `python3 -m http.server 8000` e abra [a mesa](http://localhost:8000/previa/). Testes do motor com `node previa/test.mjs` em Node 22.

## O que veio do Valentia

Base de [Valentia, revisão 75319cc](https://github.com/quimicaifbacampusvca/valentia/tree/75319cc8c9536f470f50e4f4ff5fb530051b8da4). Os arquivos valentia.js e valentia.css reúnem trechos da preparação local, escape de texto, assentos, animação, navegação, mesa e doca. A arena adapta o fluxo de troca de participante para duas pessoas e mantém as nove classes em uma fileira com rolagem lateral nos celulares. Os componentes de ligações químicas e as credenciais online não integram esta prévia.

## Escopo de teste

Uma rodada independente para duas pessoas no mesmo dispositivo ou contra o computador. Seis cartas iniciais para cada lado e oito compras. Após embaralhar as 29 cartas, a mesa separa uma carta fechada antes de distribuir as mãos. Essa carta não participa da pontuação e permanece em segredo até mesmo no resultado. O monte começa com 16 cartas e termina com oito não compradas. As duas cartas da ação Oculta são independentes da reserva da mesa. Empates de classe ficam neutros e o placar compara classes e pontos. O manual e o motor Python anteriores não foram alterados.

Selecione a ação antes das cartas. Até a confirmação, os dois lados veem só versos. Oculta reserva uma carta até o fim. Corte retira duas sem revelar. Oferta revela três para o rival escolher uma. Pares revela duas duplas predefinidas para o rival escolher uma. A distribuição por classe é automática.

A projeção pública omite mãos, reservas, descartes e cartas excluídas. O computador só acessa a projeção. Este modo local mantém os dados em memória no dispositivo e não oferece sigilo contra inspeção por ferramentas de desenvolvimento. Não há servidor de partidas, login ou persistência nesta etapa.

## Disposição da mesa

As duas mãos aparecem fechadas, com os quatro marcadores de ação de cada jogador na mesma área. Quem está com o dispositivo ocupa a base. Toque no monte para comprar, escolha o marcador de ação e depois os versos. A reserva da mesa fica separada. No centro, os nove medalhões partem do meio de cada guardião e acompanham a maioria. Toque em uma classe para ampliar os compostos já revelados.
