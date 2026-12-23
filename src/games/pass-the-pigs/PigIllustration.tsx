import type { PigPose } from './logic';

export interface PigIllustrationProps {
  readonly pose: PigPose;
  readonly variant?: 'normal' | 'oinker' | 'gold';
  readonly size?: 'sm' | 'md' | 'lg';
  readonly mirrored?: boolean;
  readonly className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11',
  md: 'w-16 h-16 sm:w-20 sm:h-20',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
} as const;

const POSE_TRANSFORM: Record<PigPose, string> = {
  dot: 'rotate(0deg)',
  nodot: 'scaleX(-1)',
  razorback: 'rotate(180deg)',
  trotter: 'rotate(0deg)',
  snouter: 'rotate(58deg)',
  jowler: 'rotate(118deg) skewX(-6deg)',
};

export function PigIllustration({
  pose,
  variant = 'normal',
  size = 'md',
  mirrored = false,
  className = '',
}: PigIllustrationProps) {
  const isLying = pose === 'dot' || pose === 'nodot';
  const hasDot = pose !== 'nodot';

  const tint =
    variant === 'oinker' ? '#FCA5A5' : variant === 'gold' ? '#FDE68A' : '#F9A8D4';
  const stroke =
    variant === 'oinker' ? '#DC2626' : variant === 'gold' ? '#D97706' : '#DB2777';
  const snoutFill =
    variant === 'oinker' ? '#F87171' : variant === 'gold' ? '#FBBF24' : '#F472B6';

  const baseTransform = POSE_TRANSFORM[pose];
  const combinedTransform = mirrored ? `scaleX(-1) ${baseTransform}` : baseTransform;

  if (isLying) {
    return (
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className={`${SIZE_MAP[size]} overflow-visible shrink-0 ${className}`}
        style={{
          transform: combinedTransform,
          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <ellipse cx="32" cy="41" rx="22" ry="6.5" fill="#000000" opacity="0.22" />
        {/* Sideways tucked legs */}
        <rect
          x="20"
          y="38"
          width="9"
          height="4.5"
          rx="2.2"
          fill={tint}
          stroke={stroke}
          strokeWidth="1.6"
        />
        <rect
          x="35"
          y="38"
          width="9"
          height="4.5"
          rx="2.2"
          fill={tint}
          stroke={stroke}
          strokeWidth="1.6"
        />
        {/* Curly tail */}
        <path
          d="M12 31 C7 29, 7 24, 12 25"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Flat body lying sideways */}
        <ellipse cx="32" cy="31" rx="20" ry="11" fill={tint} stroke={stroke} strokeWidth="1.8" />
        {/* Folded flat ear */}
        <path
          d="M40 22 L46 18 L47 25 Z"
          fill={tint}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Snout */}
        <ellipse cx="52" cy="31" rx="4.5" ry="5.5" fill={snoutFill} stroke={stroke} strokeWidth="1.5" />
        <circle cx="51.5" cy="29.5" r="1.1" fill="#831843" />
        <circle cx="53.5" cy="32" r="1.1" fill="#831843" />
        {/* Sleepy closed eye when lying sideways */}
        <path
          d="M43 27 Q45 29 47 27"
          fill="none"
          stroke="#18181B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {hasDot && <circle cx="32" cy="30" r="3" fill="#7F1D1D" opacity="0.9" />}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`${SIZE_MAP[size]} overflow-visible shrink-0 ${className}`}
      style={{
        transform: combinedTransform,
        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <ellipse cx="32" cy="52" rx="17" ry="4" fill="#000000" opacity="0.24" />
      {/* Back legs */}
      <rect
        x="20"
        y="37"
        width="5"
        height="11"
        rx="2.5"
        fill={tint}
        stroke={stroke}
        strokeWidth="1.7"
      />
      <rect
        x="39"
        y="37"
        width="5"
        height="11"
        rx="2.5"
        fill={tint}
        stroke={stroke}
        strokeWidth="1.7"
      />
      {/* Curly tail */}
      <path
        d="M13 27 C8 25, 8 19, 13 20 C16 21, 14 25, 11 24"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Body */}
      <ellipse cx="32" cy="30" rx="18.5" ry="12.5" fill={tint} stroke={stroke} strokeWidth="1.8" />
      {/* Perky ear */}
      <path
        d="M41 19 L46 11 L49 20 Z"
        fill={tint}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Snout */}
      <ellipse cx="52" cy="30" rx="5.2" ry="6.2" fill={snoutFill} stroke={stroke} strokeWidth="1.6" />
      <circle cx="51" cy="28.5" r="1.2" fill="#831843" />
      <circle cx="54" cy="28.5" r="1.2" fill="#831843" />
      {/* Eye */}
      <circle cx="44" cy="25.5" r="1.8" fill="#18181B" />
      {/* Side dot */}
      {hasDot && <circle cx="34" cy="28" r="2.6" fill="#7F1D1D" opacity="0.85" />}
      {/* Front legs */}
      <rect
        x="24"
        y="38"
        width="5"
        height="11"
        rx="2.5"
        fill={tint}
        stroke={stroke}
        strokeWidth="1.7"
      />
      <rect
        x="42"
        y="38"
        width="5"
        height="11"
        rx="2.5"
        fill={tint}
        stroke={stroke}
        strokeWidth="1.7"
      />
    </svg>
  );
}

/**
 * Illustrated pose & drinking penalty guide reused in BOTH the pre-game intro
 * screen and the mid-game Rules sheet.
 */
export function PigRulesShowcase() {
  const individualCards: readonly {
    readonly id: string;
    readonly name: string;
    readonly pts: string;
    readonly sub: string;
    readonly drink: string;
    readonly tone: 'neutral' | 'win' | 'gold';
    readonly pose: PigPose;
    readonly doubleIcon?: boolean;
  }[] = [
    {
      id: 'sider',
      name: 'Costado (Sider)',
      pts: '+1 pt',
      sub: 'Ambos iguales',
      drink: 'Seguro',
      tone: 'neutral',
      pose: 'dot',
    },
    {
      id: 'razorback',
      name: 'Patas arriba',
      pts: '+5 pts',
      sub: 'Doble: +20 pts',
      drink: 'Repartes 1',
      tone: 'win',
      pose: 'razorback',
    },
    {
      id: 'trotter',
      name: 'Parado (Trotter)',
      pts: '+5 pts',
      sub: 'Doble: +20 pts',
      drink: 'Repartes 1',
      tone: 'win',
      pose: 'trotter',
    },
    {
      id: 'snouter',
      name: 'De hocico',
      pts: '+10 pts',
      sub: 'Doble: +40 pts',
      drink: 'Repartes 1',
      tone: 'win',
      pose: 'snouter',
    },
    {
      id: 'jowler',
      name: 'De oreja',
      pts: '+15 pts',
      sub: 'Doble: +60 pts',
      drink: 'Repartes 3',
      tone: 'gold',
      pose: 'jowler',
    },
    {
      id: 'double',
      name: 'Cualquier Doble',
      pts: 'x4 pts',
      sub: '2 iguales raras',
      drink: 'Repartes 3',
      tone: 'gold',
      pose: 'trotter',
      doubleIcon: true,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Individual Poses Grid */}
      <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
          Poses, puntos y tragos
        </h3>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {individualCards.map((item) => {
            const badgeClass =
              item.tone === 'gold'
                ? 'bg-[var(--gold-bg)] text-[var(--gold-text)] border border-[var(--gold-border)]'
                : item.tone === 'win'
                  ? 'bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)] border border-[var(--accent-soft-border)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]';

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] p-2.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex h-12 min-w-[52px] items-center justify-center rounded-xl bg-[#0E2920] px-1.5 border border-[#34D399]/25">
                    {item.doubleIcon ? (
                      <div className="flex items-center -space-x-4">
                        <PigIllustration pose="trotter" size="sm" className="scale-75" />
                        <PigIllustration pose="trotter" size="sm" className="scale-75" />
                      </div>
                    ) : (
                      <PigIllustration pose={item.pose} size="sm" />
                    )}
                  </div>

                  <div className="text-right min-w-0 shrink-0">
                    <p className="text-xs font-black text-[var(--accent)]">{item.pts}</p>
                    <span
                      className={`mt-0.5 inline-block whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${badgeClass}`}
                    >
                      {item.drink}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="truncate text-xs font-black text-[var(--text-primary)]">
                    {item.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Special 2-Pig Events */}
      <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--surface-shadow)]">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
          Castigos y jugadas especiales
        </h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Pig Out */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl bg-[var(--danger-soft-bg)] border border-[var(--danger-soft-border)] p-3">
            <div className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#0E2920] border border-[#34D399]/20">
              <PigIllustration pose="dot" size="sm" />
              <PigIllustration pose="nodot" size="sm" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-[var(--danger)] px-2 py-0.5 text-[10px] font-black text-white">
                Tomas 1–2 tragos
              </span>
              <p className="mt-1.5 text-xs font-black text-[var(--text-primary)]">
                ¡PIG OUT! (Lados opuestos)
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-body)]">
                Uno con punto y otro liso. Pierdes el turno (2 tragos si arriesgaste una 2ª tirada).
              </p>
            </div>
          </div>

          {/* Oinker */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl bg-[var(--danger-soft-bg)] border border-[var(--danger-soft-border)] p-3">
            <div className="flex h-14 items-center justify-center -space-x-2 rounded-xl bg-[#0E2920] border border-[#34D399]/20">
              <PigIllustration pose="trotter" variant="oinker" size="sm" className="rotate-12" />
              <PigIllustration
                pose="trotter"
                variant="oinker"
                size="sm"
                mirrored={true}
                className="-rotate-12"
              />
            </div>
            <div>
              <span className="inline-block rounded-full bg-[var(--danger)] px-2 py-0.5 text-[10px] font-black text-white">
                A 0 pts · 3 tragos
              </span>
              <p className="mt-1.5 text-xs font-black text-[var(--text-primary)]">
                ¡OINKER! (Se tocan)
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-body)]">
                Evento raro (~1.5%): los chanchitos chocan. ¡Tu puntaje total vuelve a 0 y tomas 3!
              </p>
            </div>
          </div>

          {/* Making Bacon */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl bg-[var(--gold-bg)] border border-[var(--gold-border)] p-3">
            <div className="flex h-14 flex-col items-center justify-center -space-y-6 rounded-xl bg-[#0E2920] border border-[#F5B731]/35">
              <PigIllustration pose="trotter" variant="gold" size="sm" className="scale-75" />
              <PigIllustration pose="trotter" size="sm" className="scale-75" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#D97706] px-2 py-0.5 text-[10px] font-black text-white">
                Mesa toma 4
              </span>
              <p className="mt-1.5 text-xs font-black text-[var(--text-primary)]">
                ¡MONTADITOS! (Bacon)
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-body)]">
                Legendario (~0.5%): uno cae sobre el otro. +25 pts y todos los demás toman 4 tragos.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
