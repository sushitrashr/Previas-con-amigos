import type { ReactNode } from 'react';
import { ChevronLeft, Play, QrCode, Users } from 'lucide-react';
import type { Theme } from '../engine/theme';
import { ThemeToggleButton } from './ThemeToggleButton';

export interface IntroRuleStep {
  readonly badge: string;
  readonly title: string;
  readonly description: string;
}

export interface GameIntroRulesProps {
  readonly title: string;
  readonly subtitle: string;
  readonly icon: ReactNode;
  readonly playersLabel: string;
  readonly durationLabel: string;
  readonly equipmentLabel?: string;
  readonly steps: readonly IntroRuleStep[];
  readonly extraContent?: ReactNode;
  readonly startLabel?: string;
  readonly playerCount: number;
  readonly theme: Theme;
  readonly onToggleTheme: () => void;
  readonly onBack: () => void;
  readonly onOpenPlayers: () => void;
  readonly onOpenShare: () => void;
  readonly onStart: () => void;
}

export function GameIntroRules({
  title,
  subtitle,
  icon,
  playersLabel,
  durationLabel,
  equipmentLabel = 'Baraja de 52 cartas',
  steps,
  extraContent,
  startLabel = '¡Empezar a jugar!',
  playerCount,
  theme,
  onToggleTheme,
  onBack,
  onOpenPlayers,
  onOpenShare,
  onStart,
}: GameIntroRulesProps) {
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
              {title}
            </h1>
            <p className="truncate text-[11px] font-semibold text-[var(--text-secondary)]">
              Reglas antes de empezar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenPlayers}
            aria-label="Configurar jugadores"
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <span>{playerCount}</span>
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

      {/* Scrollable Rules Content */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 md:px-6 pt-2 pb-6">
        {/* Game Banner */}
        <section
          style={{
            backgroundImage:
              'linear-gradient(to bottom right, var(--bg-hero-from), var(--bg-hero-via), var(--bg-hero-to))',
          }}
          className="rounded-3xl border border-[var(--border-subtle)] p-4 md:p-6 shadow-[var(--surface-shadow)]"
        >
          <div className="flex items-start gap-3.5">
            <div
              style={{ boxShadow: 'var(--accent-shadow)' }}
              className="flex h-12 w-12 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)]"
            >
              {icon}
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-flex rounded-full bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent-soft-text)]">
                Cómo se juega
              </span>
              <h2 className="mt-1 text-xl md:text-2xl font-black tracking-tight text-[var(--text-primary)]">
                {title}
              </h2>
              <p className="mt-0.5 text-xs md:text-sm text-[var(--text-secondary)]">{subtitle}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--text-muted)]">
                <span className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5">
                  {playersLabel}
                </span>
                <span className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5">
                  {durationLabel}
                </span>
                <span className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5">
                  {equipmentLabel}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Core Steps */}
        <section aria-label="Pasos del juego" className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {steps.map((step) => (
            <div
              key={step.badge}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 md:p-4 shadow-[var(--surface-shadow)]"
            >
              <span className="inline-flex rounded-lg bg-[var(--accent-soft-bg)] px-2 py-0.5 text-[11px] font-black text-[var(--accent-soft-text)]">
                {step.badge}
              </span>
              <h3 className="mt-2 text-sm font-black text-[var(--text-primary)]">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          ))}
        </section>

        {/* Optional game-specific reference table */}
        {extraContent}
      </main>

      {/* Sticky Bottom Action Bar (always reachable without scrolling) */}
      <footer className="sticky bottom-0 z-20 border-t border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
        <div className="safe-bottom mx-auto flex w-full max-w-3xl flex-col sm:flex-row items-stretch sm:items-center gap-2 px-4 md:px-6 pt-3">
          <button
            type="button"
            onClick={onStart}
            style={{ boxShadow: 'var(--accent-shadow)' }}
            className="flex min-h-[56px] flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-6 text-base font-black tracking-tight text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{startLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlayers}
            className="flex min-h-[48px] sm:min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition cursor-pointer shadow-[var(--btn-shadow)]"
          >
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <span>
              {playerCount > 0 ? `Jugadores (${playerCount})` : '+ Agregar jugadores'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
