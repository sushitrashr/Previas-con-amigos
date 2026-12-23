import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  Crown,
  Flame,
  Plus,
  QrCode,
  RotateCcw,
  ScrollText,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  createDeckState,
  DECK_SIZE,
  drawFromDeckState,
} from '../../engine/deck';
import type { Card, DeckState } from '../../engine/deck';
import { GameIntroRules } from '../../components/GameIntroRules';
import { PlayingCard } from '../../components/PlayingCard';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import type { GameViewProps } from '../types';
import { getKingSpecificText, KINGS_CUP_RULES, ORDERED_RANKS } from './rules';
import { RulesSheet } from './RulesSheet';
import type { CustomRuleItem } from './RulesSheet';

const FLIP_SWAP_DELAY_MS = 250;

function vibratePattern(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported haptics
  }
}

export function KingsCupGame({
  onBack,
  onOpenShare,
  onOpenPlayers,
  players,
  theme,
  onToggleTheme,
}: GameViewProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [deckState, setDeckState] = useState<DeckState>(() => createDeckState());
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const [kingsDrawn, setKingsDrawn] = useState(0);
  const [customRules, setCustomRules] = useState<CustomRuleItem[]>([]);
  const [questionMasterName, setQuestionMasterName] = useState<string | null>(null);
  const [activePlayerForCard, setActivePlayerForCard] = useState<string | null>(null);

  const [rulesSheetOpen, setRulesSheetOpen] = useState(false);
  const [rulesSheetTab, setRulesSheetTab] = useState<'rules' | 'active' | 'history'>('rules');
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);

  const swapTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const remainingCount = deckState.remaining.length;
  const drawnCount = deckState.drawn.length;
  const isDeckFinished = remainingCount === 0 && currentCard !== null && isFlipped;
  const isFourthKingCurrent = currentCard?.rank === 'K' && kingsDrawn >= 4;

  const commitDraw = useCallback(() => {
    const { card, nextState } = drawFromDeckState(deckState);
    if (!card) {
      setIsAnimating(false);
      return;
    }

    const drawerName = players.currentPlayer?.name ?? null;
    setActivePlayerForCard(drawerName);
    setDeckState(nextState);
    setCurrentCard(card);
    setIsFlipped(true);

    if (card.rank === 'K') {
      const nextKings = kingsDrawn + 1;
      setKingsDrawn(nextKings);
      if (nextKings >= 4) {
        vibratePattern([100, 60, 120, 60, 220]);
      } else {
        vibratePattern([45, 35, 65]);
      }
    } else {
      vibratePattern(20);
    }

    if (card.rank === 'Q' && drawerName) {
      setQuestionMasterName(drawerName);
    }

    if (players.state.players.length > 0) {
      players.advance();
    }

    settleTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
    }, 260);
  }, [deckState, kingsDrawn, players]);

  const handleDrawNext = useCallback(() => {
    if (isAnimating || remainingCount === 0) return;

    clearTimers();
    setIsAnimating(true);

    if (!isFlipped || !currentCard) {
      commitDraw();
      return;
    }

    setIsFlipped(false);
    swapTimerRef.current = window.setTimeout(() => {
      commitDraw();
    }, FLIP_SWAP_DELAY_MS);
  }, [clearTimers, commitDraw, currentCard, isAnimating, isFlipped, remainingCount]);

  const handleResetGame = useCallback(() => {
    clearTimers();
    setDeckState(createDeckState());
    setCurrentCard(null);
    setIsFlipped(false);
    setIsAnimating(false);
    setKingsDrawn(0);
    setCustomRules([]);
    setQuestionMasterName(null);
    setActivePlayerForCard(null);
    setConfirmRestartOpen(false);
    players.reset();
    vibratePattern(30);
  }, [clearTimers, players]);

  const handleAddCustomRule = useCallback(
    (text: string) => {
      setCustomRules((prev) => [
        ...prev,
        {
          id: `rule-${Date.now().toString(36)}-${prev.length}`,
          text,
          author: activePlayerForCard ?? undefined,
        },
      ]);
    },
    [activePlayerForCard]
  );

  const handleRemoveCustomRule = useCallback((id: string) => {
    setCustomRules((prev) => prev.filter((rule) => rule.id !== id));
  }, []);

  const openRulesTab = (tab: 'rules' | 'active' | 'history') => {
    setRulesSheetTab(tab);
    setRulesSheetOpen(true);
  };

  const activeRule = currentCard ? KINGS_CUP_RULES[currentCard.rank] : null;
  const kingDetails = currentCard?.rank === 'K' ? getKingSpecificText(kingsDrawn) : null;
  const upcomingPlayer = players.currentPlayer;
  const hasPlayers = players.state.players.length > 0;

  if (showIntro) {
    return (
      <GameIntroRules
        title="King's Cup"
        subtitle="La Copa del Rey · Cada carta dispara una regla y el 4º Rey toma la copa."
        icon={<Crown className="h-6 w-6" />}
        playersLabel="2–20 jugadores"
        durationLabel="15–30 min"
        playerCount={players.state.players.length}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBack={onBack}
        onOpenPlayers={onOpenPlayers}
        onOpenShare={onOpenShare}
        onStart={() => setShowIntro(false)}
        startLabel="¡Empezar King's Cup!"
        steps={[
          {
            badge: 'Paso 1',
            title: 'Copa vacía en el centro',
            description:
              'Coloquen un vaso grande vacío en el medio de la mesa y tengan sus bebidas listas.',
          },
          {
            badge: 'Paso 2',
            title: 'Saca una carta por turno',
            description:
              'Cada carta activa una regla distinta (Cascada, Suelo, Cielo, Rima, Crea una regla...).',
          },
          {
            badge: 'Paso 3',
            title: 'Cuidado con los 4 Reyes',
            description:
              'Los 3 primeros Reyes sirven en la copa central. ¡Quien saque el 4º Rey se la toma completa!',
          },
        ]}
        extraContent={
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
              Resumen rápido de cartas (A–K)
            </h3>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ORDERED_RANKS.map((rank) => {
                const rule = KINGS_CUP_RULES[rank];
                return (
                  <div
                    key={rank}
                    className="flex items-center gap-2 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2.5 py-2"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                        rank === 'K'
                          ? 'bg-[var(--gold-bg)] text-[var(--gold-text)] border border-[var(--gold-border)]'
                          : 'bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                      }`}
                    >
                      {rank}
                    </span>
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {rule.title}
                    </span>
                  </div>
                );
              })}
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
              King&apos;s Cup
            </h1>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {remainingCount} de {DECK_SIZE} cartas restantes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenPlayers}
            aria-label="Gestionar jugadores"
            className="relative flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <span>{players.state.players.length}</span>
          </button>

          <button
            type="button"
            onClick={() => openRulesTab('rules')}
            aria-label="Ver reglas y cartas jugadas"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <BookOpen className="h-4 w-4" />
            {customRules.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-black text-[var(--accent-contrast)]">
                {customRules.length}
              </span>
            )}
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

      {/* Responsive Play Area: 1-col mobile / 2-col tablet & desktop */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 md:px-6 pb-3 md:py-4">
        <div className="flex flex-1 flex-col md:grid md:grid-cols-12 md:gap-8 md:items-center">
          {/* Status Strip (top on mobile, top of right column on desktop) */}
          <div className="flex flex-col gap-2 md:hidden">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2.5 shadow-[var(--surface-shadow)]">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Copa
                </span>
                <div className="flex items-center gap-1" aria-label={`${kingsDrawn} de 4 reyes`}>
                  {[1, 2, 3, 4].map((slot) => {
                    const filled = kingsDrawn >= slot;
                    const isFinal = slot === 4 && filled;
                    return (
                      <span
                        key={slot}
                        className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-all duration-300 ${
                          isFinal
                            ? 'bg-[var(--danger)] border-[#F5B731] text-white scale-110 shadow-[0_0_12px_rgba(220,38,38,0.65)]'
                            : filled
                              ? 'bg-[var(--gold-bg)] border-[var(--gold-border)] text-[var(--gold-text)]'
                              : 'bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--crown-empty)]'
                        }`}
                      >
                        <Crown className="h-3.5 w-3.5" />
                      </span>
                    );
                  })}
                </div>
              </div>

              {hasPlayers ? (
                <button
                  type="button"
                  onClick={onOpenPlayers}
                  className="flex items-center gap-1.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-2.5 py-1 text-right active:scale-95 transition cursor-pointer min-w-0"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        (activePlayerForCard && isFlipped
                          ? players.state.players.find((p) => p.name === activePlayerForCard)
                              ?.accent
                          : upcomingPlayer?.accent) ?? '#059669',
                    }}
                  />
                  <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                    {activePlayerForCard && isFlipped ? 'Sacó:' : 'Turno:'}
                  </span>
                  <span className="truncate max-w-[96px] text-xs font-extrabold text-[var(--text-primary)]">
                    {activePlayerForCard && isFlipped ? activePlayerForCard : upcomingPlayer?.name}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPlayers}
                  className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer"
                >
                  + Turnos
                </button>
              )}
            </div>
          </div>

          {/* Left Column (Desktop) / Center Stage (Mobile): 3D Playing Card */}
          <section className="flex flex-1 md:flex-initial md:col-span-5 flex-col items-center justify-center py-4 md:py-6">
            <div className="relative flex flex-col items-center">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-opacity duration-500 ${
                  isFourthKingCurrent
                    ? 'bg-[#DC2626]/30 opacity-100'
                    : isFlipped
                      ? 'bg-[#10B981]/20 opacity-90'
                      : 'bg-[#10B981]/15 opacity-60'
                }`}
              />

              <PlayingCard
                card={currentCard}
                isFlipped={isFlipped}
                size="lg"
                onClick={remainingCount > 0 ? handleDrawNext : undefined}
                disabled={isAnimating || remainingCount === 0}
                highlight={
                  isFourthKingCurrent
                    ? 'royal'
                    : currentCard?.rank === 'K'
                      ? 'crimson'
                      : 'none'
                }
                showDeckStack={remainingCount > 0}
                remainingCount={remainingCount}
              />
            </div>
          </section>

          {/* Right Column (Desktop) / Lower Section (Mobile): Status, Rule Card & Controls */}
          <section className="md:col-span-7 flex flex-col gap-3 safe-bottom">
            {/* Desktop Status Strip */}
            <div className="hidden md:flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 shadow-[var(--surface-shadow)]">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Copa del Rey
                </span>
                <div className="flex items-center gap-1.5" aria-label={`${kingsDrawn} de 4 reyes`}>
                  {[1, 2, 3, 4].map((slot) => {
                    const filled = kingsDrawn >= slot;
                    const isFinal = slot === 4 && filled;
                    return (
                      <span
                        key={slot}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all duration-300 ${
                          isFinal
                            ? 'bg-[var(--danger)] border-[#F5B731] text-white scale-110 shadow-[0_0_12px_rgba(220,38,38,0.65)]'
                            : filled
                              ? 'bg-[var(--gold-bg)] border-[var(--gold-border)] text-[var(--gold-text)]'
                              : 'bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--crown-empty)]'
                        }`}
                      >
                        <Crown className="h-4 w-4" />
                      </span>
                    );
                  })}
                </div>
              </div>

              {hasPlayers ? (
                <button
                  type="button"
                  onClick={onOpenPlayers}
                  className="flex items-center gap-2 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-3 py-1.5 active:scale-95 transition cursor-pointer"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        (activePlayerForCard && isFlipped
                          ? players.state.players.find((p) => p.name === activePlayerForCard)
                              ?.accent
                          : upcomingPlayer?.accent) ?? '#059669',
                    }}
                  />
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {activePlayerForCard && isFlipped ? 'Sacó:' : 'Turno:'}
                  </span>
                  <span className="text-xs font-extrabold text-[var(--text-primary)]">
                    {activePlayerForCard && isFlipped ? activePlayerForCard : upcomingPlayer?.name}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPlayers}
                  className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  + Agregar jugadores
                </button>
              )}
            </div>

            {/* Active Table Effects Chips */}
            {(customRules.length > 0 || questionMasterName || kingsDrawn === 3) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {kingsDrawn === 3 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--danger-soft-bg)] border border-[var(--danger-soft-border)] px-2.5 py-1 text-[11px] font-bold text-[var(--danger-soft-text)]">
                    <Flame className="h-3 w-3" />
                    ¡Queda 1 solo Rey!
                  </span>
                )}

                {questionMasterName && (
                  <button
                    type="button"
                    onClick={() => openRulesTab('active')}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-bg)] border border-[var(--gold-border)] px-2.5 py-1 text-[11px] font-bold text-[var(--gold-text)] cursor-pointer"
                  >
                    <Crown className="h-3 w-3" />
                    Preguntas: {questionMasterName}
                  </button>
                )}

                {customRules.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openRulesTab('active')}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    <ScrollText className="h-3 w-3 text-[var(--accent)]" />
                    {customRules.length}{' '}
                    {customRules.length === 1 ? 'regla activa' : 'reglas activas'}
                  </button>
                )}
              </div>
            )}

            {/* Rule Card */}
            {currentCard && activeRule && isFlipped ? (
              <div
                key={currentCard.id}
                style={
                  isFourthKingCurrent
                    ? {
                        backgroundImage:
                          'linear-gradient(to bottom, var(--bg-fourth-king-from), var(--bg-surface))',
                      }
                    : undefined
                }
                className={`animate-fade-in-up rounded-3xl border p-4 md:p-5 shadow-[var(--surface-shadow)] transition-colors ${
                  isFourthKingCurrent
                    ? 'border-[var(--danger)]'
                    : currentCard.rank === 'K'
                      ? 'bg-[var(--bg-surface)] border-[var(--gold-border)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-black ${
                        isFourthKingCurrent
                          ? 'bg-[var(--danger)] text-white'
                          : currentCard.rank === 'K'
                            ? 'bg-[var(--gold-bg)] text-[var(--gold-text)]'
                            : 'bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                      }`}
                    >
                      {currentCard.rank}
                    </span>
                    <h2 className="truncate text-lg md:text-xl font-black tracking-tight text-[var(--text-primary)]">
                      {kingDetails ? kingDetails.headline : activeRule.title}
                    </h2>
                  </div>

                  <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    {activeRule.tag}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-body)]">
                  {kingDetails ? kingDetails.body : activeRule.description}
                </p>

                {activeRule.tip && !kingDetails && (
                  <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    {activeRule.tip}
                  </p>
                )}

                {currentCard.rank === 'J' && (
                  <button
                    type="button"
                    onClick={() => openRulesTab('active')}
                    className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-3 text-xs font-extrabold text-[var(--accent-soft-text)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Anotar esta regla en la mesa</span>
                  </button>
                )}

                {isDeckFinished && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                    <Sparkles className="h-4 w-4 shrink-0 text-[var(--gold-text)]" />
                    <span>
                      ¡Última carta de la baraja! ({drawnCount}/{DECK_SIZE} jugadas). Mezcla para
                      otra ronda.
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 md:p-5 text-center md:text-left shadow-[var(--surface-shadow)]">
                <p className="text-sm md:text-base font-extrabold text-[var(--text-primary)]">
                  {drawnCount === 0 ? 'Baraja mezclada y lista' : 'Volteando siguiente carta...'}
                </p>
                <p className="mt-1 text-xs md:text-sm leading-relaxed text-[var(--text-secondary)]">
                  {drawnCount === 0
                    ? 'Coloquen un vaso vacío en el centro de la mesa. Toca el mazo o el botón verde para sacar la primera carta.'
                    : 'Prepárate para la siguiente regla.'}
                </p>
              </div>
            )}

            {/* Primary & Secondary Ergonomic Controls */}
            <div className="flex flex-col gap-2.5 pt-1">
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={handleDrawNext}
                  disabled={isAnimating}
                  style={{ boxShadow: 'var(--accent-shadow)' }}
                  className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-6 text-base font-black tracking-tight text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-70 transition cursor-pointer"
                >
                  <span>
                    {drawnCount === 0
                      ? hasPlayers && upcomingPlayer
                        ? `Sacar carta · ${upcomingPlayer.name}`
                        : 'Sacar primera carta'
                      : hasPlayers && upcomingPlayer
                        ? `Siguiente carta · ${upcomingPlayer.name}`
                        : 'Sacar siguiente carta'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetGame}
                  style={{ boxShadow: 'var(--accent-shadow)' }}
                  className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-6 text-base font-black tracking-tight text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>Mezclar y jugar otra vez</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openRulesTab('rules')}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                >
                  <BookOpen className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>Reglas A–K</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (drawnCount === 0) {
                      handleResetGame();
                    } else {
                      setConfirmRestartOpen(true);
                    }
                  }}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
                >
                  <RotateCcw className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>{isFourthKingCurrent ? 'Nueva partida' : 'Reiniciar'}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <RulesSheet
        isOpen={rulesSheetOpen}
        initialTab={rulesSheetTab}
        onClose={() => setRulesSheetOpen(false)}
        activeRank={currentCard?.rank ?? null}
        customRules={customRules}
        onAddCustomRule={handleAddCustomRule}
        onRemoveCustomRule={handleRemoveCustomRule}
        questionMasterName={questionMasterName}
        drawnCards={deckState.drawn}
      />

      {confirmRestartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-confirm-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setConfirmRestartOpen(false)}
        >
          <div
            className="animate-sheet-up w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] px-5 pt-5 safe-bottom shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />
            <h2
              id="restart-confirm-title"
              className="text-lg font-extrabold text-[var(--text-primary)]"
            >
              ¿Reiniciar la partida?
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Se volverán a mezclar las 52 cartas y se limpiarán las reglas activas de esta ronda.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleResetGame}
                className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] text-sm font-black text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                Sí, mezclar nueva baraja
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestartOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                Seguir jugando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
