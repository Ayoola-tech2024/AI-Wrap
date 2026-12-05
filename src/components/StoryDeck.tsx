import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import type { WrappedStats } from '../lib/aiParser';
import { StorySynthEngine } from '../lib/synthAudio';
import { BentoStudio } from './BentoStudio';
import {
  Slide1Volume,
  Slide2StackMode,
  Slide3Circadian,
  Slide4PromptStyle,
  Slide5TopTopics,
} from './StorySlides';

interface StoryDeckProps {
  stats: WrappedStats;
  avatarUrl: string | null;
  initialSlide?: number;
  initialRivalStats?: WrappedStats | null;
  isSharedView: boolean;
  onExit: () => void;
  onSwitchMultiDemo: () => void;
  onSwitchSoloDemo: () => void;
}

const TOTAL_SLIDES = 6;

export function StoryDeck({
  stats,
  avatarUrl,
  initialSlide = 0,
  initialRivalStats = null,
  isSharedView,
  onExit,
  onSwitchMultiDemo,
  onSwitchSoloDemo,
}: StoryDeckProps) {
  const [slide, setSlide] = useState(initialSlide);
  const [audioOn, setAudioOn] = useState(false);
  const synthRef = useRef<StorySynthEngine | null>(null);

  useEffect(() => {
    setSlide(initialSlide);
  }, [initialSlide, stats]);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      synthRef.current = null;
    };
  }, []);

  // Automatically stop synth beat when moving to Slide 6 Bento Studio
  useEffect(() => {
    if (slide === TOTAL_SLIDES - 1 && synthRef.current?.isRunning()) {
      synthRef.current.stop();
      setAudioOn(false);
    }
  }, [slide]);

  const toggleAudio = () => {
    if (!synthRef.current) {
      synthRef.current = new StorySynthEngine();
    }
    if (audioOn) {
      synthRef.current.stop();
      setAudioOn(false);
    } else {
      const started = synthRef.current.start();
      setAudioOn(started);
    }
  };

  const goNext = useCallback(() => {
    setSlide((curr) => Math.min(TOTAL_SLIDES - 1, curr + 1));
  }, []);

  const goPrev = useCallback(() => {
    setSlide((curr) => Math.max(0, curr - 1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        if (slide < TOTAL_SLIDES - 1) {
          e.preventDefault();
          goNext();
        }
      } else if (e.key === 'ArrowLeft') {
        if (slide > 0) {
          e.preventDefault();
          goPrev();
        }
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onExit, slide]);

  // Final Slide 6 renders the dedicated Bento Card Studio
  if (slide === TOTAL_SLIDES - 1) {
    return (
      <BentoStudio
        stats={stats}
        avatarUrl={avatarUrl}
        isSharedView={isSharedView}
        initialRivalStats={initialRivalStats}
        onReplay={() => setSlide(0)}
        onSwitchMultiDemo={onSwitchMultiDemo}
        onSwitchSoloDemo={onSwitchSoloDemo}
        onUploadNew={onExit}
      />
    );
  }

  const isCreamSlide = slide === 4;

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Ignore clicks on buttons or interactive controls
    if ((e.target as HTMLElement).closest('button, a, input')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.35) {
      goPrev();
    } else {
      goNext();
    }
  };

  return (
    <div
      data-testid="story-deck"
      data-slide={slide + 1}
      className="min-h-screen w-full bg-[#0B0D12] text-white flex flex-col items-center justify-center px-4 py-6 sm:py-8 relative overflow-hidden"
    >
      {/* Subtle Ambient Backdrop Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,184,0,0.09),transparent_55%)]"
      />

      <div className="relative z-10 w-full max-w-[540px] flex items-center justify-center gap-4">
        {/* Desktop External Prev Button */}
        <button
          type="button"
          onClick={goPrev}
          disabled={slide === 0}
          aria-label="Previous slide"
          className="hidden md:flex w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 items-center justify-center text-white disabled:opacity-25 transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* 9:16 Vertical Mobile-First Story Card */}
        <div
          onClick={handleSurfaceClick}
          className={`relative w-full max-w-[392px] aspect-[9/16] min-h-[660px] max-h-[88vh] rounded-[32px] border p-5 sm:p-6 flex flex-col justify-between overflow-hidden shadow-2xl cursor-pointer transition-colors duration-300 ${
            isCreamSlide
              ? 'bg-[#F6F2E9] border-black/15 text-[#0B0D12]'
              : 'bg-[#10131B] border-white/15 text-white'
          }`}
        >
          {/* Top Chrome: 6 Segmented Progress Bars + Brand & Vibe Tag */}
          <div className="relative z-20 space-y-3 shrink-0">
            <div className="grid grid-cols-6 gap-1.5" role="tablist" aria-label="Story slides">
              {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
                const isDone = idx < slide;
                const isCurrent = idx === slide;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Jump to slide ${idx + 1} of ${TOTAL_SLIDES}`}
                    onClick={() => setSlide(idx)}
                    className="py-1.5 group cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={`block h-1 rounded-full transition-colors ${
                        isCurrent
                          ? isCreamSlide
                            ? 'bg-[#0B0D12]'
                            : 'bg-[#FFB800]'
                          : isDone
                            ? isCreamSlide
                              ? 'bg-[#0B0D12]/60'
                              : 'bg-white/75'
                            : isCreamSlide
                              ? 'bg-black/15 group-hover:bg-black/30'
                              : 'bg-white/20 group-hover:bg-white/35'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 ${
                  isCreamSlide ? 'text-[#0B0D12]' : 'text-zinc-200'
                }`}
              >
                AI WRAPPED {stats.periodLabel === 'All-Time' ? '2026' : stats.periodLabel}
              </span>

              <div className="flex items-center gap-1.5 min-w-0 shrink">
                <button
                  type="button"
                  onClick={toggleAudio}
                  aria-pressed={audioOn}
                  aria-label={audioOn ? 'Mute synth beat' : 'Unmute synth beat'}
                  className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
                    audioOn
                      ? isCreamSlide
                        ? 'bg-[#0B0D12] text-[#FFB800]'
                        : 'bg-[#FFB800] text-[#0B0D12]'
                      : isCreamSlide
                        ? 'bg-black/10 hover:bg-black/15 text-[#0B0D12]'
                        : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10'
                  }`}
                >
                  {audioOn ? (
                    <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                  )}
                  <span>SYNTH BEAT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    synthRef.current?.stop();
                    setAudioOn(false);
                    onExit();
                  }}
                  aria-label="Close story and return home"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isCreamSlide
                      ? 'bg-black/10 hover:bg-black/20 text-[#0B0D12]'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Animated Slide Body */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col justify-between min-h-0"
            >
              {slide === 0 && <Slide1Volume stats={stats} />}
              {slide === 1 && <Slide2StackMode stats={stats} />}
              {slide === 2 && <Slide3Circadian stats={stats} />}
              {slide === 3 && <Slide4PromptStyle stats={stats} />}
              {slide === 4 && <Slide5TopTopics stats={stats} />}
            </motion.div>
          </AnimatePresence>

          {/* Subtle Bottom Slide Controls (Mobile + Accessibility) */}
          <div className="relative z-20 pt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={slide === 0}
              className={`min-h-[40px] px-3 rounded-xl font-mono text-[11px] uppercase tracking-[0.12em] flex items-center gap-1 transition-opacity cursor-pointer disabled:opacity-30 ${
                isCreamSlide
                  ? 'text-[#0B0D12] hover:bg-black/5'
                  : 'text-zinc-300 hover:bg-white/10'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>

            <span
              className={`font-mono text-[11px] tabular-nums ${
                isCreamSlide ? 'text-zinc-600' : 'text-zinc-500'
              }`}
            >
              {slide + 1} / {TOTAL_SLIDES}
            </span>

            <button
              type="button"
              onClick={goNext}
              className={`min-h-[40px] px-3.5 rounded-xl font-mono text-[11px] font-bold uppercase tracking-[0.12em] flex items-center gap-1 transition-colors cursor-pointer ${
                isCreamSlide
                  ? 'bg-[#0B0D12] text-[#FFB800] hover:bg-zinc-800'
                  : 'bg-[#FFB800] text-[#0B0D12] hover:bg-[#ffc633]'
              }`}
            >
              <span>{slide === 4 ? 'Bento Card' : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop External Next Button */}
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="hidden md:flex w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Subtle Keyboard Hint on Desktop */}
      <div className="relative z-10 mt-4 hidden sm:flex items-center gap-3 font-mono text-[11px] text-zinc-500">
        <span>Tap card or use ← → arrow keys to navigate</span>
      </div>
    </div>
  );
}
