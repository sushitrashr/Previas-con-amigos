import type { GameDefinition } from '../types';

export { PassThePigsGame } from './PassThePigsGame';

export const PASS_THE_PIGS_META: GameDefinition = {
  id: 'pass-the-pigs',
  name: 'Pass the Pigs',
  subtitle: 'Tienta tu suerte · 2 chanchitos y tragos',
  description:
    'Lanza los 2 chanchitos, suma puntos según su pose y decide si te plantas o arriesgas. ¡Cuidado con el Pig Out y el Oinker!',
  status: 'ready',
  playersLabel: '2–10 jugadores',
  durationLabel: '5–15 min',
  accentTag: 'NUEVO',
};
