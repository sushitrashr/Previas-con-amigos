import { useCallback, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Bus,
  CheckCircle2,
  ChevronLeft,
  Flame,
  QrCode,
  RotateCcw,
  Trophy,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { GameIntroRules } from '../../components/GameIntroRules';
import { PlayingCard, SuitIcon } from '../../components/PlayingCard';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import { createShuffledDeck, DECK_SIZE, SUITS, SUIT_NAMES_ES } from '../../engine/deck';
import type { Card, Suit, SuitColor } from '../../engine/deck';
import type { GameViewProps } from '../types';
import {
  BUS_TARGET_STOPS,
  drawWithReshuffle,
  evaluateColorRound,
  evaluateHigherLowerRound,
  evaluateInsideOutsideRound,
  evaluateSuitRound,
  getAceHighValue,
} from './logic';
import type { HigherLowerChoice, InsideOutsideChoice, RoundEvaluation } from './logic';

type Phase = 'questions' | 'player-summary' | 'bus' | 'bus-won';

interface PlayerRunSummary {
  readonly name: string;
  readonly hits: number;
  readonly drinksTaken: number;
}

const QUESTION_LABELS = [
  { step: 1, title: 'Ronda 1 · Rojo o Negro', hint: 'Adivina el color de tu primera carta.' },
  {
    step: 2,
    title: 'Ronda 2 · Mayor o Menor',
    hint: 'Compara contra tu 1ª carta (As vale 14 · empate pierde).',
  },
  {
    step: 3,
    title: 'Ronda 3 · Dentro o Fuera',
    hint: '¿Cae estrictamente dentro o fuera del rango de tus 2 cartas?',
  },
  {
    step: 4,
    title: 'Ronda 4 · Adivina el Palo',
    hint: 'Si aciertas repartes 4 tragos; si fallas tomas 2.',
  },
] as const;

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration
  }
}

