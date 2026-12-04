import { ArrowUpRight, Clock, Layers, MessageSquareHeart, Share2 } from 'lucide-react';

interface HowItWorksSectionProps {
  onTryMultiDemo: () => void;
  onTrySoloDemo: () => void;
  onJumpToDropzone: () => void;
}

const PROCEDURE_STEPS = [
  {
    number: '01',
    accent: '#FFB800',
    accentText: '#0B0D12',
    title: 'Copy the 10-sec Magic Prompt',
    description:
      'Skip waiting hours for Takeout emails. Copy our prompt and send it to Gemini, Claude, or ChatGPT — or switch to Exact File Export if you already have a .zip.',
    detail: 'Works on phone & desktop',
  },
  {
    number: '02',
    accent: '#FF6B4A',
    accentText: '#0B0D12',
    title: 'Paste 1 AI or stack all 3 locally',
    description:
      'Paste the JSON reply (or drop your export files) directly in your browser. Upload one AI for Solo Loyalty Mode or combine all three for a Multi-AI Stack Showdown.',
    detail: '100% private · Zero servers',
  },
  {
    number: '03',
    accent: '#3D45FF',
    accentText: '#FFFFFF',
    title: 'Unwrap your story & share your card',
    description:
      'Tap through 6 kinetic story slides with your personalized AI roast, pick from 4 Bento card themes, save a crisp 2x PNG, or copy an instant live link for friends.',
    detail: 'Ready for X, LinkedIn, WhatsApp & IG',
  },
];

