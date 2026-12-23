import { useCallback, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Flame,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Triangle,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { GameIntroRules } from '../../components/GameIntroRules';
import { PlayingCard } from '../../components/PlayingCard';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import type { GameViewProps } from '../types';
import {
  createPyramidGame,
  getActiveRow,
  getNextRevealableIndex,
  isSlotUnlockable,
  playerHasMatchingRank,
  PYRAMID_ROW_SIZES,
  PYRAMID_TOTAL_CARDS,
  revealPyramidSlot,
} from './logic';
import type { PyramidGameState, PyramidSlot, SecretPlayerHand } from './logic';

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration
  }
}

export function PyramidGame({
  onBack,
  onOpenShare,
  onOpenPlayers,
  players,
  theme,
  onToggleTheme,
}: GameViewProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [game, setGame] = useState<PyramidGameState>(() =>
    createPyramidGame(players.state.players)
  );
  const [lastRevealedIndex, setLastRevealedIndex] = useState<number | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);

  // Private hands modal state
  const [handsModalOpen, setHandsModalOpen] = useState(false);
  const [selectedHandPlayerId, setSelectedHandPlayerId] = useState<string | null>(null);
  const [handRevealed, setHandRevealed] = useState(false);

  // Bluff checker modal state
  const [bluffModalOpen, setBluffModalOpen] = useState(false);
  const [bluffVerdict, setBluffVerdict] = useState<{
    readonly playerName: string;
    readonly toldTruth: boolean;
    readonly penaltyDrinks: number;
    readonly rank: string;
  } | null>(null);

  const resetPyramid = useCallback(() => {
    setGame(createPyramidGame(players.state.players));
    setLastRevealedIndex(null);
    setSelectedHandPlayerId(null);
    setHandRevealed(false);
    setBluffVerdict(null);
    vibrate(30);
  }, [players.state.players]);

  const handleRevealSlot = (index: number) => {
    if (!isSlotUnlockable(game.slots, index)) return;
    const nextSlots = revealPyramidSlot(game.slots, index);
    const revealedSlot = nextSlots[index];
    setGame((prev) => ({ ...prev, slots: nextSlots }));
    setLastRevealedIndex(index);
    setBluffVerdict(null);

    if (revealedSlot && revealedSlot.level === 5) {
      vibrate([80, 50, 120, 50, 180]);
    } else {
      vibrate(25);
    }
  };

  const handleRevealNext = () => {
    const nextIdx = getNextRevealableIndex(game.slots);
    if (nextIdx !== null) {
      handleRevealSlot(nextIdx);
    }
  };

  const revealedCount = game.slots.filter((slot) => slot.revealed).length;
  const activeRow = getActiveRow(game.slots);
  const isFinished = activeRow === null;
  const lastRevealedSlot: PyramidSlot | null =
    lastRevealedIndex !== null ? (game.slots[lastRevealedIndex] ?? null) : null;

  // Group slots top-to-bottom (row 4 apex down to row 0 base) for pyramid rendering
  const rowsTopToBottom = [...PYRAMID_ROW_SIZES]
    .map((_, idx) => PYRAMID_ROW_SIZES.length - 1 - idx)
    .map((rowIdx) => ({
      rowIdx,
      level: rowIdx + 1,
      slots: game.slots.filter((slot) => slot.row === rowIdx),
    }));

  const selectedHand: SecretPlayerHand | null =
    game.hands.find((h) => h.playerId === selectedHandPlayerId) ?? null;

  const handsNeedSync =
    players.state.players.length > 0 &&
    (game.hands.length !== players.state.players.length ||
      players.state.players.some((p, i) => game.hands[i]?.playerId !== p.id));

  const handleCheckBluff = (hand: SecretPlayerHand) => {
    if (!lastRevealedSlot) return;
    const toldTruth = playerHasMatchingRank(hand, lastRevealedSlot.card.rank);
    setBluffVerdict({
      playerName: hand.playerName,
      toldTruth,
      penaltyDrinks: lastRevealedSlot.drinks * 2,
      rank: lastRevealedSlot.card.rank,
    });
    vibrate(toldTruth ? [35, 30, 35] : [90, 50, 130]);
  };

  if (showIntro) {
    return (
      <GameIntroRules
        title="Pyramid"
        subtitle="La Pirámide · Niveles multiplicadores, cartas secretas y faroles."
        icon={<Triangle className="h-6 w-6" />}
        playersLabel="2–10 jugadores"
        durationLabel="15–25 min"
        playerCount={players.state.players.length}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBack={onBack}
        onOpenPlayers={onOpenPlayers}
        onOpenShare={onOpenShare}
        onStart={() => {
          setGame(createPyramidGame(players.state.players));
          setLastRevealedIndex(null);
          setBluffVerdict(null);
          setShowIntro(false);
        }}
        startLabel="¡Armar la Pirámide!"
        steps={[
          {
            badge: 'Paso 1',
            title: 'Cartas secretas',
            description:
              'Si agregan jugadores, cada uno recibe sus cartas ocultas para espiar en privado (o jueguen en modo libre).',
          },
          {
            badge: 'Paso 2',
            title: 'Voltea de abajo arriba',
            description:
              'Se descubren 5 filas desde la base (x1 trago) hasta la cima (x5 tragos o Fondo).',
          },
          {
            badge: 'Paso 3',
            title: 'Miente o duda (x2)',
            description:
              'Si coincide tu carta —o si quieres mentir— manda tragos. Si alguien duda, ¡quien pierda toma el doble!',
          },
        ]}
        extraContent={
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              Valor de cada nivel de la pirámide
            </h3>
            <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2 text-center">
              {[
                { level: 'Nivel 1', cards: '5 cartas', drinks: '1 trago' },
                { level: 'Nivel 2', cards: '4 cartas', drinks: '2 tragos' },
                { level: 'Nivel 3', cards: '3 cartas', drinks: '3 tragos' },
                { level: 'Nivel 4', cards: '2 cartas', drinks: '4 tragos' },
                { level: 'Cima', cards: '1 carta', drinks: '5 / Fondo' },
              ].map((row, idx) => (
                <div
                  key={row.level}
                  className={`rounded-xl border px-1.5 py-2.5 ${
                    idx === 4
                      ? 'bg-[var(--gold-bg)] border-[var(--gold-border)]'
                      : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                  }`}
                >
                  <p className="text-[10px] font-extrabold uppercase text-[var(--text-secondary)]">
                    {row.level}
                  </p>
                  <p className="mt-0.5 text-xs font-black text-[var(--text-primary)]">
                    {row.drinks}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">{row.cards}</p>
                </div>
              ))}
            </div>
          </section>
        }
      />
    );
  }

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="safe-top sticky top-0 z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 bg-[var(--bg-header)] px-4 md:px-6 pb-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver al Hub"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-black tracking-tight text-[var(--text-primary)]">
              Pyramid
            </h1>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {revealedCount} de {PYRAMID_TOTAL_CARDS} cartas volteadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenPlayers}
            aria-label="Gestionar jugadores"
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <span>{players.state.players.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            aria-label="Ver reglas de Pyramid"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            aria-label="Compartir por código QR"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Responsive Main Area */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 sm:px-4 md:px-6 pb-3">
        {handsNeedSync && (
          <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-3.5 py-2 text-xs">
            <span className="font-bold text-[var(--accent-soft-text)]">
              Cambiaste la lista de jugadores. Reparte de nuevo para darles cartas secretas.
            </span>
            <button
              type="button"
              onClick={resetPyramid}
              className="shrink-0 rounded-xl bg-[var(--accent)] px-3 py-1 text-xs font-black text-[var(--accent-contrast)] cursor-pointer"
            >
              Repartir
            </button>
          </div>
        )}

        <div className="flex flex-1 flex-col md:grid md:grid-cols-12 md:gap-6 md:items-start">
          {/* Left / Top: Interactive 5-Row Pyramid */}
          <section
            aria-label="Tablero de La Pirámide"
            className="md:col-span-7 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-4 sm:p-5 shadow-[var(--surface-shadow)]"
          >
            <div className="flex items-center justify-between px-1 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                <Triangle className="h-3.5 w-3.5 text-[var(--accent)]" />
                {isFinished
                  ? '¡Pirámide completa!'
                  : `Nivel activo: ${(activeRow ?? 0) + 1} (${(activeRow ?? 0) + 1} ${
                      (activeRow ?? 0) + 1 === 1 ? 'trago' : 'tragos'
                    })`}
              </span>
              {game.hands.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedHandPlayerId(null);
                    setHandRevealed(false);
                    setHandsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--accent-soft-text)] hover:opacity-90 cursor-pointer"
                >
                  <Eye className="h-3 w-3" />
                  Manos secretas
                </button>
              )}
            </div>

            <div className="flex flex-col items-center gap-2 sm:gap-2.5">
              {rowsTopToBottom.map(({ rowIdx, level, slots }) => {
                const isRowActive = activeRow === rowIdx;
                return (
                  <div
                    key={rowIdx}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2.5 w-full rounded-2xl px-1 py-1 transition ${
                      isRowActive ? 'bg-[var(--accent-soft-bg)]' : ''
                    }`}
                  >
                    <span
                      className={`hidden sm:inline-flex w-9 shrink-0 items-center justify-center rounded-lg px-1.5 py-0.5 text-[11px] font-black ${
                        isRowActive
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'bg-[var(--bg-inset)] text-[var(--text-muted)]'
                      }`}
                    >
                      x{level}
                    </span>

                    <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                      {slots.map((slot) => {
                        const unlockable = isSlotUnlockable(game.slots, slot.index);
                        const isLatest = lastRevealedIndex === slot.index;
                        return (
                          <PlayingCard
                            key={slot.card.id}
                            card={slot.card}
                            isFlipped={slot.revealed}
                            size="xs"
                            onClick={unlockable ? () => handleRevealSlot(slot.index) : undefined}
                            disabled={!unlockable}
                            highlight={
                              isLatest
                                ? slot.level === 5
                                  ? 'royal'
                                  : 'accent'
                                : unlockable
                                  ? 'accent'
                                  : 'none'
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right / Bottom: Active Reveal Info + Thumb Controls */}
          <section className="mt-auto md:mt-0 md:col-span-5 flex flex-col gap-3 safe-bottom pt-3 md:pt-0">
            {/* Active Card Callout */}
            {lastRevealedSlot ? (
              <div
                key={lastRevealedSlot.card.id}
                className={`animate-fade-in-up rounded-3xl border p-4 shadow-[var(--surface-shadow)] ${
                  lastRevealedSlot.level === 5
                    ? 'bg-[var(--bg-surface)] border-[#F5B731]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex rounded-lg bg-[var(--accent-soft-bg)] px-2.5 py-0.5 text-sm font-black text-[var(--accent-soft-text)]">
                      {lastRevealedSlot.card.rank}
                    </span>
                    <h2 className="text-base font-black text-[var(--text-primary)]">
                      {lastRevealedSlot.level === 5
                        ? '¡CIMA! 5 tragos o Fondo'
                        : `Nivel ${lastRevealedSlot.level} · ${lastRevealedSlot.drinks} ${
                            lastRevealedSlot.drinks === 1 ? 'trago' : 'tragos'
                          }`}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    Duda = x{lastRevealedSlot.drinks * 2}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[var(--text-body)]">
                  Quien tenga un <strong>{lastRevealedSlot.card.rank}</strong> (o quiera{' '}
                  <strong>mentir con cara de póker</strong>) reparte{' '}
                  <strong>
                    {lastRevealedSlot.drinks}{' '}
                    {lastRevealedSlot.drinks === 1 ? 'trago' : 'tragos'}
                  </strong>
                  . Si alguien duda y te descubre, tomas el doble (
                  <strong>{lastRevealedSlot.drinks * 2}</strong>).
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setBluffVerdict(null);
                    setBluffModalOpen(true);
                  }}
                  className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--danger-soft-bg)] border border-[var(--danger-soft-border)] px-3 text-xs font-extrabold text-[var(--danger-soft-text)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>¡Alguien duda! Comprobar farol</span>
                </button>
              </div>
            ) : (
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                <p className="text-sm font-black text-[var(--text-primary)]">
                  Pirámide lista · 5 niveles (1 a 5 tragos)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {game.hands.length > 0
                    ? 'Primero cada jugador puede espiar sus cartas secretas arriba. Luego voltea desde la fila inferior (x1) hasta la cima (x5).'
                    : 'Toca cualquier carta resaltada de la fila inferior o pulsa el botón verde para empezar. Agrega jugadores si quieres repartir manos secretas.'}
                </p>
              </div>
            )}

            {/* Primary Thumb CTA */}
            {!isFinished ? (
              <button
                type="button"
                onClick={handleRevealNext}
                style={{ boxShadow: 'var(--accent-shadow)' }}
                className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                <Flame className="h-5 w-5" />
                <span>
                  Voltear carta · Nivel {(activeRow ?? 0) + 1} (x{(activeRow ?? 0) + 1})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={resetPyramid}
                style={{ boxShadow: 'var(--accent-shadow)' }}
                className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                <Sparkles className="h-5 w-5" />
                <span>Armar nueva pirámide</span>
              </button>
            )}

            {/* Secondary bottom controls */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (game.hands.length === 0) {
                    onOpenPlayers();
                  } else {
                    setSelectedHandPlayerId(null);
                    setHandRevealed(false);
                    setHandsModalOpen(true);
                  }
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
              >
                <Eye className="h-4 w-4 text-[var(--accent)]" />
                <span>{game.hands.length > 0 ? 'Ver manos' : '+ Manos'}</span>
              </button>

              <button
                type="button"
                onClick={resetPyramid}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
              >
                <RotateCcw className="h-4 w-4 text-[var(--text-secondary)]" />
                <span>Nueva pirámide</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Private Hands Modal */}
      {handsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pyramid-hands-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setHandsModalOpen(false)}
        >
          <div
            className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] px-5 pt-5 safe-bottom shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

            <div className="flex items-center justify-between gap-2">
              <h2
                id="pyramid-hands-title"
                className="text-lg font-black text-[var(--text-primary)]"
              >
                {selectedHand ? `Mano de ${selectedHand.playerName}` : 'Manos secretas'}
              </h2>
              <button
                type="button"
                onClick={() => setHandsModalOpen(false)}
                aria-label="Cerrar manos secretas"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!selectedHand ? (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  Elige tu nombre para espiar tus cartas sin que los demás vean:
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {game.hands.map((hand) => (
                    <button
                      key={hand.playerId}
                      type="button"
                      onClick={() => {
                        setSelectedHandPlayerId(hand.playerId);
                        setHandRevealed(false);
                      }}
                      className="flex items-center gap-2.5 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] p-3 text-left hover:border-[var(--accent)] active:scale-[0.98] transition cursor-pointer"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                        style={{ backgroundColor: hand.accent }}
                      >
                        {hand.playerName.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {hand.playerName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : !handRevealed ? (
              <div className="mt-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] text-[var(--accent)]">
                  <EyeOff className="h-7 w-7" />
                </div>
                <p className="mt-3 text-sm font-black text-[var(--text-primary)]">
                  Pásale el teléfono a {selectedHand.playerName}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Que nadie mire la pantalla antes de revelar tus {selectedHand.cards.length} cartas.
                </p>
                <button
                  type="button"
                  onClick={() => setHandRevealed(true)}
                  className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Revelar mis cartas</span>
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                  {selectedHand.cards.map((card) => {
                    const matchesCurrent =
                      lastRevealedSlot !== null && card.rank === lastRevealedSlot.card.rank;
                    return (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        isFlipped={true}
                        size="xs"
                        highlight={matchesCurrent ? 'accent' : 'none'}
                      />
                    );
                  })}
                </div>
                {lastRevealedSlot && (
                  <p className="mt-2 text-center text-xs font-semibold text-[var(--text-secondary)]">
                    Carta actual en la pirámide: <strong>{lastRevealedSlot.card.rank}</strong>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setHandRevealed(false);
                    setSelectedHandPlayerId(null);
                  }}
                  className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
                >
                  <EyeOff className="h-4 w-4" />
                  <span>Ocultar y volver</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bluff / Farol Verifier Modal */}
      {bluffModalOpen && lastRevealedSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pyramid-bluff-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setBluffModalOpen(false)}
        >
          <div
            className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] px-5 pt-5 safe-bottom shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

            <div className="flex items-center justify-between gap-2">
              <h2
                id="pyramid-bluff-title"
                className="text-lg font-black text-[var(--text-primary)]"
              >
                ¿Verdad o Farol? (Carta {lastRevealedSlot.card.rank})
              </h2>
              <button
                type="button"
                onClick={() => setBluffModalOpen(false)}
                aria-label="Cerrar verificador"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {bluffVerdict ? (
              <div
                className={`mt-4 rounded-2xl border p-4 text-center ${
                  bluffVerdict.toldTruth
                    ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                    : 'bg-[var(--danger-soft-bg)] border-[var(--danger-soft-border)]'
                }`}
              >
                {bluffVerdict.toldTruth ? (
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--accent)]" />
                ) : (
                  <XCircle className="mx-auto h-10 w-10 text-[var(--danger)]" />
                )}
                <p className="mt-2 text-base font-black text-[var(--text-primary)]">
                  {bluffVerdict.toldTruth
                    ? `¡${bluffVerdict.playerName} SÍ tenía un ${bluffVerdict.rank}!`
                    : `¡MENTIROSO! ${bluffVerdict.playerName} NO tenía ningún ${bluffVerdict.rank}`}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--text-body)]">
                  {bluffVerdict.toldTruth
                    ? `Quien dudó paga el doble: ¡${bluffVerdict.penaltyDrinks} tragos!`
                    : `${bluffVerdict.playerName} paga el doble por mentir: ¡${bluffVerdict.penaltyDrinks} tragos!`}
                </p>
              </div>
            ) : game.hands.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                <p className="text-xs text-[var(--text-secondary)]">
                  Toca al jugador que mandó tragos para verificar al instante si realmente tiene un{' '}
                  <strong>{lastRevealedSlot.card.rank}</strong> en su mano secreta:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {game.hands.map((hand) => (
                    <button
                      key={hand.playerId}
                      type="button"
                      onClick={() => handleCheckBluff(hand)}
                      className="flex items-center gap-2 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] p-3 text-left hover:border-[var(--accent)] active:scale-[0.98] transition cursor-pointer"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                        style={{ backgroundColor: hand.accent }}
                      >
                        {hand.playerName.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {hand.playerName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-[var(--bg-inset)] p-4 text-xs leading-relaxed text-[var(--text-body)]">
                <p>
                  <strong>Si quien mandó tragos enseña un {lastRevealedSlot.card.rank}:</strong>{' '}
                  quien dudó se toma el doble (<strong>{lastRevealedSlot.drinks * 2} tragos</strong>
                  ).
                </p>
                <p className="mt-2">
                  <strong>Si era mentira:</strong> el mentiroso se toma el doble (
                  <strong>{lastRevealedSlot.drinks * 2} tragos</strong>).
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setBluffModalOpen(false)}
              className="mt-5 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
            >
              Seguir jugando
            </button>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {rulesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pyramid-rules-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setRulesOpen(false)}
        >
          <div
            className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] px-5 pt-5 safe-bottom shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />
            <div className="flex items-center justify-between gap-2">
              <h2
                id="pyramid-rules-title"
                className="text-lg font-black text-[var(--text-primary)]"
              >
                Cómo se juega Pyramid
              </h2>
              <button
                type="button"
                onClick={() => setRulesOpen(false)}
                aria-label="Cerrar reglas"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="rounded-2xl bg-[var(--bg-inset)] p-3">
                <p className="font-black text-[var(--text-primary)]">1. Memoriza tus cartas</p>
                <p className="mt-1">
                  Cada jugador recibe cartas secretas (si agregan jugadores en el botón de arriba).
                  También pueden jugar con cartas físicas y usar solo la pirámide en pantalla.
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-inset)] p-3">
                <p className="font-black text-[var(--text-primary)]">2. Sube por niveles (x1 a x5)</p>
                <p className="mt-1">
                  Las cartas se voltean de abajo hacia arriba. Cada nivel multiplica los tragos:
                  fila 1 vale <strong>1 trago</strong>, fila 2 vale <strong>2</strong>… ¡hasta la
                  cima de <strong>5 tragos o Fondo</strong>!
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-inset)] p-3">
                <p className="font-black text-[var(--text-primary)]">3. Miente o duda</p>
                <p className="mt-1">
                  Cuando sale un número, cualquiera puede mandar tragos diciendo que tiene esa
                  carta… aunque sea mentira. Si alguien duda, comprueben con{' '}
                  <strong>Comprobar farol</strong>: quien pierda la apuesta toma el{' '}
                  <strong>doble</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRulesOpen(false)}
              className="mt-5 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
            >
              ¡A jugar!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
