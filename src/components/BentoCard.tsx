import { Sparkles } from 'lucide-react';
import type { WrappedStats } from '../lib/aiParser';
import {
  type BentoThemeId,
  TOPIC_COLORS,
  buildHeatmapMatrix,
  getMonogram,
} from '../lib/wrappedHelpers';

interface BentoCardProps {
  stats: WrappedStats;
  theme: BentoThemeId;
  avatarUrl: string | null;
  cardId?: string;
}

interface ThemePalette {
  shell: string;
  shellExtraClass: string;
  headerText: string;
  subText: string;
  badgeClass: string;
  avatarBg: string;
  tilePrompts: string;
  tilePromptsSpark: string;
  tilePromptsSparkPeak: string;
  tileStreak: string;
  tileStreakPillOn: string;
  tileStreakPillOff: string;
  tileMonth: string;
  tileDay: string;
  tileTopAi: string;
  barContainer: string;
  legendText: string;
  archetypePill: string;
  archetypeLabel: string;
  archetypeValue: string;
  heatmapBox: string;
  heatmapDots: [string, string, string, string, string];
  footerText: string;
  topicPalette: string[];
}

const THEME_STYLES: Record<BentoThemeId, ThemePalette> = {
  neon: {
    shell: 'bg-[#09090B] border-white/15 text-white',
    shellExtraClass: '',
    headerText: 'text-white',
    subText: 'text-zinc-400',
    badgeClass: 'bg-white/10 text-[#C4F82A] border border-white/15',
    avatarBg: 'bg-[#C4F82A] text-[#09090B]',
    tilePrompts: 'bg-[#C4F82A] text-[#09090B]',
    tilePromptsSpark: 'bg-[#09090B]/30',
    tilePromptsSparkPeak: 'bg-[#09090B]',
    tileStreak: 'bg-[#FF4D94] text-[#09090B]',
    tileStreakPillOn: 'bg-[#09090B]',
    tileStreakPillOff: 'bg-[#09090B]/20',
    tileMonth: 'bg-[#C7B8EA] text-[#09090B]',
    tileDay: 'bg-[#FF5C1A] text-[#09090B]',
    tileTopAi: 'bg-[#2E4CFF] text-white',
    barContainer: 'bg-white/10',
    legendText: 'text-zinc-300',
    archetypePill: 'border border-white/20 bg-white/[0.03]',
    archetypeLabel: 'text-zinc-400',
    archetypeValue: 'text-white',
    heatmapBox: 'bg-[#121216] border border-white/10',
    heatmapDots: [
      'bg-white/[0.06]',
      'bg-[#1B4332]',
      'bg-[#2D6A4F]',
      'bg-[#52B788]',
      'bg-[#C4F82A]',
    ],
    footerText: 'text-zinc-500',
    topicPalette: TOPIC_COLORS,
  },
  obsidian: {
    shell: 'bg-[#111114] border-zinc-700/70 text-white',
    shellExtraClass: 'obsidian-grid-bg',
    headerText: 'text-white',
    subText: 'text-zinc-400',
    badgeClass: 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30',
    avatarBg: 'bg-zinc-800 text-emerald-300 border border-zinc-700',
    tilePrompts: 'bg-[#18181D] text-white border border-zinc-700/80',
    tilePromptsSpark: 'bg-emerald-400/30',
    tilePromptsSparkPeak: 'bg-emerald-400',
    tileStreak: 'bg-[#18181D] text-white border border-zinc-700/80',
    tileStreakPillOn: 'bg-emerald-400',
    tileStreakPillOff: 'bg-zinc-700',
    tileMonth: 'bg-[#18181D] text-white border border-zinc-700/80',
    tileDay: 'bg-[#18181D] text-white border border-zinc-700/80',
    tileTopAi: 'bg-emerald-400 text-[#09090B]',
    barContainer: 'bg-zinc-800',
    legendText: 'text-zinc-300',
    archetypePill: 'border border-zinc-700 bg-[#18181D]',
    archetypeLabel: 'text-zinc-400',
    archetypeValue: 'text-emerald-300',
    heatmapBox: 'bg-[#151519] border border-zinc-800',
    heatmapDots: [
      'bg-zinc-800',
      'bg-emerald-950',
      'bg-emerald-700',
      'bg-emerald-500',
      'bg-emerald-300',
    ],
    footerText: 'text-zinc-500',
    topicPalette: ['#34D399', '#A7F3D0', '#6EE7B7', '#10B981', '#D1FAE5'],
  },
  paper: {
    shell: 'bg-[#F4F3EE] border-2 border-[#09090B] text-[#09090B]',
    shellExtraClass: '',
    headerText: 'text-[#09090B]',
    subText: 'text-zinc-600',
    badgeClass: 'bg-[#09090B] text-[#C4F82A]',
    avatarBg: 'bg-[#09090B] text-[#F4F3EE]',
    tilePrompts: 'bg-[#FFFFFF] text-[#09090B] border-[1.5px] border-[#09090B]',
    tilePromptsSpark: 'bg-[#09090B]/20',
    tilePromptsSparkPeak: 'bg-[#09090B]',
    tileStreak: 'bg-[#09090B] text-[#F4F3EE]',
    tileStreakPillOn: 'bg-[#C4F82A]',
    tileStreakPillOff: 'bg-white/20',
    tileMonth: 'bg-[#FFFFFF] text-[#09090B] border-[1.5px] border-[#09090B]',
    tileDay: 'bg-[#FFFFFF] text-[#09090B] border-[1.5px] border-[#09090B]',
    tileTopAi: 'bg-[#2E4CFF] text-white border-[1.5px] border-[#09090B]',
    barContainer: 'bg-black/10',
    legendText: 'text-zinc-700',
    archetypePill: 'border-[1.5px] border-[#09090B] bg-white',
    archetypeLabel: 'text-zinc-500',
    archetypeValue: 'text-[#09090B]',
    heatmapBox: 'bg-white border-[1.5px] border-[#09090B]',
    heatmapDots: [
      'bg-zinc-200',
      'bg-zinc-400',
      'bg-zinc-600',
      'bg-zinc-800',
      'bg-[#09090B]',
    ],
    footerText: 'text-zinc-600',
    topicPalette: ['#09090B', '#2E4CFF', '#FF5C1A', '#FF4D94', '#71717A'],
  },
  cyber: {
    shell: 'bg-[#071A0E] border border-[#39FF88]/35 text-[#E8FFF0]',
    shellExtraClass: 'cyber-grid-bg',
    headerText: 'text-[#E8FFF0]',
    subText: 'text-[#7AE8A8]/80',
    badgeClass: 'bg-[#39FF88]/15 text-[#39FF88] border border-[#39FF88]/40',
    avatarBg: 'bg-[#39FF88] text-[#041209]',
    tilePrompts: 'bg-[#0C2917] text-[#39FF88] border border-[#39FF88]/30',
    tilePromptsSpark: 'bg-[#39FF88]/25',
    tilePromptsSparkPeak: 'bg-[#39FF88]',
    tileStreak: 'bg-[#39FF88] text-[#041209]',
    tileStreakPillOn: 'bg-[#041209]',
    tileStreakPillOff: 'bg-[#041209]/25',
    tileMonth: 'bg-[#0C2917] text-[#E8FFF0] border border-[#39FF88]/25',
    tileDay: 'bg-[#0C2917] text-[#E8FFF0] border border-[#39FF88]/25',
    tileTopAi: 'bg-[#123D22] text-[#39FF88] border border-[#39FF88]/45',
    barContainer: 'bg-[#0C2917]',
    legendText: 'text-[#A7F5C6]',
    archetypePill: 'border border-[#39FF88]/35 bg-[#0C2917]',
    archetypeLabel: 'text-[#7AE8A8]/75',
    archetypeValue: 'text-[#39FF88]',
    heatmapBox: 'bg-[#0A2213] border border-[#39FF88]/25',
    heatmapDots: [
      'bg-[#11331E]',
      'bg-[#165930]',
      'bg-[#1E8747]',
      'bg-[#29C265]',
      'bg-[#39FF88]',
    ],
    footerText: 'text-[#7AE8A8]/65',
    topicPalette: ['#39FF88', '#10B981', '#86EFAC', '#22D3EE', '#A3E635'],
  },
};

