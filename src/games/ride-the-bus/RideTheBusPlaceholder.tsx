import { Bus, ChevronLeft, Clock, Crown, QrCode } from 'lucide-react';
import { PlayingCard } from '../../components/PlayingCard';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import type { Card } from '../../engine/deck';
import type { GameDefinition, GameViewProps } from '../types';

const PREVIEW_CARDS: readonly Card[] = [
  { id: 'prev-7-hearts', suit: 'hearts', rank: '7', value: 7, color: 'red' },
  { id: 'prev-q-spades', suit: 'spades', rank: 'Q', value: 12, color: 'black' },
];

export const RIDE_THE_BUS_META: GameDefinition = {
  id: 'ride-the-bus',
  name: 'Ride the Bus',
  subtitle: 'Súbete al Bus · 4 rondas + final',
  description:
    'Adivina rojo o negro, mayor o menor, dentro o fuera y el palo exacto. Si pierdes al final, te toca subirte al bus.',
  status: 'coming-soon',
  playersLabel: '2–10 jugadores',
  durationLabel: '10–20 min',
  accentTag: 'PRÓXIMAMENTE',
};

export function RideTheBusPlaceholder({
  onBack,
  onOpenShare,
  onSwitchGame,
  theme,
  onToggleTheme,
}: GameViewProps) {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      <header className="safe-top mx-auto flex w-full max-w-md items-center justify-between px-4 pb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al Hub"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-strong)] px-3 py-1 text-[11px] font-bold tracking-wide text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[#E50914]" />
          PRÓXIMAMENTE
        </span>

        <div className="flex items-center gap-1.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onOpenShare}
            aria-label="Compartir por QR"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between px-4 pb-3">
        <section className="flex flex-1 flex-col items-center justify-center text-center py-6">
          <div className="relative flex items-center justify-center py-4">
            <div className="-rotate-12 -mr-5">
              <PlayingCard card={PREVIEW_CARDS[0] ?? null} isFlipped={true} size="sm" />
            </div>
            <div className="z-10 translate-y-1">
              <PlayingCard card={null} isFlipped={false} size="sm" />
            </div>
            <div className="rotate-12 -ml-5">
              <PlayingCard card={PREVIEW_CARDS[1] ?? null} isFlipped={true} size="sm" />
            </div>
          </div>

          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] text-[#E50914]">
            <Bus className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-[var(--text-primary)]">
            Ride the Bus
          </h1>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
            Estamos preparando este módulo sobre el mismo motor de 52 cartas. Muy pronto podrás
            jugar las 4 rondas clásicas y la temida vuelta final del bus.
          </p>

          <div className="mt-5 grid w-full grid-cols-2 gap-2 text-left">
            {[
              '1. Rojo o Negro',
              '2. Mayor o Menor',
              '3. Dentro o Fuera',
              '4. Adivina el Palo',
            ].map((step) => (
              <div
                key={step}
                className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] shadow-[var(--btn-shadow)]"
              >
                {step}
              </div>
            ))}
          </div>
        </section>

        <section className="safe-bottom flex flex-col gap-2.5 pt-2">
          {onSwitchGame && (
            <button
              type="button"
              onClick={() => onSwitchGame('kings-cup')}
              className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[#E50914] px-6 text-base font-black text-white shadow-[0_10px_28px_rgba(229,9,20,0.35)] hover:bg-[#FF1A25] active:scale-[0.98] transition cursor-pointer"
            >
              <Crown className="h-5 w-5" />
              <span>Jugar King&apos;s Cup mientras tanto</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            Volver al Hub
          </button>
        </section>
      </main>
    </div>
  );
}
