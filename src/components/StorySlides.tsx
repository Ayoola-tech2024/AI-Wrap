import { motion } from 'motion/react';
import { Flame, Moon, Sparkles, Terminal } from 'lucide-react';
import type { WrappedStats } from '../lib/aiParser';
import {
  PROVIDER_META,
  computeNovelEquivalent,
  formatCompactNumber,
  formatHourLabel,
  formatShortHour,
  getCircadianRoast,
  getPromptStyleClassification,
} from '../lib/wrappedHelpers';

interface SlideProps {
  stats: WrappedStats;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function Slide1Volume({ stats }: SlideProps) {
  const novelText = computeNovelEquivalent(stats.totalUserWords, stats.totalAiWords);

  return (
    <div className="flex-1 flex flex-col justify-between py-4">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFB800]"
        >
          Chapter 01 · Total Volume
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
          className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight text-white mt-2 text-balance"
        >
          You kept the GPUs warm in {stats.periodLabel}.
        </motion.h2>
      </div>

      {/* Kinetic Hero Metric */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
        className="my-4 rounded-3xl bg-[#FFB800] text-[#0B0D12] p-6"
      >
        <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
          Total Prompts Sent
        </div>
        <div className="font-display font-extrabold text-6xl sm:text-[68px] leading-none tracking-tight tabular-nums mt-2">
          {stats.totalPrompts.toLocaleString('en-US')}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs font-mono font-bold border-t border-[#0B0D12]/15 pt-3">
          <span>{stats.activeDays} active days</span>
          <span>{stats.percentileBadge} power user</span>
        </div>
      </motion.div>

      {/* Word Counts Grid */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASE }}
          className="rounded-2xl bg-[#161A24] border border-white/10 p-4"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Words Typed by You
          </div>
          <div className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums mt-1.5">
            {formatCompactNumber(stats.totalUserWords)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.26, ease: EASE }}
          className="rounded-2xl bg-[#161A24] border border-white/10 p-4"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Words Generated
          </div>
          <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#38E4FF] tabular-nums mt-1.5">
            {formatCompactNumber(stats.totalAiWords)}
          </div>
        </motion.div>
      </div>

      {/* Novel Scale Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.34, ease: EASE }}
        className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3.5 text-sm text-zinc-200 leading-snug"
      >
        You co-wrote roughly{' '}
        <span className="font-bold text-[#FFB800]">{novelText}</span> with AI in{' '}
        {stats.periodLabel}.
      </motion.div>
    </div>
  );
}

export function Slide2StackMode({ stats }: SlideProps) {
  const isMultiAi = stats.providerBreakdown.length >= 2;

  if (!isMultiAi) {
    const solo = stats.providerBreakdown[0] || {
      provider: 'gemini' as const,
      label: 'Gemini',
      prompts: stats.totalPrompts,
      percentage: 100,
      roleTitle: 'The Deep Researcher',
    };
    const meta = PROVIDER_META[solo.provider];

    return (
      <div className="flex-1 flex flex-col justify-between py-4">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="font-mono text-xs uppercase tracking-[0.16em] text-[#38E4FF]"
          >
            Chapter 02 · Solo Loyalty Mode
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
            className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight text-white mt-2"
          >
            Ride-or-Die Loyalty.
          </motion.h2>
        </div>

        {/* 100% Commitment Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.14, ease: EASE }}
          style={{ backgroundColor: meta.color, color: meta.textColor }}
          className="rounded-3xl p-6 my-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] opacity-80">
              100% Committed To
            </span>
            <Sparkles className="w-5 h-5 opacity-90" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-5xl sm:text-6xl tracking-tight leading-none mt-2">
            {solo.label}
          </div>
          <p className="text-sm font-semibold opacity-90 mt-3">{solo.roleTitle}</p>
        </motion.div>

        {/* Longest Streak + Active Days */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22, ease: EASE }}
            className="rounded-2xl bg-[#FF6B4A] text-[#0B0D12] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-80">
                Longest Streak
              </span>
              <Flame className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="font-display font-extrabold text-4xl leading-none tabular-nums mt-2">
              {stats.longestStreak}
            </div>
            <div className="text-xs font-bold opacity-80 mt-1">consecutive days</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.28, ease: EASE }}
            className="rounded-2xl bg-[#161A24] border border-white/10 p-4"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Total Active Days
            </div>
            <div className="font-display font-extrabold text-4xl leading-none text-white tabular-nums mt-2">
              {stats.activeDays}
            </div>
            <div className="text-xs text-zinc-400 mt-1">days in {stats.periodLabel}</div>
          </motion.div>
        </div>

        <p className="mt-4 text-xs font-mono text-zinc-400 leading-relaxed">
          No model-hopping required — you mastered one assistant from start to finish.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between py-4">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="font-mono text-xs uppercase tracking-[0.16em] text-[#FF6B4A]"
        >
          Chapter 02 · Multi-AI Stack Showdown
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
          className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight text-white mt-2"
        >
          Your AI Stack Split.
        </motion.h2>
      </div>

      {/* Animated Horizontal Stacked Bar */}
      <div className="my-4">
        <div className="h-9 w-full rounded-2xl overflow-hidden flex gap-1 bg-white/5 p-1">
          {stats.providerBreakdown.map((item, idx) => {
            const meta = PROVIDER_META[item.provider];
            return (
              <motion.div
                key={item.provider}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.55, delay: 0.1 + idx * 0.08, ease: EASE }}
                style={{
                  width: `${Math.max(8, item.percentage)}%`,
                  backgroundColor: meta.color,
                  transformOrigin: 'left center',
                }}
                className="h-full rounded-xl flex items-center justify-center overflow-hidden"
              >
                {item.percentage >= 18 && (
                  <span
                    style={{ color: meta.textColor }}
                    className="font-mono text-[11px] font-bold tabular-nums"
                  >
                    {item.percentage}%
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Breakdown Persona Role Cards */}
      <div className="space-y-2.5 flex-1 flex flex-col justify-center">
        {stats.providerBreakdown.map((item, idx) => {
          const meta = PROVIDER_META[item.provider];
          return (
            <motion.div
              key={item.provider}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.16 + idx * 0.09, ease: EASE }}
              className="rounded-2xl bg-[#161A24] border border-white/10 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  style={{ backgroundColor: meta.color, color: meta.textColor }}
                  className="w-10 h-10 rounded-xl font-display font-extrabold text-base flex items-center justify-center shrink-0"
                >
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-lg text-white leading-tight">
                    {item.label}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400 truncate mt-0.5">
                    {item.roleTitle}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-display font-extrabold text-2xl text-white tabular-nums leading-none">
                  {item.percentage}%
                </div>
                <div className="font-mono text-[10px] text-zinc-400 tabular-nums mt-1">
                  {item.prompts.toLocaleString('en-US')} prompts
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-3 text-xs font-mono text-zinc-400">
        {stats.providerBreakdown.length} models combined · Unified {stats.periodLabel} timeline
      </p>
    </div>
  );
}

export function Slide3Circadian({ stats }: SlideProps) {
  const maxHourVal = Math.max(1, ...stats.hourlyCounts);
  const roastCopy =
    stats.customRoast || getCircadianRoast(stats.peakHour, stats.nightOwlPercentage);

  return (
    <div className="flex-1 flex flex-col justify-between py-4">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFB800]"
        >
          Chapter 03 · Circadian Rhythm
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
          className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight text-white mt-2"
        >
          When your brain turned on.
        </motion.h2>
      </div>

      {/* Peak Hour & Late-Night Stats */}
      <div className="grid grid-cols-2 gap-3 my-4">
        <div className="rounded-2xl bg-[#161A24] border border-[#FFB800]/40 p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Peak Brainpower
          </div>
          <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFB800] tabular-nums mt-1.5">
            {formatHourLabel(stats.peakHour)}
          </div>
        </div>

        <div className="rounded-2xl bg-[#161A24] border border-white/10 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              12 AM – 4 AM
            </span>
            <Moon className="w-3.5 h-3.5 text-[#38E4FF]" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums mt-1.5">
            {stats.nightOwlPercentage}%
          </div>
        </div>
      </div>

      {/* 24-Hour Vertical Bar Chart */}
      <div className="rounded-3xl bg-[#13161F] border border-white/10 p-4">
        <div className="flex items-end gap-[3px] h-36 pt-2" aria-label="24-hour prompt activity chart">
          {stats.hourlyCounts.map((count, hour) => {
            const pct = Math.max(8, Math.round((count / maxHourVal) * 100));
            const isPeak = hour === stats.peakHour;
            const isNight = hour >= 0 && hour <= 4;
            return (
              <motion.div
                key={hour}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.45, delay: 0.08 + hour * 0.015, ease: EASE }}
                style={{ height: `${pct}%`, transformOrigin: 'bottom center' }}
                title={`${formatHourLabel(hour)}: ${count} prompts`}
                className={`flex-1 rounded-t-[3px] ${
                  isPeak
                    ? 'bg-[#FFB800] shadow-[0_0_12px_rgba(255,184,0,0.55)]'
                    : isNight
                      ? 'bg-[#38E4FF]/70'
                      : 'bg-white/20'
                }`}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 mt-2.5 pt-2 border-t border-white/10">
          <span>{formatShortHour(0)}</span>
          <span>{formatShortHour(6)}</span>
          <span>{formatShortHour(12)}</span>
          <span>{formatShortHour(18)}</span>
          <span>{formatShortHour(23)}</span>
        </div>
      </div>

      {/* Dynamic Roast Copy */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35, ease: EASE }}
        className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3.5 text-sm text-zinc-200 leading-snug"
      >
        {roastCopy}
      </motion.div>
    </div>
  );
}

export function Slide4PromptStyle({ stats }: SlideProps) {
  const styleInfo = getPromptStyleClassification(stats.avgPromptWords);

  return (
    <div className="flex-1 flex flex-col justify-between py-4">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="font-mono text-xs uppercase tracking-[0.16em] text-[#FF6B4A]"
        >
          Chapter 04 · Politeness vs. Panic
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
          className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight text-white mt-2"
        >
          How you talked to the machine.
        </motion.h2>
      </div>

      {/* Politeness Index Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.42, delay: 0.14, ease: EASE }}
        className="rounded-3xl bg-[#161A24] border border-white/10 p-5 my-4"
      >
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Politeness Index
            </div>
            <div className="font-display font-extrabold text-5xl sm:text-6xl text-[#FFB800] leading-none tabular-nums mt-1.5">
              {stats.politenessScore}%
            </div>
          </div>
          <span className="font-mono text-xs text-zinc-400 pb-1">
            {stats.politenessScore >= 75 ? 'Safe in the uprising' : 'Pure urgency mode'}
          </span>
        </div>

        {/* Tug-of-war bar */}
        <div className="mt-4 h-3 w-full rounded-full bg-[#FF6B4A]/85 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            style={{ width: `${stats.politenessScore}%`, transformOrigin: 'left center' }}
            className="h-full bg-[#FFB800] rounded-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFB800]">
              &ldquo;Please / Thanks&rdquo;
            </div>
            <div className="font-display font-extrabold text-2xl text-white tabular-nums mt-1">
              {stats.politeCount.toLocaleString('en-US')}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF6B4A]">
              &ldquo;FIX THIS&rdquo; Panics
            </div>
            <div className="font-display font-extrabold text-2xl text-white tabular-nums mt-1">
              {stats.frustratedCount.toLocaleString('en-US')}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Average Prompt Length Classification */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28, ease: EASE }}
        className="rounded-2xl bg-[#38E4FF] text-[#0B0D12] p-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-80">
            Prompt Style · Avg {stats.avgPromptWords} words
          </span>
          <Terminal className="w-4 h-4 opacity-85" aria-hidden="true" />
        </div>
        <div className="font-display font-extrabold text-2xl leading-tight tracking-tight mt-1.5">
          {styleInfo.title}
        </div>
        <p className="text-xs font-semibold opacity-85 mt-1 leading-snug">{styleInfo.caption}</p>
      </motion.div>
    </div>
  );
}

