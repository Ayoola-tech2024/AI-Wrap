import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  Monitor,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Swords,
  Upload,
} from 'lucide-react';
import {
  type WrappedStats,
  encodeBattleToUrlParam,
  encodeStatsToUrlParam,
} from '../lib/aiParser';
import {
  buildDemoRivalStats,
  computeBattleReport,
  parseFriendShareInput,
} from '../lib/battleEngine';
import { captureElementToPng } from '../lib/exportImage';
import { BENTO_THEMES, type BentoThemeId } from '../lib/wrappedHelpers';
import { BattleCard } from './BattleCard';
import { BentoCard, type CardExportFormat } from './BentoCard';

interface BentoStudioProps {
  stats: WrappedStats;
  avatarUrl: string | null;
  isSharedView: boolean;
  initialRivalStats?: WrappedStats | null;
  onReplay: () => void;
  onSwitchMultiDemo: () => void;
  onSwitchSoloDemo: () => void;
  onUploadNew: () => void;
}

export function BentoStudio({
  stats,
  avatarUrl,
  isSharedView,
  initialRivalStats = null,
  onReplay,
  onSwitchMultiDemo,
  onSwitchSoloDemo,
  onUploadNew,
}: BentoStudioProps) {
  const [theme, setTheme] = useState<BentoThemeId>('solar');
  const [exportFormat, setExportFormat] = useState<CardExportFormat>('story');
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const firedConfettiRef = useRef(false);

  // VS a Friend Battle Mode state
  const [battleOpen, setBattleOpen] = useState(Boolean(initialRivalStats));
  const [friendInput, setFriendInput] = useState('');
  const [friendError, setFriendError] = useState<string | null>(null);
  const [rivalStats, setRivalStats] = useState<WrappedStats | null>(initialRivalStats);

  useEffect(() => {
    setRivalStats(initialRivalStats);
    setBattleOpen(Boolean(initialRivalStats));
    setFriendInput('');
    setFriendError(null);
  }, [stats, initialRivalStats]);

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
        colors: ['#FFB800', '#FF6B4A', '#38E4FF', '#3D45FF', '#EAE3D2'],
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

  const battleReport = useMemo(
    () => (rivalStats ? computeBattleReport(stats, rivalStats) : null),
    [stats, rivalStats]
  );

  const personalShareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const encoded = encodeStatsToUrlParam(stats);
    return `${window.location.origin}${window.location.pathname}?d=${encoded}`;
  }, [stats]);

  const battleShareUrl = useMemo(() => {
    if (typeof window === 'undefined' || !rivalStats) return '';
    const encoded = encodeBattleToUrlParam(stats, rivalStats);
    return `${window.location.origin}${window.location.pathname}?b=${encoded}`;
  }, [stats, rivalStats]);

  const activeShareUrl = battleOpen && battleShareUrl ? battleShareUrl : personalShareUrl;

  const activeShareCaption = useMemo(() => {
    if (battleOpen && battleReport) {
      return `2026 AI Showdown: ${stats.handle} vs ${battleReport.right.handle} — ${battleReport.compatibilityScore}% Vibe Match (${battleReport.compatibilityTitle}). Verdict: ${battleReport.verdictHeadline}. Compare your AI stats:`;
    }
    const topAi = stats.providerBreakdown[0]?.label || 'AI';
    return `My ${stats.periodLabel} AI Wrapped: ${stats.totalPrompts.toLocaleString('en-US')} prompts · ${stats.longestStreak}-day streak · ${stats.percentileBadge} · ${stats.archetype} (Top AI: ${topAi}). Think you prompted harder? Compare VS me:`;
  }, [battleOpen, battleReport, stats]);

  const xIntentHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${activeShareCaption} ${activeShareUrl}`
  )}`;
  const whatsappIntentHref = `https://wa.me/?text=${encodeURIComponent(
    `${activeShareCaption}\n${activeShareUrl}`
  )}`;

  const captureCurrentCard = async (): Promise<string | null> => {
    if (battleOpen && rivalStats) {
      return captureElementToPng('wrapped-battle-card', '#0B0D12');
    }
    return captureElementToPng(
      'wrapped-bento-card',
      theme === 'editorial' ? '#F6F2E9' : '#0B0D12'
    );
  };

  const handleSaveImage = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await captureCurrentCard();
      if (!dataUrl) {
        showToast('Unable to render card image.');
        return;
      }
      const safeHandle = stats.handle.replace(/[^a-zA-Z0-9_-]/g, '') || 'ai-builder';
      const isBattle = battleOpen && rivalStats;
      const safeRival = rivalStats?.handle.replace(/[^a-zA-Z0-9_-]/g, '') || 'rival';
      const formatSuffix = exportFormat === 'feed' ? '-16x9' : '';
      const link = document.createElement('a');
      link.download = isBattle
        ? `ai-wrapped-battle-${safeHandle}-vs-${safeRival}.png`
        : `ai-wrapped-${stats.periodLabel.toLowerCase()}-${safeHandle}${formatSuffix}.png`;
      link.href = dataUrl;
      link.click();
      showToast(
        isBattle
          ? 'Battle Card 2x PNG saved!'
          : exportFormat === 'feed'
            ? '16:9 Feed PNG saved!'
            : '2x Story PNG saved!'
      );
    } catch {
      showToast('Export failed — try taking a screenshot.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareLink = async (isBattleLink = false) => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const targetUrl = isBattleLink && battleShareUrl ? battleShareUrl : personalShareUrl;
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          const dataUrl = await captureCurrentCard();
          if (dataUrl) {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File(
              [blob],
              isBattleLink ? 'ai-wrapped-battle-2026.png' : 'ai-wrapped-2026.png',
              { type: 'image/png' }
            );
            if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: isBattleLink ? '2026 AI Showdown' : 'AI Wrapped 2026',
                text: activeShareCaption,
                url: targetUrl,
                files: [file],
              });
              showToast('Shared!');
              return;
            }
          }
        } catch {
          // Fall through cleanly to clipboard copy
        }
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(targetUrl);
        showToast(isBattleLink ? 'Battle Link Copied!' : 'Link Copied!');
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = targetUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(isBattleLink ? 'Battle Link Copied!' : 'Link Copied!');
      }
    } catch {
      showToast('Could not copy share link.');
    } finally {
      setIsSharing(false);
    }
  };

  const activateBattle = (rival: WrappedStats) => {
    setFriendError(null);
    setRivalStats(rival);
  };

  const handleLaunchFriendBattle = () => {
    const parsed = parseFriendShareInput(friendInput, isSharedView ? '@you' : '@friend');
    if (!parsed) {
      setFriendError(
        'Could not decode that input. Paste a friend’s ?d= share link, or a Magic Prompt JSON reply.'
      );
      return;
    }
    activateBattle(parsed);
  };

  const handleLaunchDemoRival = () => {
    activateBattle(buildDemoRivalStats(stats.handle));
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0B0D12] text-white flex flex-col items-center justify-center px-4 py-5 sm:py-6 overflow-hidden">
      {/* Subtle Oversized Background 2026 Outline Numerals */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 flex items-center justify-center overflow-hidden z-0"
      >
        <span className="font-display font-extrabold text-[clamp(14rem,34vw,30rem)] leading-none tracking-tighter outline-numeral">
          2026
        </span>
      </div>

      {/* Shared Link Top Notice */}
      {isSharedView && !battleOpen && (
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono text-slate-200">
          <span>
            Viewing <strong className="text-[#FFB800]">{stats.handle}</strong>&apos;s{' '}
            {stats.periodLabel} AI Wrapped
          </span>
        </div>
      )}

      {/* VIEW A: VS A FRIEND BATTLE MODE */}
      {battleOpen ? (
        <div className="relative z-10 w-full max-w-[360px] flex flex-col items-center gap-3.5">
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setBattleOpen(false)}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 hover:text-[#FFB800] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to My Card</span>
            </button>
            {rivalStats && (
              <button
                type="button"
                onClick={() => {
                  setRivalStats(null);
                  setFriendInput('');
                }}
                className="font-mono text-xs text-[#38E4FF] hover:underline cursor-pointer"
              >
                Change rival
              </button>
            )}
          </div>

          {battleReport ? (
            <>
              <BattleCard
                report={battleReport}
                leftAvatarUrl={avatarUrl}
                cardId="wrapped-battle-card"
              />

              <div className="w-full grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleShareLink(true)}
                  disabled={isSharing}
                  className="h-11 px-4 rounded-full bg-[#FFB800] hover:bg-[#ffc633] active:scale-[0.98] text-[#0B0D12] font-display font-extrabold text-xs sm:text-sm tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Copy Battle Link</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveImage}
                  disabled={isExporting}
                  className="h-11 px-4 rounded-full bg-[#13161F] hover:bg-white/10 active:scale-[0.98] border border-white/20 text-white font-display font-bold text-xs sm:text-sm tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Save Battle PNG</span>
                </button>
              </div>

              {/* 1-Tap X & WhatsApp Battle Share Links */}
              <div className="w-full grid grid-cols-2 gap-2.5">
                <a
                  href={xIntentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/12 text-xs font-mono font-bold text-white flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Post on X</span>
                  <ExternalLink className="w-3 h-3 opacity-75" aria-hidden="true" />
                </a>
                <a
                  href={whatsappIntentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/12 text-xs font-mono font-bold text-[#38E4FF] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {isSharedView && (
                <button
                  type="button"
                  onClick={onUploadNew}
                  className="w-full h-11 px-5 rounded-full bg-[#3D45FF] hover:bg-[#5259ff] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Make Your Own 2026 AI Wrapped</span>
                </button>
              )}
            </>
          ) : (
            <div className="w-full rounded-[28px] bg-[#13161F] border border-white/15 p-5 shadow-2xl space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFB800]">
                  <Swords className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>2026 AI Battle Mode</span>
                </span>
                <h2 className="font-display font-extrabold text-2xl text-white tracking-tight mt-1.5">
                  {isSharedView
                    ? `Compare vs. ${stats.handle}`
                    : 'Challenge a Friend'}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed mt-1">
                  {isSharedView
                    ? `Paste your own AI Wrapped share link (or Magic Prompt JSON reply) to generate a side-by-side showdown card with ${stats.handle}.`
                    : 'Paste your friend’s AI Wrapped share link (?d=...) or Magic Prompt JSON reply to compare Prompts, Streaks, Night-Owl %, and Vibe Match.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="friend-battle-input"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-slate-300 mb-1.5"
                >
                  Friend&apos;s Share URL or JSON Reply
                </label>
                <textarea
                  id="friend-battle-input"
                  rows={3}
                  value={friendInput}
                  onChange={(e) => {
                    setFriendInput(e.target.value);
                    setFriendError(null);
                  }}
                  placeholder="https://ai-wrapped.vercel.app/?d=... or paste JSON"
                  className="w-full rounded-2xl bg-[#0B0D12] border border-white/15 focus:border-[#FFB800] p-3 font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none transition-colors resize-none"
                />
                {friendError && (
                  <p role="alert" className="mt-2 text-xs text-[#FF6B4A] font-medium">
                    {friendError}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleLaunchFriendBattle}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FFB800] hover:bg-[#ffc633] text-[#0B0D12] font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Swords className="w-4 h-4" aria-hidden="true" />
                  <span>Generate Battle Card</span>
                </button>

                <button
                  type="button"
                  onClick={handleLaunchDemoRival}
                  className="w-full h-11 px-4 rounded-2xl bg-white/[0.06] hover:bg-white/12 border border-white/15 text-[#38E4FF] font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Compare vs. Demo Rival</span>
                </button>
              </div>
            </div>
          )}

          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#13161F] border border-[#FFB800]/60 text-xs font-mono font-bold text-[#FFB800] shadow-lg"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{toastMessage}</span>
            </div>
          )}
        </div>
      ) : (
        /* VIEW B: STANDARD BENTO CARD STUDIO (9:16 Story or 16:9 Feed) */
        <>
          <div
            className={`relative z-10 w-full transition-all duration-300 ${
              exportFormat === 'feed' ? 'max-w-[560px]' : 'max-w-[354px]'
            }`}
          >
            <BentoCard
              stats={stats}
              theme={theme}
              avatarUrl={avatarUrl}
              cardId="wrapped-bento-card"
              format={exportFormat}
            />
          </div>

          <div className="relative z-10 w-full max-w-[380px] mt-4 flex flex-col items-center gap-3.5">
            {/* Theme Circles + Export Format Toggle */}
            <div className="w-full flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Bento card theme">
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
                      className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] ${
                        active
                          ? 'scale-110 ring-2 ring-[#FFB800] ring-offset-2 ring-offset-[#0B0D12]'
                          : 'opacity-80 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{
                        backgroundColor: opt.swatchBg,
                        border: '1.5px solid rgba(255,255,255,0.22)',
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: opt.swatchAccent }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* 9:16 Story vs 16:9 Feed Format Switcher */}
              <div
                role="radiogroup"
                aria-label="Export card aspect ratio"
                className="inline-flex items-center p-0.5 rounded-xl bg-[#13161F] border border-white/12 text-[11px] font-mono"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={exportFormat === 'story'}
                  onClick={() => setExportFormat('story')}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    exportFormat === 'story'
                      ? 'bg-[#FFB800] text-[#0B0D12] font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3 h-3" aria-hidden="true" />
                  <span>9:16</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={exportFormat === 'feed'}
                  onClick={() => setExportFormat('feed')}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    exportFormat === 'feed'
                      ? 'bg-[#38E4FF] text-[#0B0D12] font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3 h-3" aria-hidden="true" />
                  <span>16:9</span>
                </button>
              </div>
            </div>

            {/* Active theme + format caption */}
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 -mt-1.5">
              {BENTO_THEMES.find((t) => t.id === theme)?.label} ·{' '}
              {exportFormat === 'feed' ? '16:9 X / LinkedIn Feed' : '9:16 Story / Status'}
            </div>

            {/* Primary Action Buttons: Share & Save Image */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleShareLink(false)}
                disabled={isSharing}
                className="h-12 px-5 rounded-full bg-[#FFB800] hover:bg-[#ffc633] active:scale-[0.98] text-[#0B0D12] font-display font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isSharing ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Share Link</span>
              </button>

              <button
                type="button"
                onClick={handleSaveImage}
                disabled={isExporting}
                className="h-12 px-5 rounded-full bg-[#13161F] hover:bg-white/10 active:scale-[0.98] border border-white/20 text-white font-display font-bold text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800]"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Save PNG</span>
              </button>
            </div>

            {/* 1-Tap Social Share Links (Post on X & WhatsApp) */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              <a
                href={xIntentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/12 text-xs font-mono font-bold text-white flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>Post on X</span>
                <ExternalLink className="w-3 h-3 opacity-75" aria-hidden="true" />
              </a>
              <a
                href={whatsappIntentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/12 text-xs font-mono font-bold text-[#38E4FF] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* VS a Friend / Compare With Your Stats Viral Loop CTA */}
            <button
              type="button"
              onClick={() => setBattleOpen(true)}
              className="w-full h-11 px-5 rounded-full bg-[#13161F] hover:bg-[#1a1f2d] border border-[#38E4FF]/45 text-[#38E4FF] font-display font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38E4FF]"
            >
              <Swords className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSharedView ? 'Compare With Your Stats (VS)' : 'VS a Friend'}</span>
            </button>

            {/* Shared-Link Create Own CTA */}
            {isSharedView && (
              <button
                type="button"
                onClick={onUploadNew}
                className="w-full h-11 px-5 rounded-full bg-[#3D45FF] hover:bg-[#5259ff] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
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
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#13161F] border border-[#FFB800]/60 text-xs font-mono font-bold text-[#FFB800] shadow-lg"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* Footer Utility Links */}
            <nav
              aria-label="Wrapped actions"
              className="w-full pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-slate-400"
            >
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center gap-1 hover:text-[#FFB800] transition-colors py-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Replay</span>
              </button>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <button
                type="button"
                onClick={onSwitchMultiDemo}
                className="hover:text-white transition-colors py-1.5 cursor-pointer whitespace-nowrap"
              >
                Multi-AI Demo
              </button>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <button
                type="button"
                onClick={onSwitchSoloDemo}
                className="hover:text-white transition-colors py-1.5 cursor-pointer whitespace-nowrap"
              >
                Solo Demo
              </button>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <button
                type="button"
                onClick={onUploadNew}
                className="inline-flex items-center gap-1 hover:text-[#FFB800] transition-colors py-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3 h-3" aria-hidden="true" />
                <span>Upload New</span>
              </button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
