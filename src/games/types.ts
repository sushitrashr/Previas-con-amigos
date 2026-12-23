import type { PlayersController } from '../engine/players';
import type { Theme } from '../engine/theme';

export type GameId = 'kings-cup' | 'ride-the-bus' | 'pyramid' | 'pass-the-pigs';

export type GameStatus = 'ready' | 'coming-soon';

export interface GameDefinition {
  readonly id: GameId;
  readonly name: string;
  readonly subtitle: string;
  readonly description: string;
  readonly status: GameStatus;
  readonly playersLabel: string;
  readonly durationLabel: string;
  readonly accentTag: string;
}

export interface GameViewProps {
  readonly onBack: () => void;
  readonly onOpenShare: () => void;
  readonly onOpenPlayers: () => void;
  readonly players: PlayersController;
  readonly theme: Theme;
  readonly onToggleTheme: () => void;
  readonly onSwitchGame?: (gameId: GameId) => void;
}
