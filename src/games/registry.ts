import type { ComponentType } from 'react';
import { KINGS_CUP_META, KingsCupGame } from './kings-cup';
import { PYRAMID_META, PyramidGame } from './pyramid';
import { RIDE_THE_BUS_META, RideTheBusGame } from './ride-the-bus';
import type { GameDefinition, GameId, GameViewProps } from './types';

export interface RegisteredGame extends GameDefinition {
  readonly Component: ComponentType<GameViewProps>;
}

/**
 * Modular game catalog powered by the shared 52-card deck & player turn engine.
 */
export const GAME_REGISTRY: readonly RegisteredGame[] = [
  {
    ...KINGS_CUP_META,
    Component: KingsCupGame,
  },
  {
    ...RIDE_THE_BUS_META,
    Component: RideTheBusGame,
  },
  {
    ...PYRAMID_META,
    Component: PyramidGame,
  },
] as const;

export function getGameById(id: GameId | null): RegisteredGame | null {
  if (!id) return null;
  return GAME_REGISTRY.find((game) => game.id === id) ?? null;
}

export function isValidGameId(value: string): value is GameId {
  return GAME_REGISTRY.some((game) => game.id === value);
}
