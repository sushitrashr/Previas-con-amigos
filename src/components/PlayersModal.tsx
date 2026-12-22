import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Shuffle, Trash2, Users, X } from 'lucide-react';
import { MAX_PLAYERS } from '../engine/players';
import type { PlayersController } from '../engine/players';

export interface PlayersModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly players: PlayersController;
  readonly ctaLabel?: string;
}

export function PlayersModal({
  isOpen,
  onClose,
  players,
  ctaLabel = 'Listo',
}: PlayersModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const list = players.state.players;
  const isFull = list.length >= MAX_PLAYERS;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setError('Escribe un nombre para sumar al grupo.');
      return;
    }
    if (isFull) {
      setError(`Máximo ${MAX_PLAYERS} jugadores por partida.`);
      return;
    }

    const duplicate = list.some((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (duplicate) {
      setError('Ese jugador ya está en la mesa.');
      return;
    }

    players.add(trimmed);
    setNameInput('');
    setError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="players-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[86dvh] w-full sm:max-w-md flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] shadow-2xl px-5 pt-5 safe-bottom"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] text-[var(--accent)]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="players-modal-title"
                className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]"
              >
                Jugadores ({list.length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Opcional: agrégalos para llevar turnos automáticos y manos en los 3 juegos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar gestión de jugadores"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(event) => {
              setNameInput(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Nombre (ej. Vale, Mateo...)"
            maxLength={24}
            disabled={isFull}
            className="min-h-[50px] flex-1 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-strong)] px-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isFull}
            aria-label="Agregar jugador"
            className="flex min-h-[50px] min-w-[54px] items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] font-bold hover:bg-[var(--accent-hover)] active:scale-95 disabled:opacity-40 transition cursor-pointer"
          >
            <Plus className="h-6 w-6" />
          </button>
        </form>

        {error && <p className="mt-2 text-xs font-medium text-[var(--danger)]">{error}</p>}

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-inset-soft)] px-4 py-7 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Modo mesa libre</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Puedes jugar sin nombres pasándose el celular, o sumar a tus amigos arriba.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {list.map((player, index) => {
                const isCurrent = players.currentPlayer?.id === player.id;
                return (
                  <li
                    key={player.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
                      isCurrent
                        ? 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)]'
                        : 'bg-[var(--bg-inset)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                        style={{ backgroundColor: player.accent }}
                      >
                        {player.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {player.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {isCurrent ? 'Turno actual' : `Turno #${index + 1}`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => players.remove(player.id)}
                      aria-label={`Quitar a ${player.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--danger-soft-bg)] hover:text-[var(--danger)] active:scale-95 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
          {list.length >= 2 && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={players.shuffle}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Mezclar orden</span>
              </button>
              <button
                type="button"
                onClick={players.clear}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] active:scale-[0.98] transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpiar todo</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{ boxShadow: 'var(--accent-shadow)' }}
            className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-5 text-base font-extrabold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] active:scale-[0.98] transition cursor-pointer"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
