import { describe, expect, it } from 'vitest';
import { createPlayersState } from '../../engine/players';
import {
  createPyramidGame,
  getActiveRow,
  getNextRevealableIndex,
  isSlotUnlockable,
  playerHasMatchingRank,
  PYRAMID_TOTAL_CARDS,
  revealPyramidSlot,
} from './logic';

describe('Pyramid game logic', () => {
  it('deals 15 pyramid cards across 5 levels and unique secret hands without duplicates', () => {
    const players = createPlayersState(['Ana', 'Bruno', 'Camila', 'Diego']).players;
    const game = createPyramidGame(players, () => 0.3);

    expect(game.slots).toHaveLength(PYRAMID_TOTAL_CARDS);
    expect(game.slots[0]?.drinks).toBe(1);
    expect(game.slots[14]?.drinks).toBe(5);
    expect(game.hands).toHaveLength(4);

    const usedIds = new Set<string>([
      ...game.slots.map((s) => s.card.id),
      ...game.hands.flatMap((h) => h.cards.map((c) => c.id)),
      ...game.reserveDeck.map((c) => c.id),
    ]);
    expect(usedIds.size).toBe(52);
  });

  it('unlocks pyramid strictly bottom-to-top row by row', () => {
    const game = createPyramidGame([], () => 0.4);
    let slots = game.slots;

    expect(getActiveRow(slots)).toBe(0);
    expect(isSlotUnlockable(slots, 0)).toBe(true);
    expect(isSlotUnlockable(slots, 5)).toBe(false); // row 1 locked initially

    // Reveal all 5 cards in row 0
    for (let i = 0; i < 5; i += 1) {
      const nextIdx = getNextRevealableIndex(slots);
      expect(nextIdx).toBe(i);
      slots = revealPyramidSlot(slots, i);
    }

    expect(getActiveRow(slots)).toBe(1);
    expect(isSlotUnlockable(slots, 5)).toBe(true);
    expect(isSlotUnlockable(slots, 14)).toBe(false);
  });

  it('verifies matching rank in player hand accurately', () => {
    const players = createPlayersState(['Ana']).players;
    const game = createPyramidGame(players, () => 0.2);
    const hand = game.hands[0];
    expect(hand).toBeDefined();
    if (!hand) return;

    const heldRank = hand.cards[0]?.rank;
    expect(heldRank).toBeDefined();
    if (!heldRank) return;

    expect(playerHasMatchingRank(hand, heldRank)).toBe(true);
  });
});
