import type { Card, Rank } from '../../engine/deck';
import { createShuffledDeck, drawCards } from '../../engine/deck';
import type { Player } from '../../engine/players';

/** Bottom-to-top card counts per row: base (row 0) has 5 cards, apex (row 4) has 1 card. */
export const PYRAMID_ROW_SIZES = [5, 4, 3, 2, 1] as const;

export const PYRAMID_TOTAL_CARDS = 15;

export interface PyramidSlot {
  readonly index: number;
  /** 0 = bottom row (1 drink), 4 = apex (5 drinks) */
  readonly row: number;
  readonly col: number;
  readonly level: number;
  readonly drinks: number;
  readonly card: Card;
  readonly revealed: boolean;
}

export interface SecretPlayerHand {
  readonly playerId: string;
  readonly playerName: string;
  readonly accent: string;
  readonly cards: readonly Card[];
}

export interface PyramidGameState {
  readonly slots: readonly PyramidSlot[];
  readonly hands: readonly SecretPlayerHand[];
  readonly reserveDeck: readonly Card[];
}

export function getCardsPerPlayer(playerCount: number): number {
  if (playerCount <= 0) return 0;
  const available = 52 - PYRAMID_TOTAL_CARDS; // 37 cards left
  return Math.min(4, Math.max(1, Math.floor(available / playerCount)));
}

export function createPyramidGame(
  players: readonly Player[],
  rng: () => number = Math.random
): PyramidGameState {
  const deck = createShuffledDeck(rng);
  const pyramidDraw = drawCards(deck, PYRAMID_TOTAL_CARDS);

  const slots: PyramidSlot[] = [];
  let cursor = 0;

  for (let row = 0; row < PYRAMID_ROW_SIZES.length; row += 1) {
    const rowSize = PYRAMID_ROW_SIZES[row] ?? 0;
    for (let col = 0; col < rowSize; col += 1) {
      const card = pyramidDraw.cards[cursor];
      if (card) {
        slots.push({
          index: cursor,
          row,
          col,
          level: row + 1,
          drinks: row + 1,
          card,
          revealed: false,
        });
      }
      cursor += 1;
    }
  }

  let reserve: Card[] = pyramidDraw.remaining;
  const cardsEach = getCardsPerPlayer(players.length);
  const hands: SecretPlayerHand[] = [];

  for (const player of players) {
    const dealt = drawCards(reserve, cardsEach);
    reserve = dealt.remaining;
    hands.push({
      playerId: player.id,
      playerName: player.name,
      accent: player.accent,
      cards: dealt.cards,
    });
  }

  return {
    slots,
    hands,
    reserveDeck: reserve,
  };
}

/**
 * Returns the lowest row index (0..4) that still contains at least one unrevealed card.
 */
export function getActiveRow(slots: readonly PyramidSlot[]): number | null {
  for (let row = 0; row < PYRAMID_ROW_SIZES.length; row += 1) {
    if (slots.some((slot) => slot.row === row && !slot.revealed)) {
      return row;
    }
  }
  return null;
}

/**
 * A card can be flipped only when it belongs to the active (lowest unrevealed) row.
 */
export function isSlotUnlockable(slots: readonly PyramidSlot[], index: number): boolean {
  const slot = slots[index];
  if (!slot || slot.revealed) return false;
  const activeRow = getActiveRow(slots);
  return activeRow !== null && slot.row === activeRow;
}

export function getNextRevealableIndex(slots: readonly PyramidSlot[]): number | null {
  const activeRow = getActiveRow(slots);
  if (activeRow === null) return null;
  const next = slots.find((slot) => slot.row === activeRow && !slot.revealed);
  return next ? next.index : null;
}

export function revealPyramidSlot(
  slots: readonly PyramidSlot[],
  index: number
): readonly PyramidSlot[] {
  if (!isSlotUnlockable(slots, index)) {
    return slots;
  }

  return slots.map((slot) => (slot.index === index ? { ...slot, revealed: true } : slot));
}

export function playerHasMatchingRank(hand: SecretPlayerHand, rank: Rank): boolean {
  return hand.cards.some((card) => card.rank === rank);
}
