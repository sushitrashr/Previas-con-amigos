import type { ComponentType } from 'react';
import { KINGS_CUP_META, KingsCupGame } from './kings-cup';
import { PYRAMID_META, PyramidPlaceholder } from './pyramid';
import { RIDE_THE_BUS_META, RideTheBusPlaceholder } from './ride-the-bus';
import type { GameDefinition, GameId, GameViewProps } from './types';

export interface RegisteredGame extends GameDefinition {
  readonly Component: ComponentType<GameViewProps>;
}

/**
 * Modular game catalog. To launch Ride the Bus or Pyramid later, simply
 * swap the placeholder component and flip `status` to `'ready'`.
 */
export const GAME_REGISTRY: readonly RegisteredGame[] = [
  {
    ...KINGS_CUP_META,
    Component: KingsCupGame,
  },
  {
    ...RIDE_THE_BUS_META,
    Component: RideTheBusPlaceholder,
  },
  {
    ...PYRAMID_META,
    Component: PyramidPlaceholder,
  },
] as const;

export function getGameById(id: GameId | null): RegisteredGame | null {
  if (!id) return null;
  return GAME_REGISTRY.find((game) => game.id === id) ?? null;
}

export function isValidGameId(value: string): value is GameId {
  return GAME_REGISTRY.some((game) => game.id === value);
}
