import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import {
  Check,
  Download,
  Loader2,
  RotateCcw,
  Share2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { type WrappedStats, encodeStatsToUrlParam } from '../lib/aiParser';
import { BENTO_THEMES, type BentoThemeId } from '../lib/wrappedHelpers';
import { BentoCard } from './BentoCard';

interface BentoStudioProps {
  stats: WrappedStats;
  avatarUrl: string | null;
  isSharedView: boolean;
  onReplay: () => void;
  onSwitchMultiDemo: () => void;
  onSwitchSoloDemo: () => void;
  onUploadNew: () => void;
}

export function BentoStudio({
  stats,
  avatarUrl,
  isSharedView,
  onReplay,
  onSwitchMultiDemo,
  onSwitchSoloDemo,
  onUploadNew,
}: BentoStudioProps) {
  const [theme, setTheme] = useState<BentoThemeId>('neon');
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const firedConfettiRef = useRef(false);

  useEffect(() => {
    if (firedConfettiRef.current) return;
    firedConfettiRef.current = true;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 55,
        spread: 68,
        origin: { y: 0.65 },
        colors: ['#C4F82A', '#FF4D94', '#2E4CFF', '#FF5C1A', '#C7B8EA'],
        disableForReducedMotion: true,
      });
    }, 220);

    return () => window.clearTimeout(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const captureCardDataUrl = async (): Promise<string | null> => {
    const node = document.getElementById('wrapped-bento-card');
    if (!node) return null;
    return toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: theme === 'paper' ? '#F4F3EE' : '#09090B',
    });
  };

  const handleSaveImage = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await captureCardDataUrl();
      if (!dataUrl) {
        showToast('Unable to render card image.');
        return;
      }
      const safeHandle = stats.handle.replace(/[^a-zA-Z0-9_-]/g, '') || 'ai-builder';
      const link = document.createElement('a');
      link.download = `ai-wrapped-${stats.periodLabel.toLowerCase()}-${safeHandle}.png`;
      link.href = dataUrl;
      link.click();
      showToast('2x PNG saved!');
    } catch {
      showToast('Export failed — try taking a screenshot.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const encoded = encodeStatsToUrlParam(stats);
      const shareUrl = `${window.location.origin}${window.location.pathname}?d=${encoded}`;
      const shareText = `My ${stats.periodLabel} AI Wrapped: ${stats.totalPrompts.toLocaleString('en-US')} prompts, ${stats.longestStreak}-day streak, archetype "${stats.archetype}".`;

      // Attempt native mobile Web Share API with PNG image first
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          const dataUrl = await captureCardDataUrl();
          if (dataUrl) {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], 'ai-wrapped-2026.png', { type: 'image/png' });
            if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: 'AI Wrapped 2026',
                text: shareText,
                url: shareUrl,
                files: [file],
              });
              showToast('Shared!');
              return;
            }
          }
        } catch {
          // Fall through cleanly to clipboard URL copy
        }
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link Copied!');
      } else {
        // Fallback clipboard copy for restricted contexts
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Link Copied!');
      }
    } catch {
      showToast('Could not copy share link.');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#09090B] text-white flex flex-col items-center justify-center px-4 py-5 sm:py-6 overflow-hidden">
      {/* Subtle Oversized Background 2026 Outline Numerals (Blueprint Spec) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 flex items-center justify-center overflow-hidden z-0"
      >
        <span className="font-display font-extrabold text-[clamp(14rem,34vw,30rem)] leading-none tracking-tighter outline-numeral">
          2026
        </span>
      </div>

      {/* Shared Link Top Notice */}
      {isSharedView && (
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono text-zinc-200">
          <span>
            Viewing <strong className="text-[#C4F82A]">{stats.handle}</strong>&apos;s{' '}
            {stats.periodLabel} AI Wrapped
          </span>
        </div>
      )}

      {/* Main 9:16 Bento Card */}
      <div className="relative z-10 w-full max-w-[354px]">
        <BentoCard
          stats={stats}
          theme={theme}
          avatarUrl={avatarUrl}
          cardId="wrapped-bento-card"
        />
      </div>

      {/* Interactive Controls Below the Card */}
      <div className="relative z-10 w-full max-w-[354px] mt-4 flex flex-col items-center gap-3.5">
        {/* 4 Theme Switcher Circles */}
        <div className="flex items-center gap-3.5" role="radiogroup" aria-label="Bento card theme">
          {BENTO_THEMES.map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`Theme: ${opt.label}`}
                title={opt.label}
                onClick={() => setTheme(opt.id)}
                className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A] ${
                  active ? 'scale-110 ring-2 ring-[#C4F82A] ring-offset-2 ring-offset-[#09090B]' : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
                style={{
                  backgroundColor: opt.swatchBg,
                  border: '1.5px solid rgba(255,255,255,0.22)',
                }}
              >
                <span
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: opt.swatchAccent }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Active theme caption */}
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 -mt-2">
          {BENTO_THEMES.find((t) => t.id === theme)?.label}
        </div>

        {/* Primary Action Buttons: Share & Save Image */}
        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleShare}
            disabled={isSharing}
            className="h-12 px-5 rounded-full bg-[#C4F82A] hover:bg-[#d2ff4d] active:scale-[0.98] text-[#09090B] font-display font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isSharing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Share2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={handleSaveImage}
            disabled={isExporting}
            className="h-12 px-5 rounded-full bg-[#121216] hover:bg-white/10 active:scale-[0.98] border border-white/20 text-white font-display font-bold text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A]"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Save image</span>
          </button>
        </div>

        {/* Shared-Link Viral CTA */}
        {isSharedView && (
          <button
            type="button"
            onClick={onUploadNew}
            className="w-full h-12 px-5 rounded-full bg-[#2E4CFF] hover:bg-[#3f5bff] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Make Your Own 2026 AI Wrapped</span>
          </button>
        )}

        {/* Toast confirmation */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#15151A] border border-[#C4F82A]/60 text-xs font-mono font-bold text-[#C4F82A] shadow-lg"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Footer Utility Links */}
        <nav
          aria-label="Wrapped actions"
          className="w-full pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-400"
        >
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1 hover:text-[#C4F82A] transition-colors py-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Replay</span>
          </button>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <button
            type="button"
            onClick={onSwitchMultiDemo}
            className="hover:text-white transition-colors py-1.5 cursor-pointer whitespace-nowrap"
          >
            Multi-AI Demo
          </button>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <button
            type="button"
            onClick={onSwitchSoloDemo}
            className="hover:text-white transition-colors py-1.5 cursor-pointer whitespace-nowrap"
          >
            Solo Demo
          </button>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <button
            type="button"
            onClick={onUploadNew}
            className="inline-flex items-center gap-1 hover:text-[#C4F82A] transition-colors py-1.5 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3 h-3" aria-hidden="true" />
            <span>Upload New</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
