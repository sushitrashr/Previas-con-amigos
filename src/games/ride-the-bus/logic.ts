import type { Card, Suit, SuitColor } from '../../engine/deck';
import { createShuffledDeck, drawCard } from '../../engine/deck';

export type HigherLowerChoice = 'higher' | 'lower';
export type InsideOutsideChoice = 'inside' | 'outside';

export interface RoundEvaluation {
  readonly won: boolean;
  readonly drinksToTake: number;
  readonly drinksToGive: number;
  readonly headline: string;
  readonly detail: string;
}

export const BUS_TARGET_STOPS = 5;

/**
 * In Ride the Bus, Ace is traditionally the highest card (2..10, J=11, Q=12, K=13, A=14).
 */
export function getAceHighValue(card: Card): number {
  return card.rank === 'A' ? 14 : card.value;
}

export function evaluateColorRound(card: Card, guess: SuitColor): RoundEvaluation {
  const won = card.color === guess;
  const colorEs = card.color === 'red' ? 'Roja' : 'Negra';

  if (won) {
    return {
      won: true,
      drinksToTake: 0,
      drinksToGive: 1,
      headline: '¡Acertaste el color!',
      detail: `Salió carta ${colorEs}. Repartes 1 trago y pasas a Ronda 2.`,
    };
  }

  return {
    won: false,
    drinksToTake: 1,
    drinksToGive: 0,
    headline: 'Fallaste el color',
    detail: `Salió carta ${colorEs}. Tomas 1 trago y sigues a Ronda 2.`,
  };
}

export function evaluateHigherLowerRound(
  previousCard: Card,
  drawnCard: Card,
  guess: HigherLowerChoice
): RoundEvaluation {
  const prevVal = getAceHighValue(previousCard);
  const nextVal = getAceHighValue(drawnCard);

  if (nextVal === prevVal) {
    return {
      won: false,
      drinksToTake: 1,
      drinksToGive: 0,
      headline: '¡Empate! El empate pierde',
      detail: `Salió ${drawnCard.rank} igual que ${previousCard.rank}. Tomas 1 trago.`,
    };
  }

  const isHigher = nextVal > prevVal;
  const won = (guess === 'higher' && isHigher) || (guess === 'lower' && !isHigher);

  if (won) {
    return {
      won: true,
      drinksToTake: 0,
      drinksToGive: 1,
      headline: isHigher ? '¡Bien! Era mayor' : '¡Bien! Era menor',
      detail: `${drawnCard.rank} (${nextVal}) frente a ${previousCard.rank} (${prevVal}). Repartes 1 trago.`,
    };
  }

  return {
    won: false,
    drinksToTake: 1,
    drinksToGive: 0,
    headline: isHigher ? 'Fallaste: era mayor' : 'Fallaste: era menor',
    detail: `${drawnCard.rank} (${nextVal}) frente a ${previousCard.rank} (${prevVal}). Tomas 1 trago.`,
  };
}

export function evaluateInsideOutsideRound(
  cardA: Card,
  cardB: Card,
  drawnCard: Card,
  guess: InsideOutsideChoice
): RoundEvaluation {
  const valA = getAceHighValue(cardA);
  const valB = getAceHighValue(cardB);
  const low = Math.min(valA, valB);
  const high = Math.max(valA, valB);
  const val = getAceHighValue(drawnCard);

  if (val === low || val === high) {
    return {
      won: false,
      drinksToTake: 1,
      drinksToGive: 0,
      headline: '¡En el borde! Empate pierde',
      detail: `${drawnCard.rank} coincide con los límites del rango. Tomas 1 trago.`,
    };
  }

  const isInside = val > low && val < high;
  const won = (guess === 'inside' && isInside) || (guess === 'outside' && !isInside);

  if (won) {
    return {
      won: true,
      drinksToTake: 0,
      drinksToGive: 2,
      headline: isInside ? '¡Adentro! Aciertas' : '¡Afuera! Aciertas',
      detail: `${drawnCard.rank} cayó ${isInside ? 'dentro' : 'fuera'} del rango. Repartes 2 tragos.`,
    };
  }

  return {
    won: false,
    drinksToTake: 1,
    drinksToGive: 0,
    headline: isInside ? 'Fallaste: cayó dentro' : 'Fallaste: cayó fuera',
    detail: `Tomas 1 trago y te queda la última pregunta.`,
  };
}

export function evaluateSuitRound(drawnCard: Card, guess: Suit): RoundEvaluation {
  const won = drawnCard.suit === guess;

  if (won) {
    return {
      won: true,
      drinksToTake: 0,
      drinksToGive: 4,
      headline: '¡PLENO AL PALO!',
      detail: '¡Adivinaste el palo exacto! Repartes 4 tragos a quien quieras.',
    };
  }

  return {
    won: false,
    drinksToTake: 2,
    drinksToGive: 0,
    headline: 'No era ese palo',
    detail: 'Tomas 2 tragos y terminas tus 4 rondas.',
  };
}

/**
 * Draws a card from remaining deck, automatically reshuffling a fresh 52-card deck
 * if the deck ran empty so Ride the Bus never gets stuck mid-Bus.
 */
export function drawWithReshuffle(
  remaining: readonly Card[],
  rng: () => number = Math.random
): {
  readonly card: Card;
  readonly remaining: Card[];
  readonly reshuffled: boolean;
} {
  if (remaining.length > 0) {
    const first = drawCard(remaining);
    if (first.card) {
      return {
        card: first.card,
        remaining: first.remaining,
        reshuffled: false,
      };
    }
  }

  const fresh = createShuffledDeck(rng);
  const first = drawCard(fresh);
  return {
    card: first.card as Card,
    remaining: first.remaining,
    reshuffled: true,
  };
}
