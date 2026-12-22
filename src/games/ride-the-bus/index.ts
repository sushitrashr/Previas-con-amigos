import type { GameDefinition } from '../types';

export { RideTheBusGame } from './RideTheBusGame';

export const RIDE_THE_BUS_META: GameDefinition = {
  id: 'ride-the-bus',
  name: 'Ride the Bus',
  subtitle: 'Súbete al Bus · 4 rondas + final',
  description:
    'Adivina rojo o negro, mayor o menor, dentro o fuera y el palo exacto. Quien pierda debe superar las 5 paradas del Bus.',
  status: 'ready',
  playersLabel: '2–10 jugadores',
  durationLabel: '10–20 min',
  accentTag: 'LISTO PARA JUGAR',
};