export function RideTheBusGame({
  onBack,
  onOpenShare,
  onOpenPlayers,
  players,
  theme,
  onToggleTheme,
}: GameViewProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [remainingDeck, setRemainingDeck] = useState<Card[]>(() => createShuffledDeck());
  const [phase, setPhase] = useState<Phase>('questions');

  // Phase 1 state
  const [roundIndex, setRoundIndex] = useState(0); // 0..3
  const [handCards, setHandCards] = useState<Card[]>([]);
  const [lastResult, setLastResult] = useState<RoundEvaluation | null>(null);
  const [currentHits, setCurrentHits] = useState(0);
  const [currentDrinks, setCurrentDrinks] = useState(0);
  const [summaries, setSummaries] = useState<PlayerRunSummary[]>([]);
  const [reshuffleNotice, setReshuffleNotice] = useState(false);

  // Phase 2 (The Bus!) state
  const [busRider, setBusRider] = useState<string>('Jugador del Bus');
  const [busCards, setBusCards] = useState<Card[]>([]);
  const [busAttempts, setBusAttempts] = useState(1);
  const [busTotalDrinks, setBusTotalDrinks] = useState(0);
  const [busFeedback, setBusFeedback] = useState<{
    readonly type: 'win' | 'lose' | 'info';
    readonly headline: string;
    readonly detail: string;
  } | null>(null);
  const [busNeedsRetry, setBusNeedsRetry] = useState(false);

  const [rulesOpen, setRulesOpen] = useState(false);

  const hasPlayers = players.state.players.length > 0;
  const activePlayerName = players.currentPlayer?.name ?? 'Turno actual';

  const drawSafe = useCallback(
    (deck: readonly Card[]) => {
      const drawn = drawWithReshuffle(deck);
      if (drawn.reshuffled) {
        setReshuffleNotice(true);
        window.setTimeout(() => setReshuffleNotice(false), 2600);
      }
      return drawn;
    },
    []
  );

  const applyPhase1Outcome = useCallback(
    (drawnCard: Card, nextRemaining: Card[], evaluation: RoundEvaluation) => {
      const updatedHand = [...handCards, drawnCard];
      const nextHits = currentHits + (evaluation.won ? 1 : 0);
      const nextDrinks = currentDrinks + evaluation.drinksToTake;

      setRemainingDeck(nextRemaining);
      setHandCards(updatedHand);
      setLastResult(evaluation);
      setCurrentHits(nextHits);
      setCurrentDrinks(nextDrinks);
      vibrate(evaluation.won ? 25 : [50, 40, 60]);

      if (roundIndex >= 3) {
        const name = players.currentPlayer?.name ?? `Jugador #${summaries.length + 1}`;
        setSummaries((prev) => [
          ...prev,
          { name, hits: nextHits, drinksTaken: nextDrinks },
        ]);
        setPhase('player-summary');
      } else {
        setRoundIndex((prev) => prev + 1);
      }
    },
    [currentDrinks, currentHits, handCards, players.currentPlayer?.name, roundIndex, summaries.length]
  );

  const handleColorGuess = (guess: SuitColor) => {
    const { card, remaining } = drawSafe(remainingDeck);
    applyPhase1Outcome(card, remaining, evaluateColorRound(card, guess));
  };

  const handleHigherLowerGuess = (guess: HigherLowerChoice) => {
    const firstCard = handCards[0];
    if (!firstCard) return;
    const { card, remaining } = drawSafe(remainingDeck);
    applyPhase1Outcome(card, remaining, evaluateHigherLowerRound(firstCard, card, guess));
  };

  const handleInsideOutsideGuess = (guess: InsideOutsideChoice) => {
    const firstCard = handCards[0];
    const secondCard = handCards[1];
    if (!firstCard || !secondCard) return;
    const { card, remaining } = drawSafe(remainingDeck);
    applyPhase1Outcome(
      card,
      remaining,
      evaluateInsideOutsideRound(firstCard, secondCard, card, guess)
    );
  };

  const handleSuitGuess = (guess: Suit) => {
    const { card, remaining } = drawSafe(remainingDeck);
    applyPhase1Outcome(card, remaining, evaluateSuitRound(card, guess));
  };

  const handleNextPlayerRound = () => {
    if (hasPlayers) {
      players.advance();
    }
    setHandCards([]);
    setRoundIndex(0);
    setLastResult(null);
    setCurrentHits(0);
    setCurrentDrinks(0);
    setPhase('questions');
  };

  const startBusPhase = (riderName?: string) => {
    let chosenRider = riderName;
    if (!chosenRider) {
      if (summaries.length > 0) {
        const worst = [...summaries].sort(
          (a, b) => b.drinksTaken - a.drinksTaken || a.hits - b.hits
        )[0];
        chosenRider = worst?.name ?? activePlayerName;
      } else {
        chosenRider = hasPlayers ? activePlayerName : 'Quien perdió';
      }
    }

    const { card, remaining } = drawSafe(remainingDeck);
    setRemainingDeck(remaining);
    setBusRider(chosenRider);
    setBusCards([card]);
    setBusAttempts(1);
    setBusTotalDrinks(0);
    setBusNeedsRetry(false);
    setBusFeedback({
      type: 'info',
      headline: `Parada 1 lista (${card.rank})`,
      detail: `¿La siguiente carta será Mayor o Menor que ${card.rank} (${getAceHighValue(card)})?`,
    });
    setPhase('bus');
    vibrate([40, 30, 40]);
  };

  const handleBusGuess = (guess: HigherLowerChoice) => {
    if (busNeedsRetry) return;
    const prevCard = busCards[busCards.length - 1];
    if (!prevCard) return;

    const { card, remaining } = drawSafe(remainingDeck);
    const evaluation = evaluateHigherLowerRound(prevCard, card, guess);
    const updatedBusCards = [...busCards, card];

    setRemainingDeck(remaining);
    setBusCards(updatedBusCards);

    if (evaluation.won) {
      vibrate(30);
      if (updatedBusCards.length >= BUS_TARGET_STOPS) {
        setPhase('bus-won');
        vibrate([60, 40, 60, 40, 140]);
        setBusFeedback({
          type: 'win',
          headline: '¡TE BAJASTE DEL BUS!',
          detail: `Superaste las ${BUS_TARGET_STOPS} paradas seguidas.`,
        });
      } else {
        setBusFeedback({
          type: 'win',
          headline: `¡Bien! Avanzaste a la parada ${updatedBusCards.length}/${BUS_TARGET_STOPS}`,
          detail: `Ahora compara contra ${card.rank} (${getAceHighValue(card)}).`,
        });
      }
    } else {
      const penalty = updatedBusCards.length - 1;
      setBusTotalDrinks((prev) => prev + penalty);
      setBusNeedsRetry(true);
      vibrate([80, 50, 120]);
      setBusFeedback({
        type: 'lose',
        headline: `¡Fallaste en la parada ${updatedBusCards.length}!`,
        detail: `${evaluation.headline}. Tomas ${penalty} ${penalty === 1 ? 'trago' : 'tragos'} y vuelves a la parada 1.`,
      });
    }
  };

  const handleRetryBus = () => {
    const { card, remaining } = drawSafe(remainingDeck);
    setRemainingDeck(remaining);
    setBusCards([card]);
    setBusAttempts((prev) => prev + 1);
    setBusNeedsRetry(false);
    setBusFeedback({
      type: 'info',
      headline: `Intento #${busAttempts + 1} · Base ${card.rank}`,
      detail: `¿La próxima carta será Mayor o Menor que ${card.rank} (${getAceHighValue(card)})?`,
    });
  };

  const handleFullReset = () => {
    setRemainingDeck(createShuffledDeck());
    setPhase('questions');
    setRoundIndex(0);
    setHandCards([]);
    setLastResult(null);
    setCurrentHits(0);
    setCurrentDrinks(0);
    setSummaries([]);
    setBusCards([]);
    setBusAttempts(1);
    setBusTotalDrinks(0);
    setBusFeedback(null);
    setBusNeedsRetry(false);
    players.reset();
  };

  const activeQuestion = QUESTION_LABELS[roundIndex] ?? QUESTION_LABELS[0];
  const latestCard = handCards[handCards.length - 1] ?? null;
  const firstCard = handCards[0] ?? null;
  const secondCard = handCards[1] ?? null;
  const busCurrentCard = busCards[busCards.length - 1] ?? null;

  const lowRange =
    firstCard && secondCard
      ? Math.min(getAceHighValue(firstCard), getAceHighValue(secondCard))
      : null;
  const highRange =
    firstCard && secondCard
      ? Math.max(getAceHighValue(firstCard), getAceHighValue(secondCard))
      : null;

  const allPlayersDone = hasPlayers && summaries.length >= players.state.players.length;
  const worstSummary =
    summaries.length > 0
      ? [...summaries].sort((a, b) => b.drinksTaken - a.drinksTaken || a.hits - b.hits)[0]
      : null;

  if (showIntro) {
    return (
      <GameIntroRules
        title="Ride the Bus"
        subtitle="Súbete al Bus · Supera 4 preguntas o afronta las 5 paradas finales."
        icon={<Bus className="h-6 w-6" />}
        playersLabel="2–10 jugadores"
        durationLabel="10–20 min"
        playerCount={players.state.players.length}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBack={onBack}
        onOpenPlayers={onOpenPlayers}
        onOpenShare={onOpenShare}
        onStart={() => setShowIntro(false)}
        startLabel="¡Empezar Ride the Bus!"
        steps={[
          {
            badge: 'Fase 1',
            title: 'Las 4 Preguntas',
            description:
              'Cada jugador intenta adivinar 4 cartas seguidas. Cada acierto reparte tragos y cada fallo te hace tomar.',
          },
          {
            badge: 'Regla clave',
            title: 'As = 14 · Empate pierde',
            description:
              'El As es la carta más alta (14). Si sale el mismo número en Mayor/Menor o en el borde del rango, pierdes.',
          },
          {
            badge: 'Fase 2',
            title: '¡Subirse al Bus!',
            description:
              'Quien acumule más tragos debe pasar 5 paradas seguidas de Mayor/Menor. Si falla, toma por cada parada y vuelve al inicio.',
          },
        ]}
        extraContent={
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              Orden de las 4 rondas
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { num: '1', name: 'Rojo o Negro', detail: 'Acierta: repartes 1 · Falla: tomas 1' },
                { num: '2', name: 'Mayor o Menor', detail: 'Contra tu 1ª carta · Empate pierde' },
                { num: '3', name: 'Dentro o Fuera', detail: 'Entre tus 2 cartas · Acierta: repartes 2' },
                { num: '4', name: 'Adivina el Palo', detail: 'Acierta: repartes 4 · Falla: tomas 2' },
              ].map((round) => (
                <div
                  key={round.num}
                  className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] p-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft-bg)] text-xs font-black text-[var(--accent-soft-text)]">
                    {round.num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-[var(--text-primary)]">{round.name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{round.detail}</p>
                  </div>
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
      {/* Responsive Top Bar */}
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
              Ride the Bus
            </h1>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {phase === 'bus' || phase === 'bus-won'
                ? `Fase Final · El Bus (${busCards.length}/${BUS_TARGET_STOPS})`
                : `Fase 1 · ${remainingDeck.length}/${DECK_SIZE} cartas`}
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
            aria-label="Ver reglas de Ride the Bus"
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

      {/* Main Responsive Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 md:px-6 pb-3">
        {reshuffleNotice && (
          <div className="mb-2 rounded-xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-3 py-2 text-center text-xs font-bold text-[var(--accent-soft-text)]">
            Baraja agotada: se mezclaron automáticamente 52 cartas nuevas.
          </div>
        )}

        {/* PHASE 1: 4 QUESTIONS */}
        {phase === 'questions' && (
          <div className="flex flex-1 flex-col md:grid md:grid-cols-12 md:gap-6 md:items-start">
            {/* Left / Top: Status + 4-Card Track */}
            <div className="md:col-span-7 flex flex-col gap-3">
              {/* Turn & Phase Banner */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-2.5 shadow-[var(--surface-shadow)]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft-bg)] text-[var(--accent)]">
                    <Bus className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-black text-[var(--text-primary)]">
                      {hasPlayers ? `Turno de ${activePlayerName}` : 'Ronda de 4 preguntas'}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Aciertos: {currentHits} · Tragos: {currentDrinks}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startBusPhase()}
                  className="shrink-0 rounded-xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--accent-soft-text)] hover:opacity-90 active:scale-95 transition cursor-pointer"
                >
                  Ir directo al Bus
                </button>
              </div>

              {/* 4-Card Spread */}
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                <div className="grid grid-cols-4 gap-2 sm:gap-3 place-items-center">
                  {[0, 1, 2, 3].map((slot) => {
                    const slotCard = handCards[slot] ?? null;
                    const isCurrentSlot = slot === roundIndex;
                    return (
                      <div key={slot} className="flex flex-col items-center gap-1.5">
                        <PlayingCard
                          card={slotCard}
                          isFlipped={slotCard !== null}
                          size="xs"
                          highlight={
                            isCurrentSlot
                              ? 'accent'
                              : slot === handCards.length - 1 && lastResult
                                ? lastResult.won
                                  ? 'accent'
                                  : 'crimson'
                                : 'none'
                          }
                        />
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            isCurrentSlot
                              ? 'text-[var(--accent)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {slot === 0
                            ? 'Color'
                            : slot === 1
                              ? 'May/Men'
                              : slot === 2
                                ? 'Rango'
                                : 'Palo'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Highlight latest revealed card or prompt */}
                {lastResult && latestCard && (
                  <div
                    key={latestCard.id}
                    className={`animate-fade-in-up mt-4 flex items-start gap-2.5 rounded-2xl border p-3 ${
                      lastResult.won
                        ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                        : 'bg-[var(--danger-soft-bg)] border-[var(--danger-soft-border)]'
                    }`}
                  >
                    {lastResult.won ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)] mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-[var(--danger)] mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-black text-[var(--text-primary)]">
                        {lastResult.headline}
                      </p>
                      <p className="text-xs text-[var(--text-body)] mt-0.5">{lastResult.detail}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right / Bottom: Active Prompt & Large One-Handed Controls */}
            <div className="mt-auto md:mt-0 md:col-span-5 flex flex-col gap-3 safe-bottom pt-3 md:pt-0">
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                <span className="inline-flex rounded-full bg-[var(--accent-soft-bg)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--accent-soft-text)]">
                  Paso {activeQuestion.step} de 4
                </span>
                <h2 className="mt-2 text-lg font-black text-[var(--text-primary)]">
                  {activeQuestion.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeQuestion.hint}
                </p>

                {roundIndex === 1 && firstCard && (
                  <p className="mt-2 rounded-xl bg-[var(--bg-inset)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]">
                    Tu referencia: <span className="text-[var(--accent)]">{firstCard.rank}</span>{' '}
                    (valor {getAceHighValue(firstCard)})
                  </p>
                )}

                {roundIndex === 2 && lowRange !== null && highRange !== null && (
                  <p className="mt-2 rounded-xl bg-[var(--bg-inset)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]">
                    Rango actual: <span className="text-[var(--accent)]">{lowRange}</span> a{' '}
                    <span className="text-[var(--accent)]">{highRange}</span>
                    {lowRange === highRange ? ' (mismo número: ¡Fuera es más seguro!)' : ''}
                  </p>
                )}

                {/* Round-specific large touch buttons */}
                <div className="mt-4">
                  {roundIndex === 0 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleColorGuess('red')}
                        className="flex min-h-[60px] flex-col items-center justify-center rounded-2xl bg-[#DC2626] text-white font-black shadow-md hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
                      >
                        <span className="text-base">Rojo</span>
                        <span className="text-xs opacity-90">♥ ♦</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleColorGuess('black')}
                        className="flex min-h-[60px] flex-col items-center justify-center rounded-2xl bg-[#18181B] text-white font-black shadow-md hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
                      >
                        <span className="text-base">Negro</span>
                        <span className="text-xs opacity-90">♠ ♣</span>
                      </button>
                    </div>
                  )}

                  {roundIndex === 1 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleHigherLowerGuess('higher')}
                        style={{ boxShadow: 'var(--accent-shadow)' }}
                        className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] text-base font-black hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                      >
                        <ArrowUp className="h-5 w-5" />
                        <span>Mayor</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleHigherLowerGuess('lower')}
                        className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-inset)] border-2 border-[var(--border-strong)] text-[var(--text-primary)] text-base font-black hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer"
                      >
                        <ArrowDown className="h-5 w-5" />
                        <span>Menor</span>
                      </button>
                    </div>
                  )}

                  {roundIndex === 2 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleInsideOutsideGuess('inside')}
                        style={{ boxShadow: 'var(--accent-shadow)' }}
                        className="flex min-h-[60px] items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] text-base font-black hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                      >
                        Dentro
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsideOutsideGuess('outside')}
                        className="flex min-h-[60px] items-center justify-center rounded-2xl bg-[var(--bg-inset)] border-2 border-[var(--border-strong)] text-[var(--text-primary)] text-base font-black hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer"
                      >
                        Fuera
                      </button>
                    </div>
                  )}

                  {roundIndex === 3 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {SUITS.map((suit) => {
                        const isRed = suit === 'hearts' || suit === 'diamonds';
                        return (
                          <button
                            key={suit}
                            type="button"
                            onClick={() => handleSuitGuess(suit)}
                            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-strong)] px-3 text-sm font-black text-[var(--text-primary)] hover:border-[var(--accent)] active:scale-[0.98] transition cursor-pointer"
                          >
                            <SuitIcon
                              suit={suit}
                              className={`h-5 w-5 ${isRed ? 'text-[#DC2626]' : 'text-[var(--text-primary)]'}`}
                            />
                            <span>{SUIT_NAMES_ES[suit]}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleFullReset}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-[0.98] transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar baraja</span>
              </button>
            </div>
          </div>
        )}

        {/* PHASE 1 SUMMARY */}
        {phase === 'player-summary' && (
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between gap-4 py-2">
            <div className="space-y-4">
              {/* Show all 4 drawn cards */}
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                <div className="grid grid-cols-4 gap-2 sm:gap-3 place-items-center">
                  {handCards.map((c) => (
                    <PlayingCard key={c.id} card={c} isFlipped={true} size="xs" />
                  ))}
                </div>

                {lastResult && (
                  <div className="mt-4 rounded-2xl bg-[var(--bg-inset)] p-3.5 text-center">
                    <p className="text-base font-black text-[var(--text-primary)]">
                      {lastResult.headline}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{lastResult.detail}</p>
                    <p className="mt-2 text-xs font-extrabold text-[var(--accent-soft-text)]">
                      Resumen turno: {currentHits}/4 aciertos · {currentDrinks} tragos tomados
                    </p>
                  </div>
                )}
              </div>

              {/* Group Scoreboard */}
              {summaries.length > 0 && (
                <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                    Tabla de esta ronda
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {summaries.map((entry, idx) => {
                      const isCandidate = worstSummary?.name === entry.name;
                      return (
                        <li
                          key={`${entry.name}-${idx}`}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                            isCandidate
                              ? 'bg-[var(--danger-soft-bg)] border-[var(--danger-soft-border)]'
                              : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                          }`}
                        >
                          <span className="text-sm font-bold text-[var(--text-primary)]">
                            {entry.name}
                            {isCandidate && allPlayersDone ? ' · ¡Al Bus!' : ''}
                          </span>
                          <span className="text-xs font-semibold text-[var(--text-secondary)]">
                            {entry.hits}/4 aciertos · {entry.drinksTaken} tragos
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="safe-bottom flex flex-col gap-2.5 pt-2">
              {hasPlayers && !allPlayersDone ? (
                <>
                  <button
                    type="button"
                    onClick={handleNextPlayerRound}
                    style={{ boxShadow: 'var(--accent-shadow)' }}
                    className="flex min-h-[58px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                  >
                    Siguiente turno · {players.nextPlayer?.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => startBusPhase()}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text-primary)] active:scale-[0.98] transition cursor-pointer"
                  >
                    <Bus className="h-4 w-4 text-[var(--accent)]" />
                    <span>Saltar directo al Bus</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startBusPhase(worstSummary?.name)}
                    style={{ boxShadow: 'var(--accent-shadow)' }}
                    className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                  >
                    <Flame className="h-5 w-5" />
                    <span>
                      ¡Subir al Bus{worstSummary ? ` (${worstSummary.name})` : ''}!
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPlayerRound}
                    className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text-primary)] active:scale-[0.98] transition cursor-pointer"
                  >
                    Jugar otra ronda de 4 preguntas
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* PHASE 2: RIDE THE BUS SURVIVAL */}
        {(phase === 'bus' || phase === 'bus-won') && (
          <div className="flex flex-1 flex-col md:grid md:grid-cols-12 md:gap-6 md:items-start">
            {/* Left / Top: 5-Stop Track + Active Card */}
            <div className="md:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-2.5 shadow-[var(--surface-shadow)]">
                <div className="min-w-0">
                  <p className="truncate text-xs font-black text-[var(--text-primary)]">
                    En el Bus: {busRider}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Intento #{busAttempts} · Tragos acumulados: {busTotalDrinks}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--accent-soft-bg)] px-2.5 py-1 text-[11px] font-black text-[var(--accent-soft-text)]">
                  Parada {busCards.length}/{BUS_TARGET_STOPS}
                </span>
              </div>

              {/* 5 Bus Stops Visual Card Row */}
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 place-items-center">
                  {Array.from({ length: BUS_TARGET_STOPS }).map((_, idx) => {
                    const stopCard = busCards[idx] ?? null;
                    const isLatest = idx === busCards.length - 1;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <PlayingCard
                          card={stopCard}
                          isFlipped={stopCard !== null}
                          size="xs"
                          highlight={
                            isLatest
                              ? busNeedsRetry
                                ? 'crimson'
                                : 'accent'
                              : 'none'
                          }
                        />
                        <span className="text-[10px] font-bold text-[var(--text-muted)]">
                          #{idx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {busFeedback && (
                  <div
                    className={`mt-4 rounded-2xl border p-3.5 text-center ${
                      busFeedback.type === 'lose'
                        ? 'bg-[var(--danger-soft-bg)] border-[var(--danger-soft-border)]'
                        : busFeedback.type === 'win'
                          ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                          : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <p className="text-sm font-black text-[var(--text-primary)]">
                      {busFeedback.headline}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-body)]">{busFeedback.detail}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right / Bottom: Bus Controls */}
            <div className="mt-auto md:mt-0 md:col-span-5 flex flex-col gap-3 safe-bottom pt-3 md:pt-0">
              {phase === 'bus-won' ? (
                <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--accent-soft-border)] p-5 text-center shadow-[var(--surface-shadow)]">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] text-[var(--accent)]">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <h2 className="mt-3 text-xl font-black text-[var(--text-primary)]">
                    ¡{busRider} se bajó del Bus!
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Lo logró en {busAttempts} {busAttempts === 1 ? 'intento' : 'intentos'} con{' '}
                    {busTotalDrinks} tragos acumulados.
                  </p>
                  <button
                    type="button"
                    onClick={handleFullReset}
                    style={{ boxShadow: 'var(--accent-shadow)' }}
                    className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                  >
                    <RotateCcw className="h-5 w-5" />
                    <span>Nueva partida</span>
                  </button>
                </div>
              ) : busNeedsRetry ? (
                <button
                  type="button"
                  onClick={handleRetryBus}
                  style={{ boxShadow: 'var(--accent-shadow)' }}
                  className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-base font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>Volver a intentar desde Parada 1</span>
                </button>
              ) : (
                <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Compara contra {busCurrentCard?.rank} (
                    {busCurrentCard ? getAceHighValue(busCurrentCard) : ''}) · As = 14
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleBusGuess('higher')}
                      style={{ boxShadow: 'var(--accent-shadow)' }}
                      className="flex min-h-[62px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] text-base font-black hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                    >
                      <ArrowUp className="h-5 w-5" />
                      <span>Mayor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBusGuess('lower')}
                      className="flex min-h-[62px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-inset)] border-2 border-[var(--border-strong)] text-[var(--text-primary)] text-base font-black hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer"
                    >
                      <ArrowDown className="h-5 w-5" />
                      <span>Menor</span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleFullReset}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-[0.98] transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar partida</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Rules Modal */}
      {rulesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rtb-rules-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setRulesOpen(false)}
        >
          <div
            className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] px-5 pt-5 safe-bottom shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />
            <div className="flex items-center justify-between gap-2">
              <h2 id="rtb-rules-title" className="text-lg font-black text-[var(--text-primary)]">
                Cómo se juega Ride the Bus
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

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="rounded-2xl bg-[var(--bg-inset)] p-3">
                <p className="font-black text-[var(--text-primary)]">Fase 1 · Las 4 Preguntas</p>
                <p className="mt-1">
                  Cada jugador intenta adivinar 4 cartas seguidas: <strong>Rojo/Negro</strong>,{' '}
                  <strong>Mayor/Menor</strong>, <strong>Dentro/Fuera</strong> y{' '}
                  <strong>Palo</strong>. El As vale <strong>14</strong> (la más alta) y los empates
                  siempre pierden. Quien acumule más tragos se sube al Bus.
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-inset)] p-3">
                <p className="font-black text-[var(--text-primary)]">Fase 2 · ¡El Bus!</p>
                <p className="mt-1">
                  Para bajarse del Bus hay que superar <strong>5 paradas seguidas</strong>{' '}
                  adivinando Mayor o Menor. Si fallas, tomas tantos tragos como paradas hayas
                  avanzado y vuelves a la parada 1.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRulesOpen(false)}
              className="mt-5 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
