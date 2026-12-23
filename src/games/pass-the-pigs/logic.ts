export type PigPose = 'nodot' | 'dot' | 'razorback' | 'trotter' | 'snouter' | 'jowler';

export type RollOutcomeType = 'score' | 'pig-out' | 'oinker' | 'making-bacon';

export type TargetScore = 50 | 100;

export interface PoseMeta {
  readonly id: PigPose;
  readonly name: string;
  readonly originalName: string;
  readonly points: number;
  readonly doublePoints: number;
  readonly drinkSummary: string;
  readonly tone: 'neutral' | 'win' | 'gold';
}

export interface RollEvaluation {
  readonly pig1: PigPose;
  readonly pig2: PigPose;
  readonly type: RollOutcomeType;
  readonly points: number;
  readonly isDouble: boolean;
  readonly headline: string;
  readonly detail: string;
  readonly drinkBadge: string;
  readonly drinksToTake: number;
  readonly drinksToGive: number;
  readonly tableDrinks: number;
  readonly resetTotalScore: boolean;
}

export const POSE_META: Readonly<Record<PigPose, PoseMeta>> = {
  nodot: {
    id: 'nodot',
    name: 'Costado liso',
    originalName: 'Sider',
    points: 0,
    doublePoints: 1,
    drinkSummary: 'Seguro',
    tone: 'neutral',
  },
  dot: {
    id: 'dot',
    name: 'Costado con punto',
    originalName: 'Sider',
    points: 0,
    doublePoints: 1,
    drinkSummary: 'Seguro',
    tone: 'neutral',
  },
  razorback: {
    id: 'razorback',
    name: 'Patas arriba',
    originalName: 'Razorback',
    points: 5,
    doublePoints: 20,
    drinkSummary: 'Repartes 1',
    tone: 'win',
  },
  trotter: {
    id: 'trotter',
    name: 'Parado',
    originalName: 'Trotter',
    points: 5,
    doublePoints: 20,
    drinkSummary: 'Repartes 1',
    tone: 'win',
  },
  snouter: {
    id: 'snouter',
    name: 'De hocico',
    originalName: 'Snouter',
    points: 10,
    doublePoints: 40,
    drinkSummary: 'Repartes 1',
    tone: 'win',
  },
  jowler: {
    id: 'jowler',
    name: 'De oreja',
    originalName: 'Leaning Jowler',
    points: 15,
    doublePoints: 60,
    drinkSummary: 'Repartes 3',
    tone: 'gold',
  },
};

/**
 * Rolls one pig using empirical Pass the Pigs probabilities:
 * - No-dot side: 34.9%
 * - Dot side: 30.2%
 * - Razorback: 22.4%
 * - Trotter: 8.8%
 * - Snouter: 3.0%
 * - Leaning Jowler: 0.7%
 */
export function rollSinglePigPose(rng: () => number = Math.random): PigPose {
  const r = rng();
  if (r < 0.349) return 'nodot';
  if (r < 0.651) return 'dot';
  if (r < 0.875) return 'razorback';
  if (r < 0.963) return 'trotter';
  if (r < 0.993) return 'snouter';
  return 'jowler';
}

export function isSidePose(pose: PigPose): boolean {
  return pose === 'dot' || pose === 'nodot';
}

/**
 * Evaluates a standard pair of landed pig poses (non-collision).
 */
