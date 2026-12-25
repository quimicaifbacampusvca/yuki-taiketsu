"""Local round engine. No browser or server dependencies."""
from random import Random

FAMILIES = ("Alceno/alcino", "Haleto de alquila", "Amina", "Álcool", "Aldeído", "Cetona", "Ácido carboxílico")
WEIGHTS = (2, 2, 2, 3, 3, 4, 5)
CARDS = {f"{i}-{j}": i for i, n in enumerate(WEIGHTS) for j in range(n)}
ACTIONS = {"oculta": 1, "corte": 2, "divisao31": 3, "divisao22": 4}

class Round:
    def __init__(self, seed=None, control=None, starter=0):
        self.deck = list(CARDS)
        Random(seed).shuffle(self.deck)
        self.removed = [self.deck.pop()]
        self.hands = [[self.deck.pop() for _ in range(6)] for _ in range(2)]
        self.used = [set(), set()]
        self.table = [[], []]
        self.hidden = [[], []]
        self.control = list(control) if control is not None else [None] * 7
        self.player = starter
        self.turn = 0
        self.pending = None
        self.drawn = False

    def draw(self):
        if self.turn == 8 or self.pending or self.drawn:
            raise ValueError("Compra indisponível")
        card = self.deck.pop()
        self.hands[self.player].append(card)
        self.drawn = True
        return card

    def act(self, action, cards):
        p = self.player
        cards = list(cards)
        if not self.drawn or self.pending or self.turn == 8:
            raise ValueError("Ação indisponível")
        if action not in ACTIONS or action in self.used[p]:
            raise ValueError("Ação inválida")
        if len(cards) != ACTIONS[action] or len(set(cards)) != len(cards) or not set(cards) <= set(self.hands[p]):
            raise ValueError("Seleção inválida")
        for card in cards:
            self.hands[p].remove(card)
        self.used[p].add(action)
        if action == "oculta":
            self.hidden[p].extend(cards)
        elif action == "corte":
            self.removed.extend(cards)
        else:
            self.pending = (action, cards)
            return
        self.advance()

    def choose(self, player, option):
        if not self.pending or player != 1 - self.player:
            raise ValueError("Escolha indisponível")
        action, cards = self.pending
        groups = [[c] for c in cards] if action == "divisao31" else [cards[:2], cards[2:]]
        if not isinstance(option, int) or not 0 <= option < len(groups):
            raise ValueError("Opção inválida")
        self.table[player].extend(groups[option])
        self.table[self.player].extend(c for i, group in enumerate(groups) if i != option for c in group)
        self.pending = None
        self.advance()

    def advance(self):
        self.turn += 1
        self.drawn = False
        self.player = 1 - self.player
        if self.turn == 8:
            for p in range(2):
                self.table[p].extend(self.hidden[p])
                self.hidden[p].clear()
            for i in range(7):
                counts = [sum(CARDS[c] == i for c in row) for row in self.table]
                if counts[0] != counts[1]:
                    self.control[i] = int(counts[1] > counts[0])

    def score(self):
        if self.turn != 8:
            raise ValueError("Rodada em andamento")
        return [{"classes": self.control.count(p), "points": sum(w for w, owner in zip(WEIGHTS, self.control) if owner == p)} for p in range(2)]
