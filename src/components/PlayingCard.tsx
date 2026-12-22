import type { Card, Suit } from '../engine/deck';
import { formatCardLabel } from '../engine/deck';

export interface PlayingCardProps {
  readonly card: Card | null;
  readonly isFlipped: boolean;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly onClick?: () => void;
  readonly disabled?: boolean;
  readonly highlight?: 'none' | 'crimson' | 'royal';
  readonly showDeckStack?: boolean;
  readonly remainingCount?: number;
  readonly className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-[96px] sm:w-[110px]',
  md: 'w-[148px] sm:w-[168px]',
  lg: 'w-[204px] sm:w-[232px]',
};

/**
 * Sharp vector suit icons so red/black playing cards never render as OS emoji.
 */
export function SuitIcon({
  suit,
  className = 'w-4 h-4',
}: {
  readonly suit: Suit;
  readonly className?: string;
}) {
  switch (suit) {
    case 'hearts':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'diamonds':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2L3.5 12 12 22l8.5-10L12 2z" />
        </svg>
      );
    case 'spades':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C9.5 6.2 3.5 9.9 3.5 14.3c0 2.6 2 4.5 4.4 4.5 1.5 0 2.7-.7 3.4-1.7-.2 1.8-.9 3.4-2.3 4.4h6c-1.4-1-2.1-2.6-2.3-4.4.7 1 1.9 1.7 3.4 1.7 2.4 0 4.4-1.9 4.4-4.5C20.5 9.9 14.5 6.2 12 2z" />
        </svg>
      );
    case 'clubs':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5a4.1 4.1 0 0 0-3.4 6.4 4.2 4.2 0 1 0 1.9 7.8c-.2 1.8-.9 3.3-2.2 4.3h7.4c-1.3-1-2-2.5-2.2-4.3a4.2 4.2 0 1 0 1.9-7.8A4.1 4.1 0 0 0 12 2.5z" />
        </svg>
      );
  }
}

function CrownGlyph({ className = 'w-8 h-8' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 18h18v2H3v-2zm0-2L1.5 7.5 7 11l5-6 5 6 5.5-3.5L21 16H3z" />
    </svg>
  );
}

