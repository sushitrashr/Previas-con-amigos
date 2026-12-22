import { Moon, Sun } from 'lucide-react';
import type { Theme } from '../engine/theme';

export interface ThemeToggleButtonProps {
  readonly theme: Theme;
  readonly onToggle: () => void;
}

export function ThemeToggleButton({ theme, onToggle }: ThemeToggleButtonProps) {
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      title={isLight ? 'Modo oscuro' : 'Modo claro'}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] active:scale-95 transition cursor-pointer shadow-[var(--btn-shadow)]"
    >
      {isLight ? (
        <Moon className="h-4 w-4 text-[var(--text-primary)]" />
      ) : (
        <Sun className="h-4 w-4 text-[#F5B731]" />
      )}
    </button>
  );
}
