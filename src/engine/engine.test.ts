import { describe, expect, it } from 'vitest';
import {
  createDeck,
  createDeckState,
  DECK_SIZE,
  drawCard,
  drawCards,
  drawFromDeckState,
  shuffleDeck,
} from './deck';
import {
  addPlayer,
  advanceTurn,
  createPlayersState,
  getCurrentPlayer,
  getNextPlayer,
  removePlayer,
  reverseDirection,
} from './players';

describe('deck engine', () => {
  it('generates exactly 52 unique cards with 26 red and 26 black cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(DECK_SIZE);

    const uniqueIds = new Set(deck.map((card) => card.id));
    expect(uniqueIds.size).toBe(52);

    const redCount = deck.filter((card) => card.color === 'red').length;
    const blackCount = deck.filter((card) => card.color === 'black').length;
    expect(redCount).toBe(26);
    expect(blackCount).toBe(26);
  });

  it('shuffles without mutating original deck or losing cards', () => {
    const original = createDeck();
    const snapshot = original.map((c) => c.id);

    let seed = 42;
    const deterministicRng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const shuffled = shuffleDeck(original, deterministicRng);
    expect(original.map((c) => c.id)).toEqual(snapshot);
    expect(shuffled).toHaveLength(52);
    expect(new Set(shuffled.map((c) => c.id)).size).toBe(52);
    expect(shuffled.map((c) => c.id)).not.toEqual(snapshot);
  });

  it('draws cards immutably until deck is empty', () => {
    const deck = createDeck();
    const { card, remaining } = drawCard(deck);
    expect(card).toEqual(deck[0]);
    expect(remaining).toHaveLength(51);

    const multi = drawCards(remaining, 5);
    expect(multi.cards).toHaveLength(5);
    expect(multi.remaining).toHaveLength(46);

    const empty = drawCard([]);
    expect(empty.card).toBeNull();
    expect(empty.remaining).toEqual([]);
  });

  it('updates DeckState immutably on draw', () => {
    let state = createDeckState(() => 0.25);
    expect(state.remaining).toHaveLength(52);
    expect(state.drawn).toHaveLength(0);

    const first = drawFromDeckState(state);
    expect(first.card).not.toBeNull();
    state = first.nextState;
    expect(state.remaining).toHaveLength(51);
    expect(state.drawn).toHaveLength(1);
    expect(state.drawn[0]).toEqual(first.card);
  });
});

describe('players engine', () => {
  it('adds unique trimmed players and rotates turns cleanly', () => {
    let state = createPlayersState(['Ana', 'Bruno']);
    state = addPlayer(state, '  Camila ');
    state = addPlayer(state, 'ana'); // duplicate ignored

    expect(state.players.map((p) => p.name)).toEqual(['Ana', 'Bruno', 'Camila']);
    expect(getCurrentPlayer(state)?.name).toBe('Ana');
    expect(getNextPlayer(state)?.name).toBe('Bruno');

    state = advanceTurn(state);
    expect(getCurrentPlayer(state)?.name).toBe('Bruno');
    expect(state.round).toBe(1);

    state = advanceTurn(state);
    expect(getCurrentPlayer(state)?.name).toBe('Camila');
    expect(state.round).toBe(1);

    state = advanceTurn(state);
    expect(getCurrentPlayer(state)?.name).toBe('Ana');
    expect(state.round).toBe(2);
  });

  it('handles reverse direction and player removal safely', () => {
    let state = createPlayersState(['Ana', 'Bruno', 'Camila']);
    state = reverseDirection(state);
    state = advanceTurn(state);
    expect(getCurrentPlayer(state)?.name).toBe('Camila');
    expect(state.round).toBe(2);

    const brunoId = state.players[1]?.id ?? '';
    state = removePlayer(state, brunoId);
    expect(state.players.map((p) => p.name)).toEqual(['Ana', 'Camila']);
    expect(getCurrentPlayer(state)?.name).toBe('Camila');
  });
});
