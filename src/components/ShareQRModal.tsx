import { useEffect, useState } from 'react';
import { Check, Copy, QrCode, Share2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export interface ShareQRModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function ShareQRModal({ isOpen, onClose }: ShareQRModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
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

  const handleCopy = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!canNativeShare || !shareUrl) return;
    try {
      await navigator.share({
        title: 'Card Party Hub',
        text: '¡Súmate a jugar King’s Cup directo desde el navegador!',
        url: shareUrl,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-qr-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--bg-backdrop)] backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-strong)] shadow-2xl px-5 pt-5 safe-bottom"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--handle-color)] sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft-bg)] border border-[var(--accent-soft-border)] text-[#E50914]">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="share-qr-title"
                className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]"
              >
                Invitar a la previa
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Que tus amigos escaneen este QR para abrir la app al instante.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de compartir"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)] active:scale-95 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* High-contrast QR container */}
        <div className="mt-6 flex flex-col items-center">
          <div className="rounded-3xl bg-white p-4 shadow-[0_0_36px_rgba(229,9,20,0.16)] border border-black/10 ring-4 ring-[#E50914]/20">
            <QRCodeSVG
              value={shareUrl || 'https://card-party-hub.app'}
              size={208}
              bgColor="#FFFFFF"
              fgColor="#0D0D0F"
              level="M"
              includeMargin={false}
            />
          </div>

          <div className="mt-4 w-full rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] px-3.5 py-2.5 text-center">
            <p className="truncate text-xs font-mono text-[var(--text-secondary)]">{shareUrl}</p>
          </div>
        </div>

        {/* Bottom thumb-friendly actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-base font-bold transition active:scale-[0.98] cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white shadow-[0_8px_24px_rgba(16,185,129,0.35)]'
                : 'bg-[#E50914] text-white hover:bg-[#FF1A25] shadow-[0_8px_24px_rgba(229,9,20,0.35)]'
            }`}
          >
            {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            <span>{copied ? '¡Enlace copiado!' : 'Copiar enlace'}</span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] active:scale-[0.98] transition cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Compartir por WhatsApp / Apps</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
