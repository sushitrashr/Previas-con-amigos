import { ChevronLeft, Clock, Crown, QrCode, Triangle } from 'lucide-react';
import { PlayingCard } from '../../components/PlayingCard';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import type { Card } from '../../engine/deck';
import type { GameDefinition, GameViewProps } from '../types';

const APEX_CARD: Card = {
  id: 'prev-a-diamonds',
  suit: 'diamonds',
  rank: 'A',
  value: 1,
  color: 'red',
};

export const PYRAMID_META: GameDefinition = {
  id: 'pyramid',
  name: 'Pyramid',
  subtitle: 'La Pirámide · Faroles y mentiras',
  description:
    'Voltea niveles crecientes de la pirámide, reparte tragos si coincide tu carta… ¡o miente con cara de póker y que no te descubran!',
  status: 'coming-soon',
  playersLabel: '3–10 jugadores',
  durationLabel: '15–25 min',
  accentTag: 'PRÓXIMAMENTE',
};

export function PyramidPlaceholder({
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
          <div className="flex flex-col items-center gap-2">
            <div className="scale-90">
              <PlayingCard card={APEX_CARD} isFlipped={true} size="sm" highlight="crimson" />
            </div>
            <div className="-mt-6 flex items-center gap-2 scale-75">
              <PlayingCard card={null} isFlipped={false} size="sm" />
              <PlayingCard card={null} isFlipped={false} size="sm" />
              <PlayingCard card={null} isFlipped={false} size="sm" />
            </div>
          </div>

          <div className="mt-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] text-[#E50914]">
            <Triangle className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-[var(--text-primary)]">
            Pyramid
          </h1>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
            Próximo módulo listo para conectarse al motor de baraja. Prepárate para niveles de
            tragos dobles, bluffs épicos y cartas ocultas.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {['Niveles x1 a x5', 'Modo mentiroso', 'Motor 52 cartas'].map((chip) => (
              <span
                key={chip}
                className="rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow-[var(--btn-shadow)]"
              >
                {chip}
              </span>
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
