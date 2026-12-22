import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { BookOpen, Crown, History, Plus, ScrollText, Trash2, X } from 'lucide-react';
import type { Card, Rank } from '../../engine/deck';
import { formatCardLabel } from '../../engine/deck';
import { SuitIcon } from '../../components/PlayingCard';
import { KINGS_CUP_RULES, ORDERED_RANKS } from './rules';

export interface CustomRuleItem {
  readonly id: string;
  readonly text: string;
  readonly author?: string;
}

export interface RulesSheetProps {
  readonly isOpen: boolean;
  readonly initialTab?: 'rules' | 'active' | 'history';
  readonly onClose: () => void;
  readonly activeRank: Rank | null;
  readonly customRules: readonly CustomRuleItem[];
  readonly onAddCustomRule: (text: string) => void;
  readonly onRemoveCustomRule: (id: string) => void;
  readonly questionMasterName: string | null;
  readonly drawnCards: readonly Card[];
}

export function RulesSheet({
  isOpen,
  initialTab = 'rules',
  onClose,
  activeRank,
  customRules,
  onAddCustomRule,
  onRemoveCustomRule,
  questionMasterName,
  drawnCards,
}: RulesSheetProps) {
  const [tab, setTab] = useState<'rules' | 'active' | 'history'>(initialTab);
  const [ruleInput, setRuleInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddRule = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = ruleInput.trim();
    if (!trimmed) return;
    onAddCustomRule(trimmed);
    setRuleInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kings-rules-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[86dvh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] shadow-2xl px-5 pt-5 safe-bottom"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="kings-rules-sheet-title"
              className="text-lg font-extrabold text-[var(--text-primary)]"
            >
              Mesa de King&apos;s Cup
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Consulta reglas A–K, efectos activos e historial de cartas.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de reglas"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Secciones de King's Cup"
          className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--bg-inset)] p-1 border border-[var(--border-subtle)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rules'}
            onClick={() => setTab('rules')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'rules'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Reglas</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'active'}
            onClick={() => setTab('active')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'active'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span>Activas ({customRules.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => setTab('history')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'history'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Salieron ({drawnCards.length})</span>
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {tab === 'rules' && (
            <ul className="space-y-2 pb-2">
              {ORDERED_RANKS.map((rank) => {
                const rule = KINGS_CUP_RULES[rank];
                const isCurrent = activeRank === rank;
                return (
                  <li
                    key={rank}
                    className={`flex items-start gap-3 rounded-2xl border p-3 ${
                      isCurrent
                        ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                        : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                        rank === 'K'
                          ? 'bg-[var(--gold-bg)] text-[var(--gold-text)] border border-[var(--gold-border)]'
                          : isCurrent
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      {rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {rule.title}
                        </p>
                        <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                          {rule.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {rule.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {tab === 'active' && (
            <div className="space-y-4 pb-2">
              {questionMasterName && (
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--gold-border)] bg-[var(--gold-bg)] p-3.5">
                  <Crown className="h-5 w-5 shrink-0 text-[var(--gold-text)]" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
                      Maestro de Preguntas (Q)
                    </p>
                    <p className="text-sm font-extrabold text-[var(--text-primary)]">
                      {questionMasterName}
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleAddRule} className="flex gap-2">
                <input
                  type="text"
                  value={ruleInput}
                  onChange={(event) => setRuleInput(event.target.value)}
                  placeholder='Nueva regla de J (ej. "No decir sí")'
                  maxLength={90}
                  className="min-h-[48px] flex-1 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-strong)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Agregar regla personalizada"
                  className="flex min-h-[48px] min-w-[50px] items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-95 transition cursor-pointer"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </form>

              {customRules.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-inset-soft)] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Sin reglas extra todavía
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Cuando salga una J (o cuando quieran), anota aquí las reglas vigentes de la
                    mesa.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {customRules.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--accent)]">
                          Regla #{idx + 1}
                          {item.author ? ` · por ${item.author}` : ''}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                          {item.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomRule(item.id)}
                        aria-label="Eliminar regla"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--danger-soft-bg)] hover:text-[var(--danger)] transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="pb-2">
              {drawnCards.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-inset-soft)] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Aún no salió ninguna carta
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Aquí verás el orden exacto de las cartas jugadas en esta baraja.
                  </p>
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-2">
                  {drawnCards.map((card, index) => {
                    const rule = KINGS_CUP_RULES[card.rank];
                    const turnNumber = drawnCards.length - index;
                    const isRed = card.color === 'red';
                    return (
                      <li
                        key={card.id}
                        className="flex items-center gap-2.5 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-3 py-2.5"
                        aria-label={`Turno ${turnNumber}: ${formatCardLabel(card)}`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center gap-0.5 rounded-xl bg-[#FAF9F6] border border-black/10 text-xs font-black ${
                            isRed ? 'text-[#DC2626]' : 'text-[#121216]'
                          }`}
                        >
                          <span>{card.rank}</span>
                          <SuitIcon suit={card.suit} className="h-3 w-3" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                            {rule.title}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">
                            Carta #{turnNumber}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] active:scale-[0.98] transition cursor-pointer"
          >
            Volver a la partida
          </button>
        </div>
      </div>
    </div>
  );
}
