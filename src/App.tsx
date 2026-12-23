import { useCallback, useEffect, useState } from 'react';
import {
  Bus,
  ChevronRight,
  Crown,
  Dices,
  Play,
  QrCode,
  Sparkles,
  Triangle,
  Users,
} from 'lucide-react';
import { PlayersModal } from './components/PlayersModal';
import { ShareQRModal } from './components/ShareQRModal';
import { ThemeToggleButton } from './components/ThemeToggleButton';
import { usePlayers } from './engine/players';
import { useTheme } from './engine/theme';
import { GAME_REGISTRY, getGameById, isValidGameId } from './games/registry';
import type { GameId } from './games/types';

function readGameFromHash(): GameId | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return isValidGameId(raw) ? raw : null;
}

function GameBadgeIcon({ gameId }: { readonly gameId: GameId }) {
  switch (gameId) {
    case 'kings-cup':
      return <Crown className="h-6 w-6" />;
    case 'ride-the-bus':
      return <Bus className="h-6 w-6" />;
    case 'pyramid':
      return <Triangle className="h-6 w-6" />;
    case 'pass-the-pigs':
      return <Dices className="h-6 w-6" />;
  }
}

export function App() {
  const [activeGameId, setActiveGameId] = useState<GameId | null>(() => readGameFromHash());
  const [shareOpen, setShareOpen] = useState(false);
  const [playersOpen, setPlayersOpen] = useState(false);

  const players = usePlayers();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onHashChange = () => {
      setActiveGameId(readGameFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openGame = useCallback((gameId: GameId) => {
    setActiveGameId(gameId);
    if (window.location.hash !== `#${gameId}`) {
      window.history.pushState(null, '', `#${gameId}`);
    }
  }, []);

  const goHome = useCallback(() => {
    setActiveGameId(null);
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const activeGame = getGameById(activeGameId);

  return (
    <>
      {activeGame ? (
        <activeGame.Component
          onBack={goHome}
          onOpenShare={() => setShareOpen(true)}
          onOpenPlayers={() => setPlayersOpen(true)}
          players={players}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSwitchGame={openGame}
        />
      ) : (
        <div className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
          {/* Responsive Hub Top Bar */}
          <header className="safe-top mx-auto flex w-full max-w-5xl items-center justify-between px-4 md:px-6 pb-2.5">
            <div className="flex items-center gap-2.5">
              <div
                style={{ boxShadow: 'var(--accent-shadow)' }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)]"
              >
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <p className="text-base font-black tracking-tight text-[var(--text-primary)] leading-tight">
                  Card Party Hub
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Previas con amigos · 4 juegos clásicos
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <ThemeToggleButton theme={theme} onToggle={toggleTheme} />

              <button
                type="button"
                onClick={() => setPlayersOpen(true)}
                aria-label="Configurar jugadores"
                className="flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
              >
                <Users className="h-4 w-4 text-[var(--accent)]" />
                <span>{players.state.players.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                aria-label="Compartir con código QR"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
              >
                <QrCode className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Responsive Hub Content */}
          <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 md:px-6 pb-3 md:pb-8">
            {/* Compact Responsive Hero */}
            <section
              style={{
                backgroundImage:
                  'linear-gradient(to bottom right, var(--bg-hero-from), var(--bg-hero-via), var(--bg-hero-to))',
              }}
              className="mt-0.5 rounded-3xl border border-[var(--border-subtle)] px-4 py-3.5 md:px-7 md:py-6 relative overflow-hidden shadow-[var(--surface-shadow)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 md:h-48 md:w-48 rounded-full bg-[#10B981]/20 blur-3xl"
              />
              <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent-soft-text)]">
                    <Sparkles className="h-3 w-3" />
                    Cartas y suerte · Sin descargas
                  </span>
                  <h1 className="mt-1.5 text-xl md:text-3xl font-black tracking-tight text-[var(--text-primary)] leading-tight">
                    Elige el juego y que arranque la mesa
                  </h1>
                  <p className="mt-1 text-xs md:text-sm leading-snug text-[var(--text-secondary)]">
                    Adaptado a cualquier pantalla. Agrega tus amigos una sola vez para turnos
                    automáticos y manos secretas.
                  </p>
                </div>

                {/* Desktop Hero Quick Actions */}
                <div className="hidden md:flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPlayersOpen(true)}
                    className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                  >
                    <Users className="h-4 w-4 text-[var(--accent)]" />
                    <span>
                      Jugadores
                      {players.state.players.length > 0
                        ? ` (${players.state.players.length})`
                        : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    style={{ boxShadow: 'var(--accent-shadow)' }}
                    className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-xs font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Invitar con QR</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Responsive Game Selector Grid (1 col mobile, 3 cols tablet/desktop) */}
            <section className="mt-3.5 md:mt-6 flex flex-col gap-2.5" aria-label="Selector de juegos">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                  Juegos disponibles ({GAME_REGISTRY.length})
                </h2>
                {players.state.players.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPlayersOpen(true)}
                    className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {players.state.players.length}{' '}
                    {players.state.players.length === 1 ? 'jugador listo' : 'jugadores listos'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                {GAME_REGISTRY.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => openGame(game.id)}
                    className="group relative flex flex-col justify-between w-full rounded-2xl md:rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 md:p-5 text-left transition hover:border-[var(--accent)] active:scale-[0.985] cursor-pointer shadow-[var(--surface-shadow)]"
                  >
                    <div className="flex items-start md:flex-col gap-3">
                      <div className="flex h-11 w-11 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] shadow-[0_6px_16px_rgba(5,150,105,0.28)]">
                        <GameBadgeIcon gameId={game.id} />
                      </div>

                      <div className="min-w-0 flex-1 w-full">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-base md:text-lg font-black tracking-tight text-[var(--text-primary)]">
                            {game.name}
                          </h3>
                          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[var(--accent-soft-text)]">
                            {game.accentTag}
                          </span>
                        </div>

                        <p className="mt-1 line-clamp-2 md:line-clamp-3 text-xs md:text-sm leading-snug text-[var(--text-secondary)]">
                          {game.description}
                        </p>

                        <div className="mt-2.5 md:mt-4 flex items-center justify-between border-t border-transparent md:border-[var(--border-subtle)] md:pt-3">
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]">
                            <span>{game.playersLabel}</span>
                            <span>•</span>
                            <span>{game.durationLabel}</span>
                          </div>
                          <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                            Jugar
                            <ChevronRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Bottom-Third Mobile Thumb Dock (hidden on desktop since hero & cards handle it cleanly) */}
            <section className="mt-auto safe-bottom pt-3 md:hidden">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => openGame('kings-cup')}
                  style={{ boxShadow: 'var(--accent-shadow)' }}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-6 text-base font-black tracking-tight text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>Partida rápida · King&apos;s Cup</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPlayersOpen(true)}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                  >
                    <Users className="h-4 w-4 text-[var(--accent)]" />
                    <span>
                      Jugadores
                      {players.state.players.length > 0
                        ? ` (${players.state.players.length})`
                        : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                  >
                    <QrCode className="h-4 w-4 text-[var(--accent)]" />
                    <span>Invitar con QR</span>
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      )}

      <ShareQRModal isOpen={shareOpen} onClose={() => setShareOpen(false)} />
      <PlayersModal
        isOpen={playersOpen}
        onClose={() => setPlayersOpen(false)}
        players={players}
        ctaLabel={
          players.state.players.length > 0
            ? `Guardar (${players.state.players.length} ${
                players.state.players.length === 1 ? 'jugador' : 'jugadores'
              })`
            : 'Seguir en modo libre'
        }
      />
    </>
  );
}

export default App;
