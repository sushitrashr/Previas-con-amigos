import { describe, expect, it } from 'vitest';
import { RANKS } from '../../engine/deck';
import { getKingSpecificText, KINGS_CUP_RULES } from './rules';

describe("King's Cup rules", () => {
  it('defines a complete Spanish rule for every single rank A through K', () => {
    for (const rank of RANKS) {
      const rule = KINGS_CUP_RULES[rank];
      expect(rule).toBeDefined();
      expect(rule.rank).toBe(rank);
      expect(rule.title.trim().length).toBeGreaterThan(0);
      expect(rule.description.trim().length).toBeGreaterThan(10);
    }
  });

  it('escalates King messages and marks the 4th King as final', () => {
    expect(getKingSpecificText(1).isFinalKing).toBe(false);
    expect(getKingSpecificText(2).isFinalKing).toBe(false);
    expect(getKingSpecificText(3).isFinalKing).toBe(false);
    const fourth = getKingSpecificText(4);
    expect(fourth.isFinalKing).toBe(true);
    expect(fourth.headline).toContain('4º');
  });
});
