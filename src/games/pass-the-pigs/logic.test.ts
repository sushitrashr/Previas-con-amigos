import { describe, expect, it } from 'vitest';
import { evaluatePigPair, rollPigs, rollSinglePigPose } from './logic';

describe('Pass the Pigs logic', () => {
  it('detects Pig Out on opposite sides with escalating drinks for greedy rolls', () => {
    const firstRoll = evaluatePigPair('dot', 'nodot', 1);
    expect(firstRoll.type).toBe('pig-out');
    expect(firstRoll.points).toBe(0);
    expect(firstRoll.drinksToTake).toBe(1);

    const greedyRoll = evaluatePigPair('nodot', 'dot', 3);
    expect(greedyRoll.type).toBe('pig-out');
    expect(greedyRoll.drinksToTake).toBe(2);
  });

  it('scores Sider (+1 pt) safely when both pigs land on the same side', () => {
    const dotSider = evaluatePigPair('dot', 'dot', 1);
    expect(dotSider.type).toBe('score');
    expect(dotSider.points).toBe(1);
    expect(dotSider.drinksToTake).toBe(0);
    expect(dotSider.drinksToGive).toBe(0);

    const nodotSider = evaluatePigPair('nodot', 'nodot', 2);
    expect(nodotSider.points).toBe(1);
  });

  it('scores doubles at 4x and assigns 3 drinks to give', () => {
    expect(evaluatePigPair('razorback', 'razorback', 1).points).toBe(20);
    expect(evaluatePigPair('trotter', 'trotter', 1).points).toBe(20);
    expect(evaluatePigPair('snouter', 'snouter', 1).points).toBe(40);
    const doubleJowler = evaluatePigPair('jowler', 'jowler', 1);
    expect(doubleJowler.points).toBe(60);
    expect(doubleJowler.isDouble).toBe(true);
    expect(doubleJowler.drinksToGive).toBe(3);
  });

  it('scores mixed combinations and awards drinks based on point threshold', () => {
    const mild = evaluatePigPair('trotter', 'dot', 1);
    expect(mild.points).toBe(5);
    expect(mild.drinksToGive).toBe(1);

    const big = evaluatePigPair('snouter', 'trotter', 1);
    expect(big.points).toBe(15);
    expect(big.drinksToGive).toBe(3);
  });

  it('triggers Making Bacon and Oinker rare outcomes via rollPigs', () => {
    const bacon = rollPigs(1, () => 0.001);
    expect(bacon.type).toBe('making-bacon');
    expect(bacon.tableDrinks).toBe(4);
    expect(bacon.points).toBe(25);

    const oinker = rollPigs(2, () => 0.01);
    expect(oinker.type).toBe('oinker');
    expect(oinker.resetTotalScore).toBe(true);
    expect(oinker.drinksToTake).toBe(3);
  });

  it('maps single pig roll probabilities across all 6 poses', () => {
    expect(rollSinglePigPose(() => 0.1)).toBe('nodot');
    expect(rollSinglePigPose(() => 0.5)).toBe('dot');
    expect(rollSinglePigPose(() => 0.7)).toBe('razorback');
    expect(rollSinglePigPose(() => 0.9)).toBe('trotter');
    expect(rollSinglePigPose(() => 0.98)).toBe('snouter');
    expect(rollSinglePigPose(() => 0.999)).toBe('jowler');
  });
});
