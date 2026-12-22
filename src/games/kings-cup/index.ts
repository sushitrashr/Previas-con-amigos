import type { GameDefinition } from '../types';

export { KingsCupGame } from './KingsCupGame';
export { KINGS_CUP_RULES } from './rules';

export const KINGS_CUP_META: GameDefinition = {
  id: 'kings-cup',
  name: "King's Cup",
  subtitle: 'La Copa del Rey · Clásico de previas',
  description:
    'Cada carta de la baraja dispara una regla, un reto o un efecto en la mesa. Quien saque el 4º Rey se toma la copa central.',
  status: 'ready',
  playersLabel: '2–20 jugadores',
  durationLabel: '15–30 min',
  accentTag: 'LISTO PARA JUGAR',
};
