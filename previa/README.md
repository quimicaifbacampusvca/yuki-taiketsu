# Yūki Taiketsu · Prévia local

A partir da raiz do repositório, execute `python3 -m http.server 8000` e abra [a mesa](http://localhost:8000/previa/). Testes do motor com `node previa/test.mjs` em Node 22.

## O que veio do Valentia

Base de [Valentia, revisão 75319cc](https://github.com/quimicaifbacampusvca/valentia/tree/75319cc8c9536f470f50e4f4ff5fb530051b8da4). Os arquivos valentia.js e valentia.css reúnem trechos da preparação local, escape de texto, assentos, animação, navegação, mesa e doca. A arena adapta o fluxo de troca de participante para duas pessoas e mantém as nove classes em uma fileira com rolagem lateral nos celulares. Os componentes de ligações químicas e as credenciais online não integram esta prévia.

## Escopo de teste

Até três rodadas para duas pessoas no mesmo dispositivo ou contra o computador. Seis cartas iniciais para cada lado e oito compras. Após embaralhar as 29 cartas, a mesa separa uma carta fechada antes de distribuir as mãos. Essa carta não participa da pontuação e permanece em segredo até mesmo no resultado. O monte começa com 16 cartas e termina com oito não compradas. As duas cartas da ação Oculta são independentes da reserva da mesa. Em empate de compostos, o medalhão conserva o dono da rodada anterior ou permanece neutro se nunca conquistado. O placar soma apenas os medalhões atuais. O manual e o motor Python anteriores não foram alterados.

Selecione a ação antes das cartas. Até a confirmação, os dois lados veem só versos. Oculta reserva uma carta até o fim. Corte retira duas sem revelar. Oferta revela três para o rival escolher uma. Pares revela duas duplas predefinidas para o rival escolher uma. A distribuição por classe é automática.

A projeção pública omite mãos, reservas, descartes e cartas excluídas. O computador só acessa a projeção. Este modo local mantém os dados em memória no dispositivo e não oferece sigilo contra inspeção por ferramentas de desenvolvimento. Não há servidor de partidas, login ou persistência nesta etapa.

## Disposição da mesa

As duas mãos aparecem fechadas, com os quatro marcadores de ação de cada jogador na mesma área. Quem está com o dispositivo ocupa a base. Toque no monte para comprar, escolha o marcador de ação e depois os versos. A reserva da mesa fica separada. No centro, os nove medalhões partem do meio de cada guardião e acompanham a maioria. Toque em uma classe para ampliar os compostos já revelados.

## Vitória e continuidade

Após o oitavo turno e a revelação das duas Ocultas, vence quem controlar pelo menos cinco das nove classes. Sem maioria, os donos dos medalhões são mantidos e as cartas e ações são preparadas de novo. A começa a primeira e a terceira rodada e B começa a segunda. Só após três rodadas sem maioria se comparam os pontos dos medalhões atuais, depois o número de classes. Se ambos forem iguais, há empate.

A abertura animada pode ser pulada pelo botão ou Esc. A preferência de movimento reduzido do dispositivo também desativa as animações.

Em Oferta e Pares os dois participantes veem a revelação. O destinatário pode experimentar opções e conferir os destinatários antes de confirmar. A escolha do computador também aguarda leitura. Os efeitos sobre os medalhões só aparecem após a confirmação.

A capa mostra uma paisagem contínua e a assinatura do verso auxiliar. Jogar abre a preparação dos nomes e do modo local. O botão de início retorna à capa.

A consulta privada de Oculta e Corte exige confirmação da ação e um toque separado para mostrar as faces. Os marcadores usados permitem rever as próprias cartas durante o turno. A consulta se fecha antes da passagem do aparelho e volta aos versos ao perder foco. Na mesa compartilhada, o sigilo depende de só o titular olhar o dispositivo. O Corte nunca vai para a mesa. A Oculta é alocada na classe ao final.

Ver mesa minimiza Oferta ou Pares. O atlas e o placar exibem apenas cartas já alocadas. Voltar à escolha preserva os grupos e a seleção sem confirmar.