export function evaluatePigPair(
  pig1: PigPose,
  pig2: PigPose,
  turnRollNumber: number
): RollEvaluation {
  // Opposite sides => Pig Out!
  if ((pig1 === 'dot' && pig2 === 'nodot') || (pig1 === 'nodot' && pig2 === 'dot')) {
    const drinksToTake = turnRollNumber > 1 ? 2 : 1;
    return {
      pig1,
      pig2,
      type: 'pig-out',
      points: 0,
      isDouble: false,
      headline: '¡PIG OUT! Costados opuestos',
      detail:
        drinksToTake === 2
          ? 'Te ambicionaste y perdiste los puntos del turno. Tomas 2 tragos y pasas el turno.'
          : 'Mala suerte en tu primera tirada: pierdes el turno y tomas 1 trago.',
      drinkBadge: `Tomas ${drinksToTake}`,
      drinksToTake,
      drinksToGive: 0,
      tableDrinks: 0,
      resetTotalScore: false,
    };
  }

  // Same sides => Sider (+1 pt)
  if ((pig1 === 'dot' && pig2 === 'dot') || (pig1 === 'nodot' && pig2 === 'nodot')) {
    return {
      pig1,
      pig2,
      type: 'score',
      points: 1,
      isDouble: false,
      headline: 'Sider (+1 punto)',
      detail: 'Ambos cayeron del mismo costado. Sumas 1 punto limpio; ¿sigues o te plantas?',
      drinkBadge: 'Seguro',
      drinksToTake: 0,
      drinksToGive: 0,
      tableDrinks: 0,
      resetTotalScore: false,
    };
  }

  // Double scoring pose => x4 base points!
  if (pig1 === pig2) {
    const meta = POSE_META[pig1];
    const points = meta.doublePoints;
    return {
      pig1,
      pig2,
      type: 'score',
      points,
      isDouble: true,
      headline: `¡Doble ${meta.name}! (+${points} pts)`,
      detail: `¡Tirada épica! Sumas ${points} puntos y repartes 3 tragos a quien quieras.`,
      drinkBadge: 'Repartes 3',
      drinksToTake: 0,
      drinksToGive: 3,
      tableDrinks: 0,
      resetTotalScore: false,
    };
  }

  // Mixed pose or single scoring pose + side
  const meta1 = POSE_META[pig1];
  const meta2 = POSE_META[pig2];
  const points = meta1.points + meta2.points;

  const comboLabel = isSidePose(pig1)
    ? meta2.name
    : isSidePose(pig2)
      ? meta1.name
      : `${meta1.name} + ${meta2.name}`;

  if (points >= 15) {
    return {
      pig1,
      pig2,
      type: 'score',
      points,
      isDouble: false,
      headline: `¡${comboLabel}! (+${points} pts)`,
      detail: `¡Gran combinación! Sumas ${points} puntos y repartes 3 tragos en la mesa.`,
      drinkBadge: 'Repartes 3',
      drinksToTake: 0,
      drinksToGive: 3,
      tableDrinks: 0,
      resetTotalScore: false,
    };
  }

  return {
    pig1,
    pig2,
    type: 'score',
    points,
    isDouble: false,
    headline: `${comboLabel} (+${points} pts)`,
    detail: `Sumas ${points} puntos y repartes 1 trago. ¿Arriesgas otra tirada o aseguras?`,
    drinkBadge: 'Repartes 1',
    drinksToTake: 0,
    drinksToGive: 1,
    tableDrinks: 0,
    resetTotalScore: false,
  };
}

/**
 * Performs a complete two-pig roll including rare collision outcomes:
 * - Making Bacon (~0.5%): one pig lands on top of the other!
 * - Oinker (~1.5%): pigs touch each other, wiping total score!
 */
export function rollPigs(
  turnRollNumber: number,
  rng: () => number = Math.random
): RollEvaluation {
  const specialRoll = rng();

  if (specialRoll < 0.005) {
    return {
      pig1: 'trotter',
      pig2: 'trotter',
      type: 'making-bacon',
      points: 25,
      isDouble: false,
      headline: '¡MONTADITOS! (Making Bacon)',
      detail: '¡Tirada legendaria! Sumas +25 pts y TODOS los demás de la mesa toman 4 tragos.',
      drinkBadge: 'Mesa toma 4',
      drinksToTake: 0,
      drinksToGive: 0,
      tableDrinks: 4,
      resetTotalScore: false,
    };
  }

  if (specialRoll < 0.02) {
    return {
      pig1: 'snouter',
      pig2: 'snouter',
      type: 'oinker',
      points: 0,
      isDouble: false,
      headline: '¡OINKER! Los chanchitos chocaron',
      detail: '¡Tragedia total! Tu marcador acumulado vuelve a 0 y tomas 3 tragos.',
      drinkBadge: 'A 0 · 3 tragos',
      drinksToTake: 3,
      drinksToGive: 0,
      tableDrinks: 0,
      resetTotalScore: true,
    };
  }

  const pig1 = rollSinglePigPose(rng);
  const pig2 = rollSinglePigPose(rng);
  return evaluatePigPair(pig1, pig2, turnRollNumber);
}
