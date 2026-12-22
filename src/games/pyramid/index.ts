import type { GameDefinition } from '../types';

export { PyramidGame } from './PyramidGame';

export const PYRAMID_META: GameDefinition = {
  id: 'pyramid',
  name: 'Pyramid',
  subtitle: 'La Pirámide · Faroles y mentiras',
  description:
    'Voltea 5 niveles de tragos crecientes (x1 a x5), espía tus cartas secretas y descubre quién está mintiendo con el verificador.',
  status: 'ready',
  playersLabel: '2–10 jugadores',
  durationLabel: '15–25 min',
  accentTag: 'LISTO PARA JUGAR',
};
