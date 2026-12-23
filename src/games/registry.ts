import type { ComponentType } from 'react';
import { KINGS_CUP_META, KingsCupGame } from './kings-cup';
import { PASS_THE_PIGS_META, PassThePigsGame } from './pass-the-pigs';
import { PYRAMID_META, PyramidGame } from './pyramid';
import { RIDE_THE_BUS_META, RideTheBusGame } from './ride-the-bus';
import type { GameDefinition, GameId, GameViewProps } from './types';

export interface RegisteredGame extends GameDefinition {
  readonly Component: ComponentType<GameViewProps>;
}

/**
 * Modular party games catalog sharing the player turn controller and responsive UI shell.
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
  {
    ...PASS_THE_PIGS_META,
    Component: PassThePigsGame,
  },
] as const;

export function getGameById(id: GameId | null): RegisteredGame | null {
  if (!id) return null;
  return GAME_REGISTRY.find((game) => game.id === id) ?? null;
}

export function isValidGameId(value: string): value is GameId {
  return GAME_REGISTRY.some((game) => game.id === value);
}