function CardBackFace({ size }: { readonly size: 'sm' | 'md' | 'lg' }) {
  const isSmall = size === 'sm';

  return (
    <div className="card-face rounded-2xl overflow-hidden bg-[#16161A] border border-white/15 shadow-[var(--card-shadow)] flex items-center justify-center p-2.5">
      {/* Subtle geometric diamond pattern */}
      <div
        className="w-full h-full rounded-xl relative overflow-hidden border border-[#E50914]/60 flex items-center justify-center"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(229, 9, 20, 0.22), rgba(13, 13, 15, 0.96) 72%), repeating-linear-gradient(45deg, rgba(229, 9, 20, 0.08) 0px, rgba(229, 9, 20, 0.08) 2px, transparent 2px, transparent 10px), repeating-linear-gradient(-45deg, rgba(229, 9, 20, 0.08) 0px, rgba(229, 9, 20, 0.08) 2px, transparent 2px, transparent 10px)',
        }}
      >
        {/* Inner decorative border */}
        <div className="absolute inset-1.5 rounded-lg border border-[#E50914]/30 pointer-events-none" />

        {/* Corner mini-suits */}
        {!isSmall && (
          <>
            <SuitIcon
              suit="spades"
              className="w-3 h-3 text-[#E50914]/65 absolute top-2.5 left-2.5"
            />
            <SuitIcon
              suit="hearts"
              className="w-3 h-3 text-[#E50914]/65 absolute top-2.5 right-2.5"
            />
            <SuitIcon
              suit="diamonds"
              className="w-3 h-3 text-[#E50914]/65 absolute bottom-2.5 left-2.5"
            />
            <SuitIcon
              suit="clubs"
              className="w-3 h-3 text-[#E50914]/65 absolute bottom-2.5 right-2.5"
            />
          </>
        )}

        {/* Center medallion */}
        <div
          className={`flex flex-col items-center justify-center rounded-full border border-[#E50914]/55 bg-[#0D0D0F]/90 shadow-[0_0_24px_rgba(229,9,20,0.3)] ${
            isSmall ? 'w-11 h-11' : 'w-20 h-20'
          }`}
        >
          <CrownGlyph className={`${isSmall ? 'w-5 h-5' : 'w-8 h-8'} text-[#E50914]`} />
          {!isSmall && (
            <span className="mt-1 text-[9px] font-extrabold tracking-[0.22em] text-white/80 uppercase">
              PARTY
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CardFrontFace({
  card,
  size,
  highlight,
}: {
  readonly card: Card | null;
  readonly size: 'sm' | 'md' | 'lg';
  readonly highlight: 'none' | 'crimson' | 'royal';
}) {
  if (!card) {
    return (
      <div className="card-face card-face-front rounded-2xl bg-[#FAF9F6] border border-white/20" />
    );
  }

  const isRed = card.color === 'red';
  const colorClass = isRed ? 'text-[#E50914]' : 'text-[#121216]';
  const isSmall = size === 'sm';
  const isCourt = card.rank === 'J' || card.rank === 'Q' || card.rank === 'K';
  const isKing = card.rank === 'K';
  const isAce = card.rank === 'A';

  const courtSubtitle =
    card.rank === 'K' ? 'REY' : card.rank === 'Q' ? 'REINA' : card.rank === 'J' ? 'JOTA' : '';

  const ringClass =
    highlight === 'royal'
      ? 'ring-2 ring-[#F5B731] animate-king-glow'
      : highlight === 'crimson'
        ? 'ring-2 ring-[#E50914]/80 shadow-[0_0_32px_rgba(229,9,20,0.35)]'
        : 'shadow-[var(--card-shadow)]';

  return (
    <div
      className={`card-face card-face-front rounded-2xl overflow-hidden bg-[#FAF9F6] border border-black/15 ${colorClass} ${ringClass} select-none`}
    >
      {/* Subtle glossy top sheen */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/75 via-transparent to-black/[0.04] pointer-events-none" />

      {/* Inner frame */}
      <div
        className={`relative w-full h-full flex flex-col justify-between ${
          isSmall ? 'p-2' : 'p-3.5'
        }`}
      >
        {/* Top-left rank & suit */}
        <div className="flex flex-col items-center self-start leading-none">
          <span
            className={`font-black tracking-tighter ${
              isSmall ? 'text-base' : size === 'md' ? 'text-2xl' : 'text-[28px]'
            }`}
          >
            {card.rank}
          </span>
          <SuitIcon
            suit={card.suit}
            className={isSmall ? 'w-3 h-3 mt-0.5' : size === 'md' ? 'w-4 h-4 mt-0.5' : 'w-5 h-5 mt-0.5'}
          />
        </div>

        {/* Center centerpiece */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {isCourt ? (
            <div
              className={`flex flex-col items-center justify-center rounded-xl border ${
                isKing
                  ? 'border-[#F5B731]/70 bg-gradient-to-b from-[#F5B731]/15 to-transparent'
                  : isRed
                    ? 'border-[#E50914]/25 bg-[#E50914]/[0.04]'
                    : 'border-black/15 bg-black/[0.03]'
              } ${isSmall ? 'px-2.5 py-2' : size === 'md' ? 'px-4 py-3' : 'px-6 py-5'}`}
            >
              <CrownGlyph
                className={`${
                  isSmall ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'
                } ${isKing ? 'text-[#D99100]' : 'opacity-80'}`}
              />
              <SuitIcon
                suit={card.suit}
                className={
                  isSmall ? 'w-6 h-6 mt-0.5' : size === 'md' ? 'w-10 h-10 mt-1' : 'w-14 h-14 mt-1.5'
                }
              />
              {!isSmall && (
                <span className="mt-1.5 text-[10px] font-black tracking-[0.22em] opacity-75">
                  {courtSubtitle}
                </span>
              )}
            </div>
          ) : isAce ? (
            <div className="relative flex items-center justify-center">
              <div
                className={`absolute rounded-full border ${
                  isRed ? 'border-[#E50914]/20' : 'border-black/10'
                } ${isSmall ? 'w-12 h-12' : size === 'md' ? 'w-20 h-20' : 'w-28 h-28'}`}
              />
              <SuitIcon
                suit={card.suit}
                className={isSmall ? 'w-9 h-9' : size === 'md' ? 'w-14 h-14' : 'w-20 h-20'}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <SuitIcon
                suit={card.suit}
                className={isSmall ? 'w-8 h-8' : size === 'md' ? 'w-12 h-12' : 'w-16 h-16'}
              />
              {!isSmall && (
                <span className="mt-1 text-xs font-extrabold tracking-widest opacity-30">
                  {card.rank}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom-right mirrored rank & suit */}
        <div className="flex flex-col items-center self-end leading-none rotate-180">
          <span
            className={`font-black tracking-tighter ${
              isSmall ? 'text-base' : size === 'md' ? 'text-2xl' : 'text-[28px]'
            }`}
          >
            {card.rank}
          </span>
          <SuitIcon
            suit={card.suit}
            className={isSmall ? 'w-3 h-3 mt-0.5' : size === 'md' ? 'w-4 h-4 mt-0.5' : 'w-5 h-5 mt-0.5'}
          />
        </div>
      </div>
    </div>
  );
}

export function PlayingCard({
  card,
  isFlipped,
  size = 'lg',
  onClick,
  disabled = false,
  highlight = 'none',
  showDeckStack = false,
  remainingCount = 0,
  className = '',
}: PlayingCardProps) {
  const showStackLayers = showDeckStack && remainingCount > 1;
  const ariaLabel =
    isFlipped && card
      ? `${formatCardLabel(card)}. Toca para sacar la siguiente carta`
      : 'Carta boca abajo. Toca para voltear carta';

  const content = (
    <div className={`relative aspect-[2.5/3.5] ${SIZE_CLASSES[size]} ${className}`}>
      {/* Subtle physical deck stack cards underneath */}
      {showStackLayers && (
        <>
          {remainingCount > 10 && (
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl bg-[#121216] border border-white/10 translate-y-2.5 translate-x-1.5 scale-[0.96] opacity-60 pointer-events-none"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl bg-[#16161A] border border-white/15 translate-y-1.5 translate-x-0.5 scale-[0.98] opacity-85 pointer-events-none"
          />
        </>
      )}

      <div className="card-scene w-full h-full">
        <div className={`card-3d ${isFlipped ? 'is-flipped' : ''}`}>
          <CardBackFace size={size} />
          <CardFrontFace card={card} size={size} highlight={highlight} />
        </div>
      </div>
    </div>
  );

  if (!onClick) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="group relative inline-flex items-center justify-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg-main)] transition-transform duration-150 active:scale-[0.97] disabled:pointer-events-none cursor-pointer"
    >
      {content}
    </button>
  );
}
