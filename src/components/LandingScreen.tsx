import { useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import type { NormalizedExchange, WrappedStats } from '../lib/aiParser';
import { getGeminiSoloDemoStats, getMultiAiDemoStats } from '../lib/demoData';
import { BENTO_THEMES, type BentoThemeId, getWatermarkHost } from '../lib/wrappedHelpers';
import { BentoCard } from './BentoCard';
import { GeneratorWorkspace } from './GeneratorWorkspace';
import { HowItWorksSection } from './HowItWorksSection';

interface LandingScreenProps {
  handle: string;
  onHandleChange: (val: string) => void;
  avatarUrl: string | null;
  onAvatarChange: (url: string | null) => void;
  onGenerateFromExchanges: (exchanges: NormalizedExchange[]) => void;
  onGenerateFromStats: (stats: WrappedStats) => void;
  onLaunchMultiDemo: () => void;
  onLaunchSoloDemo: () => void;
}

export function LandingScreen({
  handle,
  onHandleChange,
  avatarUrl,
  onAvatarChange,
  onGenerateFromExchanges,
  onGenerateFromStats,
  onLaunchMultiDemo,
  onLaunchSoloDemo,
}: LandingScreenProps) {
  const [previewTheme, setPreviewTheme] = useState<BentoThemeId>('solar');
  const [previewMode, setPreviewMode] = useState<'multi' | 'solo'>('multi');

  const previewStats =
    previewMode === 'multi'
      ? getMultiAiDemoStats(handle.trim() || '@alexbuilds')
      : getGeminiSoloDemoStats(handle.trim() || '@mayaresearch');

  const scrollToGenerator = () => {
    document.getElementById('get-started')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-white flex flex-col">
      {/* Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-[#0B0D12]/90 backdrop-blur-md border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 font-display font-extrabold text-xl tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] rounded-lg"
          >
            <span>ai-wrapped</span>
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[#FFB800] shadow-[0_0_12px_#FFB800]"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
          >
            <a
              href="#get-started"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Get started
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#what-you-get"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              What you get
            </a>
          </nav>

          <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 rounded-full px-3.5 py-2 whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#FFB800] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">100% Local in Your Browser</span>
            <span className="sm:hidden">100% Local</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Hero, Steps-First Magic Prompt / Upload Workspace & Demos */}
          <div className="lg:col-span-7 flex flex-col">
            <h1 className="font-display font-extrabold text-[clamp(2.85rem,5.4vw,4.75rem)] leading-[0.95] tracking-tight text-white text-balance">
              Your 2026 in AI.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
              Spotify gave us Wrapped. YouTube gave us Recap. GitHub gave us Wrapped.{' '}
              <span className="text-white font-semibold">
                Now unwrap the AI tools you actually lived inside in 2026
              </span>{' '}
              — Gemini, Claude, ChatGPT, Cursor, Perplexity, DeepSeek &amp; Grok, built in{' '}
              <span className="text-[#FFB800] font-semibold">10 seconds</span> locally in your
              browser.
            </p>

            {/* Unified Steps-First Generator Workspace */}
            <GeneratorWorkspace
              handle={handle}
              onHandleChange={onHandleChange}
              avatarUrl={avatarUrl}
              onAvatarChange={onAvatarChange}
              onGenerateFromExchanges={onGenerateFromExchanges}
              onGenerateFromStats={onGenerateFromStats}
            />

            {/* Clean Instant Demo Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <span className="font-mono text-xs text-zinc-400">
                Want to preview first?
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onLaunchMultiDemo}
                  className="h-10 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/12 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FFB800] shrink-0" aria-hidden="true" />
                  <span>Try Demo (Multi-AI Stack)</span>
                </button>
                <button
                  type="button"
                  onClick={onLaunchSoloDemo}
                  className="h-10 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/12 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38E4FF]"
                >
                  <span>Try Demo (Gemini Only)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive 2026 Bento Preview Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end lg:sticky lg:top-28">
            <div className="relative w-full max-w-[360px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-[#38E4FF]/18 via-transparent to-[#FFB800]/22 blur-2xl"
              />
              <div className="relative lg:rotate-[1deg] hover:rotate-0 transition-transform duration-300">
                <BentoCard
                  stats={previewStats}
                  theme={previewTheme}
                  avatarUrl={avatarUrl}
                  cardId="landing-preview-card"
                />
              </div>

              {/* Interactive Preview Controls */}
              <div className="relative z-10 mt-4 flex items-center justify-between gap-3 px-1">
                <div
                  className="flex items-center gap-2"
                  role="radiogroup"
                  aria-label="Preview card theme"
                >
                  {BENTO_THEMES.map((opt) => {
                    const active = previewTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`Preview theme: ${opt.label}`}
                        title={opt.label}
                        onClick={() => setPreviewTheme(opt.id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] ${
                          active
                            ? 'scale-110 ring-2 ring-[#FFB800] ring-offset-2 ring-offset-[#0B0D12]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: opt.swatchBg,
                          border: '1.5px solid rgba(255,255,255,0.25)',
                        }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: opt.swatchAccent }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center p-0.5 rounded-xl bg-[#13161F] border border-white/10 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('multi')}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      previewMode === 'multi'
                        ? 'bg-[#FFB800] text-[#0B0D12] font-bold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Multi-AI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('solo')}
                    className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      previewMode === 'solo'
                        ? 'bg-[#38E4FF] text-[#0B0D12] font-bold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Solo
                  </button>
                </div>
              </div>

              <div className="relative z-10 mt-2.5 flex items-center justify-between text-xs font-mono text-zinc-400 px-1">
                <span>Interactive 9:16 preview</span>
                <button
                  type="button"
                  onClick={previewMode === 'multi' ? onLaunchMultiDemo : onLaunchSoloDemo}
                  className="text-[#FFB800] hover:underline font-semibold cursor-pointer"
                >
                  Open full story →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works + What You Unlock Bento Showcase */}
        <HowItWorksSection
          onTryMultiDemo={onLaunchMultiDemo}
          onTrySoloDemo={onLaunchSoloDemo}
          onJumpToDropzone={scrollToGenerator}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-zinc-500">
        <span>{getWatermarkHost()} · Instant Prompt + Local JSZip Parsing</span>
        <span>Zero chats uploaded · 100% browser parsing</span>
      </footer>
    </div>
  );
}
