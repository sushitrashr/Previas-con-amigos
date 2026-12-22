import { describe, expect, it } from 'vitest';
import type { Card } from '../../engine/deck';
import {
  drawWithReshuffle,
  evaluateColorRound,
  evaluateHigherLowerRound,
  evaluateInsideOutsideRound,
  evaluateSuitRound,
  getAceHighValue,
} from './logic';

const card = (rank: Card['rank'], suit: Card['suit'], value: number): Card => ({
  id: `${rank}-${suit}`,
  rank,
  suit,
  value,
  color: suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black',
});

describe('Ride the Bus logic', () => {
  it('treats Ace as highest value (14)', () => {
    expect(getAceHighValue(card('A', 'spades', 1))).toBe(14);
    expect(getAceHighValue(card('K', 'hearts', 13))).toBe(13);
    expect(getAceHighValue(card('2', 'clubs', 2))).toBe(2);
  });

  it('evaluates color round accurately', () => {
    expect(evaluateColorRound(card('7', 'hearts', 7), 'red').won).toBe(true);
    expect(evaluateColorRound(card('7', 'spades', 7), 'red').won).toBe(false);
  });

  it('evaluates higher/lower round and treats ties as losses', () => {
    const c5 = card('5', 'clubs', 5);
    const cA = card('A', 'diamonds', 1);
    const c5b = card('5', 'hearts', 5);

    expect(evaluateHigherLowerRound(c5, cA, 'higher').won).toBe(true);
    expect(evaluateHigherLowerRound(cA, c5, 'lower').won).toBe(true);
    expect(evaluateHigherLowerRound(c5, c5b, 'higher').won).toBe(false);
    expect(evaluateHigherLowerRound(c5, c5b, 'lower').won).toBe(false);
  });

  it('evaluates inside/outside round including boundary ties', () => {
    const c4 = card('4', 'clubs', 4);
    const c10 = card('10', 'hearts', 10);

    expect(evaluateInsideOutsideRound(c4, c10, card('7', 'spades', 7), 'inside').won).toBe(true);
    expect(evaluateInsideOutsideRound(c4, c10, card('2', 'spades', 2), 'outside').won).toBe(true);
    expect(evaluateInsideOutsideRound(c4, c10, card('A', 'hearts', 1), 'outside').won).toBe(true);
    expect(evaluateInsideOutsideRound(c4, c10, card('4', 'diamonds', 4), 'inside').won).toBe(false);
    expect(evaluateInsideOutsideRound(c4, c10, card('10', 'spades', 10), 'outside').won).toBe(
      false
    );
  });

  it('evaluates suit round and reshuffles automatically when deck is empty', () => {
    expect(evaluateSuitRound(card('Q', 'diamonds', 12), 'diamonds').won).toBe(true);
    expect(evaluateSuitRound(card('Q', 'diamonds', 12), 'spades').won).toBe(false);

    const draw = drawWithReshuffle([], () => 0.5);
    expect(draw.reshuffled).toBe(true);
    expect(draw.card).toBeDefined();
    expect(draw.remaining).toHaveLength(51);
  });
});
