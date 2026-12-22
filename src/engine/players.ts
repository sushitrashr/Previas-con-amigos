import { useCallback, useEffect, useState } from 'react';
import { shuffleDeck } from './deck';

export type TurnDirection = 1 | -1;

export interface Player {
  readonly id: string;
  readonly name: string;
  readonly accent: string;
}

export interface PlayersState {
  readonly players: readonly Player[];
  readonly currentIndex: number;
  readonly round: number;
  readonly direction: TurnDirection;
}

export const MAX_PLAYERS = 20;

const PLAYER_ACCENTS = [
  '#059669',
  '#2563EB',
  '#D97706',
  '#7C3AED',
  '#DB2777',
  '#0891B2',
  '#EA580C',
  '#DC2626',
] as const;

const STORAGE_KEY = 'card-party-hub:players:v1';

let idCounter = 0;

function createPlayerId(): string {
  idCounter += 1;
  return `p-${Date.now().toString(36)}-${idCounter}`;
}

function getAccentForIndex(index: number): string {
  return PLAYER_ACCENTS[index % PLAYER_ACCENTS.length] ?? '#E50914';
}

export function createPlayersState(initialNames: readonly string[] = []): PlayersState {
  const players: Player[] = [];
  const seen = new Set<string>();

  for (const rawName of initialNames) {
    const trimmed = rawName.trim();
    const normalized = trimmed.toLowerCase();
    if (!trimmed || seen.has(normalized) || players.length >= MAX_PLAYERS) {
      continue;
    }
    seen.add(normalized);
    players.push({
      id: createPlayerId(),
      name: trimmed,
      accent: getAccentForIndex(players.length),
    });
  }

  return {
    players,
    currentIndex: 0,
    round: 1,
    direction: 1,
  };
}

export function addPlayer(state: PlayersState, rawName: string): PlayersState {
  const trimmed = rawName.trim();
  if (!trimmed || state.players.length >= MAX_PLAYERS) {
    return state;
  }

  const normalized = trimmed.toLowerCase();
  const alreadyExists = state.players.some((player) => player.name.toLowerCase() === normalized);
  if (alreadyExists) {
    return state;
  }

  const nextPlayer: Player = {
    id: createPlayerId(),
    name: trimmed,
    accent: getAccentForIndex(state.players.length),
  };

  return {
    ...state,
    players: [...state.players, nextPlayer],
  };
}

export function removePlayer(state: PlayersState, playerId: string): PlayersState {
  const removeIndex = state.players.findIndex((player) => player.id === playerId);
  if (removeIndex === -1) {
    return state;
  }

  const nextPlayers = state.players.filter((player) => player.id !== playerId);
  if (nextPlayers.length === 0) {
    return {
      players: [],
      currentIndex: 0,
      round: 1,
      direction: state.direction,
    };
  }

  let nextCurrentIndex = state.currentIndex;
  if (removeIndex < state.currentIndex) {
    nextCurrentIndex = state.currentIndex - 1;
  } else if (state.currentIndex >= nextPlayers.length) {
    nextCurrentIndex = 0;
  }

  return {
    ...state,
    players: nextPlayers,
    currentIndex: nextCurrentIndex,
  };
}

export function clearPlayers(): PlayersState {
  return {
    players: [],
    currentIndex: 0,
    round: 1,
    direction: 1,
  };
}

export function shufflePlayers(state: PlayersState, rng: () => number = Math.random): PlayersState {
  if (state.players.length <= 1) {
    return state;
  }

  return {
    ...state,
    players: shuffleDeck(state.players, rng),
    currentIndex: 0,
    round: 1,
  };
}

export function getCurrentPlayer(state: PlayersState): Player | null {
  return state.players[state.currentIndex] ?? null;
}

export function getNextPlayer(state: PlayersState): Player | null {
  const count = state.players.length;
  if (count === 0) return null;
  const nextIndex = (state.currentIndex + state.direction + count) % count;
  return state.players[nextIndex] ?? null;
}

export function advanceTurn(state: PlayersState): PlayersState {
  const count = state.players.length;
  if (count === 0) {
    return state;
  }

  const rawNext = state.currentIndex + state.direction;
  const wrappedForward = state.direction === 1 && rawNext >= count;
  const wrappedBackward = state.direction === -1 && rawNext < 0;
  const nextIndex = (rawNext + count) % count;

  return {
    ...state,
    currentIndex: nextIndex,
    round: wrappedForward || wrappedBackward ? state.round + 1 : state.round,
  };
}

export function reverseDirection(state: PlayersState): PlayersState {
  return {
    ...state,
    direction: state.direction === 1 ? -1 : 1,
  };
}

export function resetTurns(state: PlayersState): PlayersState {
  return {
    ...state,
    currentIndex: 0,
    round: 1,
    direction: 1,
  };
}

export function loadSavedPlayerNames(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function savePlayerNames(players: readonly Player[]): void {
  try {
    const names = players.map((player) => player.name);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export interface PlayersController {
  readonly state: PlayersState;
  readonly currentPlayer: Player | null;
  readonly nextPlayer: Player | null;
  readonly add: (name: string) => boolean;
  readonly remove: (playerId: string) => void;
  readonly clear: () => void;
  readonly shuffle: () => void;
  readonly advance: () => void;
  readonly reverse: () => void;
  readonly reset: () => void;
}

/**
 * Shared React hook for managing party players and turn rotation across all Hub games.
 */
export function usePlayers(): PlayersController {
  const [state, setState] = useState<PlayersState>(() =>
    createPlayersState(loadSavedPlayerNames())
  );

  useEffect(() => {
    savePlayerNames(state.players);
  }, [state.players]);

  const add = useCallback((name: string): boolean => {
    let added = false;
    setState((prev) => {
      const next = addPlayer(prev, name);
      added = next.players.length > prev.players.length;
      return next;
    });
    return added;
  }, []);

  const remove = useCallback((playerId: string) => {
    setState((prev) => removePlayer(prev, playerId));
  }, []);

  const clear = useCallback(() => {
    setState(clearPlayers());
  }, []);

  const shuffle = useCallback(() => {
    setState((prev) => shufflePlayers(prev));
  }, []);

  const advance = useCallback(() => {
    setState((prev) => advanceTurn(prev));
  }, []);

  const reverse = useCallback(() => {
    setState((prev) => reverseDirection(prev));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => resetTurns(prev));
  }, []);

  return {
    state,
    currentPlayer: getCurrentPlayer(state),
    nextPlayer: getNextPlayer(state),
    add,
    remove,
    clear,
    shuffle,
    advance,
    reverse,
    reset,
  };
}