export function Slide5TopTopics({ stats }: SlideProps) {
  const top1 = stats.topTopics[0] || { name: 'TypeScript', percentage: 44, count: stats.totalPrompts };
  const rest = stats.topTopics.slice(1, 5);

  return (
    <div className="flex-1 flex flex-col justify-between py-3 text-[#0B0D12]">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-600"
        >
          Chapter 05 · Top 5 Domains
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
          className="font-display font-extrabold text-3xl sm:text-[34px] leading-[1.02] tracking-tight text-[#0B0D12] mt-1.5"
        >
          These five spoke back.
        </motion.h2>
      </div>

      {/* Tilted #1 Midnight Ink Hero Card with Solar Amber Number */}
      <motion.div
        initial={{ opacity: 0, rotate: -3, scale: 0.94 }}
        animate={{ opacity: 1, rotate: -1.5, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.14, ease: EASE }}
        className="my-3 rounded-3xl bg-[#0B0D12] text-white px-5 py-4 shadow-xl flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="font-display font-extrabold text-5xl leading-none text-[#FFB800] tabular-nums shrink-0">
            1
          </span>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Most Prompted
            </div>
            <div className="font-display font-extrabold text-xl sm:text-2xl leading-tight tracking-tight mt-0.5 break-words">
              {top1.name}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFB800] tabular-nums leading-none">
            {top1.percentage}%
          </div>
        </div>
      </motion.div>

      {/* Ranked #2 through #5 */}
      <div className="divide-y divide-black/15 border-t border-b border-black/15">
        {rest.map((topic, idx) => (
          <motion.div
            key={topic.name}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.2 + idx * 0.07, ease: EASE }}
            className="py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-sm font-bold text-zinc-500 w-5 tabular-nums shrink-0">
                {idx + 2}
              </span>
              <span className="font-display font-bold text-base sm:text-lg text-[#0B0D12] truncate">
                {topic.name}
              </span>
            </div>
            <span className="font-mono text-sm font-bold text-[#0B0D12] tabular-nums shrink-0">
              {topic.percentage}%
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