export function HowItWorksSection({
  onTryMultiDemo,
  onTrySoloDemo,
  onJumpToDropzone,
}: HowItWorksSectionProps) {
  return (
    <>
      {/* Section 1: Step-by-Step Procedure */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mt-20 pt-12 border-t border-white/10 scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFB800]">
              How it works
            </span>
            <h2
              id="how-it-works-heading"
              className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mt-2 text-balance"
            >
              Your 2026 AI Wrapped in 10 seconds — no waiting.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            Built for developers, students, founders, and everyday creators who lived inside AI in
            2026 — with zero accounts and zero servers.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROCEDURE_STEPS.map((step) => (
            <article
              key={step.number}
              className="rounded-3xl bg-[#13161F] border border-white/10 p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    style={{ backgroundColor: step.accent, color: step.accentText }}
                    className="font-display font-extrabold text-lg px-3 py-1 rounded-xl tabular-nums"
                  >
                    {step.number}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">{step.detail}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-white tracking-tight mt-5">
                  {step.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed mt-2.5">{step.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: What You Can Do & Unlock (Asymmetric Neobrutalist Bento Grid) */}
      <section
        id="what-you-get"
        aria-labelledby="what-you-get-heading"
        className="mt-20 pt-12 border-t border-white/10 scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#38E4FF]">
              What you unlock
            </span>
            <h2
              id="what-you-get-heading"
              className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white mt-2 text-balance"
            >
              Everything inside your 2026 AI Wrapped.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            Part status flex, part self-roast — engineered for screenshots, group chats, and year-end
            timelines.
          </p>
        </div>

        {/* Asymmetric 12-col Bento Showcase */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Card A (7 cols): Multi-AI Showdown vs Solo Loyalty */}
          <div className="md:col-span-7 rounded-3xl bg-[#13161F] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-400">
                  Unified Timeline Engine
                </span>
                <Layers className="w-5 h-5 text-[#FFB800]" aria-hidden="true" />
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-[26px] text-white tracking-tight mt-3">
                Solo Loyalty or Multi-AI Stack Showdown
              </h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mt-2 max-w-xl">
                Upload just Gemini to prove 100% ride-or-die loyalty — or drop Gemini, Claude, and
                ChatGPT together to reveal your exact split, persona roles, and longest combined
                streak.
              </p>
            </div>

            {/* Visual Mini Split Bar */}
            <div className="space-y-3">
              <div className="h-8 w-full rounded-2xl bg-[#0B0D12] p-1 flex gap-1">
                <div className="w-[44%] h-full rounded-xl bg-[#FF6B4A] text-[#0B0D12] font-mono text-[11px] font-bold flex items-center justify-center">
                  Claude 44%
                </div>
                <div className="w-[33%] h-full rounded-xl bg-[#38E4FF] text-[#0B0D12] font-mono text-[11px] font-bold flex items-center justify-center">
                  Gemini 33%
                </div>
                <div className="w-[23%] h-full rounded-xl bg-[#FFB800] text-[#0B0D12] font-mono text-[11px] font-bold flex items-center justify-center">
                  GPT 23%
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onTryMultiDemo}
                  className="text-xs font-mono font-bold text-[#FFB800] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Preview Multi-AI Showdown</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onTrySoloDemo}
                  className="text-xs font-mono font-bold text-[#38E4FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Preview Solo Loyalty</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Card B (5 cols): 24-Hour Circadian Brainpower */}
          <div className="md:col-span-5 rounded-3xl bg-[#FFB800] text-[#0B0D12] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] opacity-75">
                  Circadian Clock
                </span>
                <Clock className="w-5 h-5 opacity-85" aria-hidden="true" />
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight mt-3">
                Peak Brainpower &amp; 3AM Roast
              </h3>
              <p className="text-sm font-medium opacity-80 leading-relaxed mt-2">
                See the exact hour your brain turns on across a 24-hour bar chart — plus what
                percent of your prompts fired between midnight and 4 AM.
              </p>
            </div>
            <div className="flex items-end justify-between border-t border-[#0B0D12]/15 pt-4">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-70">
                  Example Peak
                </div>
                <div className="font-display font-extrabold text-3xl leading-none mt-1 tabular-nums">
                  2:00 AM
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-70">
                  Vibe Detected
                </div>
                <div className="font-mono text-xs font-bold mt-1">3AM VIBE CODING</div>
              </div>
            </div>
          </div>

          {/* Card C (5 cols): Politeness vs Panic */}
          <div className="md:col-span-5 rounded-3xl bg-[#F6F2E9] text-[#0B0D12] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-zinc-600">
                  Prompt Personality
                </span>
                <MessageSquareHeart className="w-5 h-5 text-[#FF6B4A]" aria-hidden="true" />
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight mt-3">
                Politeness vs. &ldquo;FIX THIS&rdquo; Panic
              </h3>
              <p className="text-sm text-zinc-700 leading-relaxed mt-2">
                We tally your &ldquo;please / thank you&rdquo; messages against your caps-lock bug
                panics, classify your prompt style, and rank your top 5 domains.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0B0D12] text-white px-4 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                Archetype
              </span>
              <span className="font-display font-extrabold text-base text-[#FFB800]">
                Model Hopper
              </span>
            </div>
          </div>

          {/* Card D (7 cols): 4 Bento Themes + Zero-DB Sharing */}
          <div className="md:col-span-7 rounded-3xl bg-[#13161F] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-400">
                  Built to go viral
                </span>
                <Share2 className="w-5 h-5 text-[#38E4FF]" aria-hidden="true" />
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-[26px] text-white tracking-tight mt-3">
                4 Switchable Card Themes, 2x PNG &amp; Live Share Links
              </h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mt-2 max-w-xl">
                Switch between Solar Studio, Graphite Ice, Warm Editorial, and Infrared Noir. Save a
                retina 2x vertical card or share a compressed URL that lets anyone view your Bento
                card immediately — with zero database required.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-300">
                <span>Solar Studio</span>
                <span className="text-zinc-600">·</span>
                <span>Graphite Ice</span>
                <span className="text-zinc-600">·</span>
                <span>Warm Editorial</span>
                <span className="text-zinc-600">·</span>
                <span>Infrared Noir</span>
              </div>
              <button
                type="button"
                onClick={onJumpToDropzone}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Create yours ↑
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