export function BentoCard({
  stats,
  theme,
  avatarUrl,
  cardId = 'wrapped-bento-card',
}: BentoCardProps) {
  const t = THEME_STYLES[theme];
  const maxMonthly = Math.max(1, ...stats.monthlyCounts);
  const peakMonthIdx = stats.monthlyCounts.indexOf(maxMonthly);
  const topAiLabel = stats.providerBreakdown[0]?.label || 'Gemini';
  const streakPillsFilled = Math.min(7, Math.max(1, Math.round(stats.longestStreak / 5)));
  const heatmap = buildHeatmapMatrix(stats, 18, 6);
  const displayTopics = stats.topTopics.slice(0, 4);
  const topicTotalPct = displayTopics.reduce((sum, item) => sum + item.percentage, 0) || 100;

  return (
    <div
      id={cardId}
      data-testid="bento-card"
      data-theme={theme}
      className={`relative w-full aspect-[9/16] rounded-[28px] border p-5 flex flex-col justify-between overflow-hidden select-none shadow-2xl ${t.shell} ${t.shellExtraClass}`}
    >
      {/* Header: Avatar, Period, Handle & Percentile */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${stats.handle} avatar`}
              className="w-11 h-11 rounded-2xl object-cover shrink-0 border border-white/15"
            />
          ) : (
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-extrabold text-base tracking-tight shrink-0 ${t.avatarBg}`}
            >
              {getMonogram(stats.handle)}
            </div>
          )}
          <div className="min-w-0">
            <div className={`font-display font-extrabold text-[17px] leading-tight tracking-tight ${t.headerText}`}>
              {stats.periodLabel === 'All-Time' ? 'My All-Time' : `My ${stats.periodLabel}`}
            </div>
            <div className={`font-mono text-xs truncate ${t.subText}`}>{stats.handle}</div>
          </div>
        </div>
        <span
          className={`font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${t.badgeClass}`}
        >
          {stats.percentileBadge}
        </span>
      </div>

      {/* Row 1: 2 Primary Bento Tiles (Prompts + Streak) */}
      <div className="grid grid-cols-2 gap-2.5 mt-3">
        {/* Prompts Tile */}
        <div className={`rounded-2xl p-3.5 flex flex-col justify-between min-h-[126px] ${t.tilePrompts}`}>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-75">
            Prompts
          </div>
          <div className="font-display font-extrabold text-[34px] leading-none tracking-tight tabular-nums my-1.5">
            {stats.totalPrompts.toLocaleString('en-US')}
          </div>
          {/* 12-month mini sparkline */}
          <div className="flex items-end gap-[3px] h-7 pt-1" aria-hidden="true">
            {stats.monthlyCounts.map((val, idx) => {
              const pct = Math.max(16, Math.round((val / maxMonthly) * 100));
              const isPeak = idx === peakMonthIdx;
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-[2px] ${isPeak ? t.tilePromptsSparkPeak : t.tilePromptsSpark}`}
                  style={{ height: `${pct}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* Streak Tile */}
        <div className={`rounded-2xl p-3.5 flex flex-col justify-between min-h-[126px] ${t.tileStreak}`}>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-75">
            Streak
          </div>
          <div className="my-1">
            <div className="font-display font-extrabold text-[34px] leading-none tracking-tight tabular-nums">
              {stats.longestStreak}
            </div>
            <div className="text-[11px] font-semibold opacity-80 mt-0.5 leading-tight">
              days in a row
            </div>
          </div>
          {/* 7-pill streak bar */}
          <div className="flex items-center gap-1 pt-1" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, idx) => (
              <span
                key={idx}
                className={`h-2 flex-1 rounded-full ${
                  idx < streakPillsFilled ? t.tileStreakPillOn : t.tileStreakPillOff
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: 3 Secondary Bento Tiles (Best Month, Best Day, Top AI) */}
      <div className="grid grid-cols-3 gap-2.5 mt-2.5">
        <div className={`rounded-2xl px-2.5 py-3 flex flex-col justify-between min-h-[82px] ${t.tileMonth}`}>
          <div className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] opacity-75 whitespace-nowrap">
            Best Month
          </div>
          <div className="font-display font-extrabold text-[13.5px] leading-tight tracking-tight mt-2">
            {stats.bestMonth}
          </div>
        </div>

        <div className={`rounded-2xl px-2.5 py-3 flex flex-col justify-between min-h-[82px] ${t.tileDay}`}>
          <div className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] opacity-75 whitespace-nowrap">
            Best Day
          </div>
          <div className="font-display font-extrabold text-[22px] leading-none tracking-tight mt-2">
            {stats.bestDayOfWeek}
          </div>
        </div>

        <div className={`rounded-2xl px-2.5 py-3 flex flex-col justify-between min-h-[82px] ${t.tileTopAi}`}>
          <div className="flex items-center justify-between gap-1">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] opacity-85 whitespace-nowrap">
              Top AI
            </span>
            <Sparkles className="w-3 h-3 opacity-90 shrink-0" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-[15px] leading-tight tracking-tight truncate mt-2">
            {topAiLabel}
          </div>
        </div>
      </div>

      {/* Topics / Languages Segmented Bar */}
      <div className="mt-3">
        <div className={`h-2.5 w-full rounded-full overflow-hidden flex gap-[2px] ${t.barContainer}`}>
          {displayTopics.map((topic, idx) => (
            <div
              key={topic.name}
              style={{
                width: `${(topic.percentage / topicTotalPct) * 100}%`,
                backgroundColor: t.topicPalette[idx % t.topicPalette.length],
              }}
              className="h-full first:rounded-l-full last:rounded-r-full"
            />
          ))}
        </div>
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] font-mono ${t.legendText}`}>
          {displayTopics.map((topic, idx) => (
            <div key={topic.name} className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: t.topicPalette[idx % t.topicPalette.length] }}
              />
              <span className="truncate max-w-[92px]">{topic.name}</span>
              <span className="opacity-70 tabular-nums">{topic.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Archetype Pill Bar */}
      <div
        className={`mt-3 rounded-full px-4 py-2.5 flex items-center justify-between gap-2 ${t.archetypePill}`}
      >
        <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${t.archetypeLabel}`}>
          Archetype
        </span>
        <span className={`font-display font-extrabold text-sm tracking-tight truncate ${t.archetypeValue}`}>
          {stats.archetype}
        </span>
      </div>

      {/* Contribution Heatmap Matrix */}
      <div className={`mt-3 rounded-2xl p-3 ${t.heatmapBox}`}>
        <div className="grid grid-cols-18 gap-[4px]" aria-hidden="true">
          {heatmap.map((level, idx) => (
            <span
              key={idx}
              className={`aspect-square rounded-[2px] ${t.heatmapDots[level] || t.heatmapDots[0]}`}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className={`mt-3 pt-1 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase ${t.footerText}`}>
        <span>ai-wrapped.app</span>
        <span>WRAPPED {stats.periodLabel === 'All-Time' ? '2026' : stats.periodLabel}</span>
      </div>
    </div>
  );
}
