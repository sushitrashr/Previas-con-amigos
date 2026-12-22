export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type SuitColor = 'red' | 'black';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export interface Card {
  readonly id: string;
  readonly suit: Suit;
  readonly rank: Rank;
  /** Numeric rank value (A = 1, 2-10 = face value, J = 11, Q = 12, K = 13). */
  readonly value: number;
  readonly color: SuitColor;
}

export interface DeckState {
  readonly remaining: readonly Card[];
  readonly drawn: readonly Card[];
}

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] as const;

export const RANKS: readonly Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
] as const;

export const SUIT_SYMBOLS: Readonly<Record<Suit, string>> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const SUIT_NAMES_ES: Readonly<Record<Suit, string>> = {
  spades: 'Picas',
  hearts: 'Corazones',
  diamonds: 'Diamantes',
  clubs: 'Tréboles',
};

export const RANK_VALUES: Readonly<Record<Rank, number>> = {
  A: 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
};

export const DECK_SIZE = 52;

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

/**
 * Generates an ordered standard 52-card French deck.
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of SUITS) {
    const color: SuitColor = isRedSuit(suit) ? 'red' : 'black';
    for (const rank of RANKS) {
      deck.push({
        id: `${rank}-${suit}`,
        suit,
        rank,
        value: RANK_VALUES[rank],
        color,
      });
    }
  }

  return deck;
}

/**
 * Unbiased Fisher-Yates shuffle. Pure function: never mutates the input array.
 */
export function shuffleDeck<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = result[i];
    const swap = result[j];
    if (current !== undefined && swap !== undefined) {
      result[i] = swap;
      result[j] = current;
    }
  }

  return result;
}

/**
 * Convenience helper returning a freshly shuffled 52-card deck.
 */
export function createShuffledDeck(rng: () => number = Math.random): Card[] {
  return shuffleDeck(createDeck(), rng);
}

/**
 * Creates a full deck state ready for stateful card games.
 */
export function createDeckState(rng: () => number = Math.random): DeckState {
  return {
    remaining: createShuffledDeck(rng),
    drawn: [],
  };
}

/**
 * Draws the top card from a deck array immutably.
 */
export function drawCard(deck: readonly Card[]): {
  card: Card | null;
  remaining: Card[];
} {
  const topCard = deck[0];
  if (!topCard) {
    return { card: null, remaining: [] };
  }

  return {
    card: topCard,
    remaining: deck.slice(1),
  };
}

/**
 * Draws up to `count` cards from the top of a deck immutably.
 * Useful for multi-card deals (e.g., Ride the Bus, Pyramid).
 */
export function drawCards(
  deck: readonly Card[],
  count: number
): {
  cards: Card[];
  remaining: Card[];
} {
  const safeCount = Math.max(0, Math.min(count, deck.length));
  return {
    cards: deck.slice(0, safeCount),
    remaining: deck.slice(safeCount),
  };
}

/**
 * Draws the next card from a DeckState immutably.
 */
export function drawFromDeckState(state: DeckState): {
  card: Card | null;
  nextState: DeckState;
} {
  const { card, remaining } = drawCard(state.remaining);
  if (!card) {
    return { card: null, nextState: state };
  }

  return {
    card,
    nextState: {
      remaining,
      drawn: [card, ...state.drawn],
    },
  };
}

/**
 * Human-readable Spanish card label for screen readers and history logs.
 */
export function formatCardLabel(card: Card): string {
  const rankLabel =
    card.rank === 'A'
      ? 'As'
      : card.rank === 'J'
        ? 'Jota'
        : card.rank === 'Q'
          ? 'Reina'
          : card.rank === 'K'
            ? 'Rey'
            : card.rank;

  return `${rankLabel} de ${SUIT_NAMES_ES[card.suit]}`;
}
