import { Sparkles } from 'lucide-react';
import type { WrappedStats } from '../lib/aiParser';
import {
  type BentoThemeId,
  TOPIC_COLORS,
  buildHeatmapMatrix,
  getMonogram,
  getWatermarkHost,
} from '../lib/wrappedHelpers';

export type CardExportFormat = 'story' | 'feed';

interface BentoCardProps {
  stats: WrappedStats;
  theme: BentoThemeId;
  avatarUrl: string | null;
  cardId?: string;
  format?: CardExportFormat;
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
  solar: {
    shell: 'bg-[#0B0D12] border-white/15 text-white',
    shellExtraClass: '',
    headerText: 'text-white',
    subText: 'text-slate-400',
    badgeClass: 'bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/35',
    avatarBg: 'bg-[#FFB800] text-[#0B0D12]',
    tilePrompts: 'bg-[#FFB800] text-[#0B0D12]',
    tilePromptsSpark: 'bg-[#0B0D12]/28',
    tilePromptsSparkPeak: 'bg-[#0B0D12]',
    tileStreak: 'bg-[#FF6B4A] text-[#0B0D12]',
    tileStreakPillOn: 'bg-[#0B0D12]',
    tileStreakPillOff: 'bg-[#0B0D12]/22',
    tileMonth: 'bg-[#38E4FF] text-[#0B0D12]',
    tileDay: 'bg-[#EAE3D2] text-[#0B0D12]',
    tileTopAi: 'bg-[#3D45FF] text-white',
    barContainer: 'bg-white/10',
    legendText: 'text-slate-300',
    archetypePill: 'border border-white/20 bg-white/[0.03]',
    archetypeLabel: 'text-slate-400',
    archetypeValue: 'text-white',
    heatmapBox: 'bg-[#13161F] border border-white/10',
    heatmapDots: [
      'bg-white/[0.06]',
      'bg-[#4A3200]',
      'bg-[#8A5F00]',
      'bg-[#CC8E00]',
      'bg-[#FFB800]',
    ],
    footerText: 'text-slate-500',
    topicPalette: TOPIC_COLORS,
  },
  graphite: {
    shell: 'bg-[#11141C] border-[#38E4FF]/25 text-white',
    shellExtraClass: 'graphite-grid-bg',
    headerText: 'text-white',
    subText: 'text-slate-400',
    badgeClass: 'bg-[#38E4FF]/15 text-[#38E4FF] border border-[#38E4FF]/35',
    avatarBg: 'bg-[#191E2A] text-[#38E4FF] border border-[#38E4FF]/35',
    tilePrompts: 'bg-[#171B26] text-white border border-slate-700/80',
    tilePromptsSpark: 'bg-[#38E4FF]/25',
    tilePromptsSparkPeak: 'bg-[#38E4FF]',
    tileStreak: 'bg-[#171B26] text-white border border-slate-700/80',
    tileStreakPillOn: 'bg-[#38E4FF]',
    tileStreakPillOff: 'bg-slate-700',
    tileMonth: 'bg-[#171B26] text-white border border-slate-700/80',
    tileDay: 'bg-[#171B26] text-white border border-slate-700/80',
    tileTopAi: 'bg-[#38E4FF] text-[#0B0D12]',
    barContainer: 'bg-slate-800',
    legendText: 'text-slate-300',
    archetypePill: 'border border-slate-700 bg-[#171B26]',
    archetypeLabel: 'text-slate-400',
    archetypeValue: 'text-[#38E4FF]',
    heatmapBox: 'bg-[#151923] border border-slate-800',
    heatmapDots: [
      'bg-slate-800',
      'bg-[#0D3847]',
      'bg-[#136580]',
      'bg-[#1EA8CC]',
      'bg-[#38E4FF]',
    ],
    footerText: 'text-slate-500',
    topicPalette: ['#38E4FF', '#93C5FD', '#FFB800', '#60A5FA', '#E2E8F0'],
  },
  editorial: {
    shell: 'bg-[#F6F2E9] border-2 border-[#0B0D12] text-[#0B0D12]',
    shellExtraClass: '',
    headerText: 'text-[#0B0D12]',
    subText: 'text-stone-600',
    badgeClass: 'bg-[#0B0D12] text-[#FFB800]',
    avatarBg: 'bg-[#0B0D12] text-[#F6F2E9]',
    tilePrompts: 'bg-[#FFFFFF] text-[#0B0D12] border-[1.5px] border-[#0B0D12]',
    tilePromptsSpark: 'bg-[#0B0D12]/20',
    tilePromptsSparkPeak: 'bg-[#0B0D12]',
    tileStreak: 'bg-[#0B0D12] text-[#F6F2E9]',
    tileStreakPillOn: 'bg-[#FFB800]',
    tileStreakPillOff: 'bg-white/20',
    tileMonth: 'bg-[#FFFFFF] text-[#0B0D12] border-[1.5px] border-[#0B0D12]',
    tileDay: 'bg-[#FFB800] text-[#0B0D12] border-[1.5px] border-[#0B0D12]',
    tileTopAi: 'bg-[#3D45FF] text-white border-[1.5px] border-[#0B0D12]',
    barContainer: 'bg-black/10',
    legendText: 'text-stone-700',
    archetypePill: 'border-[1.5px] border-[#0B0D12] bg-white',
    archetypeLabel: 'text-stone-500',
    archetypeValue: 'text-[#0B0D12]',
    heatmapBox: 'bg-white border-[1.5px] border-[#0B0D12]',
    heatmapDots: [
      'bg-stone-200',
      'bg-amber-200',
      'bg-amber-400',
      'bg-[#FF6B4A]',
      'bg-[#0B0D12]',
    ],
    footerText: 'text-stone-600',
    topicPalette: ['#0B0D12', '#FF6B4A', '#3D45FF', '#D99B00', '#78716C'],
  },
  infrared: {
    shell: 'bg-[#170B0D] border border-[#FF6B4A]/35 text-[#FFF2EE]',
    shellExtraClass: 'infrared-grid-bg',
    headerText: 'text-[#FFF2EE]',
    subText: 'text-[#FFAD99]/75',
    badgeClass: 'bg-[#FF6B4A]/15 text-[#FF6B4A] border border-[#FF6B4A]/40',
    avatarBg: 'bg-[#FF6B4A] text-[#170B0D]',
    tilePrompts: 'bg-[#251115] text-[#FFB800] border border-[#FF6B4A]/30',
    tilePromptsSpark: 'bg-[#FFB800]/25',
    tilePromptsSparkPeak: 'bg-[#FFB800]',
    tileStreak: 'bg-[#FF6B4A] text-[#170B0D]',
    tileStreakPillOn: 'bg-[#170B0D]',
    tileStreakPillOff: 'bg-[#170B0D]/25',
    tileMonth: 'bg-[#251115] text-[#FFF2EE] border border-[#FF6B4A]/25',
    tileDay: 'bg-[#251115] text-[#FFF2EE] border border-[#FF6B4A]/25',
    tileTopAi: 'bg-[#36151B] text-[#FF6B4A] border border-[#FF6B4A]/45',
    barContainer: 'bg-[#251115]',
    legendText: 'text-[#FFC4B5]',
    archetypePill: 'border border-[#FF6B4A]/35 bg-[#251115]',
    archetypeLabel: 'text-[#FFAD99]/70',
    archetypeValue: 'text-[#FFB800]',
    heatmapBox: 'bg-[#200E12] border border-[#FF6B4A]/25',
    heatmapDots: [
      'bg-[#33161C]',
      'bg-[#632227]',
      'bg-[#9E3530]',
      'bg-[#D9533B]',
      'bg-[#FFB800]',
    ],
    footerText: 'text-[#FFAD99]/60',
    topicPalette: ['#FF6B4A', '#FFB800', '#FDA4AF', '#FB923C', '#FDE68A'],
  },
};

export function BentoCard({
  stats,
  theme,
  avatarUrl,
  cardId = 'wrapped-bento-card',
  format = 'story',
}: BentoCardProps) {
  const t = THEME_STYLES[theme];
  const maxMonthly = Math.max(1, ...stats.monthlyCounts);
  const peakMonthIdx = stats.monthlyCounts.indexOf(maxMonthly);
  const topAiLabel = stats.providerBreakdown[0]?.label || 'Gemini';
  const streakPillsFilled = Math.min(7, Math.max(1, Math.round(stats.longestStreak / 5)));
  const heatmap = buildHeatmapMatrix(stats, 18, 6);
  const displayTopics = stats.topTopics.slice(0, 4);
  const topicTotalPct = displayTopics.reduce((sum, item) => sum + item.percentage, 0) || 100;
  const hostLabel = getWatermarkHost();
  const periodText = `WRAPPED ${stats.periodLabel === 'All-Time' ? '2026' : stats.periodLabel}`;

  if (format === 'feed') {
    return (
      <div
        id={cardId}
        data-testid="bento-card"
        data-theme={theme}
        data-format="feed"
        className={`relative w-full aspect-[16/9] rounded-[24px] border p-5 flex flex-col justify-between overflow-hidden select-none shadow-2xl ${t.shell} ${t.shellExtraClass}`}
      >
        {/* Top Row: Identity + Percentile */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${stats.handle} avatar`}
                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/15"
              />
            ) : (
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-sm tracking-tight shrink-0 ${t.avatarBg}`}
              >
                {getMonogram(stats.handle)}
              </div>
            )}
            <div className="min-w-0">
              <div className={`font-display font-extrabold text-base leading-tight tracking-tight ${t.headerText}`}>
                {stats.periodLabel === 'All-Time' ? 'My All-Time AI Wrapped' : `My ${stats.periodLabel} AI Wrapped`}
              </div>
              <div className={`font-mono text-xs truncate ${t.subText}`}>{stats.handle}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap ${t.archetypePill} ${t.archetypeValue}`}
            >
              {stats.archetype}
            </span>
            <span
              className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap ${t.badgeClass}`}
            >
              {stats.percentileBadge}
            </span>
          </div>
        </div>

        {/* Middle 2-Column Landscape Bento Grid */}
        <div className="grid grid-cols-12 gap-3 my-2.5 flex-1 min-h-0">
          {/* Left 7 cols: Primary Metrics */}
          <div className="col-span-7 flex flex-col gap-2.5 min-h-0">
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              <div className={`rounded-2xl p-3 flex flex-col justify-between ${t.tilePrompts}`}>
                <div className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] opacity-75">
                  Prompts
                </div>
                <div className="font-display font-extrabold text-3xl leading-none tracking-tight tabular-nums">
                  {stats.totalPrompts.toLocaleString('en-US')}
                </div>
                <div className="flex items-end gap-[2px] h-5" aria-hidden="true">
                  {stats.monthlyCounts.map((val, idx) => {
                    const pct = Math.max(18, Math.round((val / maxMonthly) * 100));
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

              <div className={`rounded-2xl p-3 flex flex-col justify-between ${t.tileStreak}`}>
                <div className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] opacity-75">
                  Streak
                </div>
                <div>
                  <div className="font-display font-extrabold text-3xl leading-none tracking-tight tabular-nums">
                    {stats.longestStreak}
                  </div>
                  <div className="text-[10px] font-semibold opacity-80 mt-0.5">days in a row</div>
                </div>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: 7 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 flex-1 rounded-full ${
                        idx < streakPillsFilled ? t.tileStreakPillOn : t.tileStreakPillOff
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className={`rounded-xl px-2.5 py-2 flex flex-col justify-between ${t.tileMonth}`}>
                <div className="font-mono text-[8px] font-bold uppercase tracking-[0.1em] opacity-75 whitespace-nowrap">
                  Best Month
                </div>
                <div className="font-display font-extrabold text-xs leading-tight mt-1 truncate">
                  {stats.bestMonth}
                </div>
              </div>
              <div className={`rounded-xl px-2.5 py-2 flex flex-col justify-between ${t.tileDay}`}>
                <div className="font-mono text-[8px] font-bold uppercase tracking-[0.1em] opacity-75 whitespace-nowrap">
                  Best Day
                </div>
                <div className="font-display font-extrabold text-base leading-none mt-1">
                  {stats.bestDayOfWeek}
                </div>
              </div>
              <div className={`rounded-xl px-2.5 py-2 flex flex-col justify-between ${t.tileTopAi}`}>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[8px] font-bold uppercase tracking-[0.1em] opacity-85 whitespace-nowrap">
                    Top AI
                  </span>
                  <Sparkles className="w-2.5 h-2.5 opacity-90 shrink-0" aria-hidden="true" />
                </div>
                <div className="font-display font-extrabold text-xs leading-tight mt-1 truncate">
                  {topAiLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Topics + Heatmap */}
          <div className="col-span-5 flex flex-col justify-between gap-2.5 min-h-0">
            <div>
              <div className={`h-2 w-full rounded-full overflow-hidden flex gap-[2px] ${t.barContainer}`}>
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
              <div className={`grid grid-cols-2 gap-x-2 gap-y-1 mt-2 text-[9.5px] font-mono ${t.legendText}`}>
                {displayTopics.map((topic, idx) => (
                  <div key={topic.name} className="flex items-center gap-1 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.topicPalette[idx % t.topicPalette.length] }}
                    />
                    <span className="truncate flex-1 min-w-0">{topic.name}</span>
                    <span className="opacity-70 tabular-nums shrink-0">{topic.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl p-2.5 ${t.heatmapBox}`}>
              <div className="grid grid-cols-18 gap-[3px]" aria-hidden="true">
                {heatmap.map((level, idx) => (
                  <span
                    key={idx}
                    className={`aspect-square rounded-[2px] ${t.heatmapDots[level] || t.heatmapDots[0]}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Strict Single-Line Footer */}
        <div className={`pt-1 flex items-center justify-between gap-3 font-mono text-[9.5px] tracking-[0.1em] uppercase whitespace-nowrap ${t.footerText}`}>
          <span className="truncate min-w-0">{hostLabel}</span>
          <span className="shrink-0 whitespace-nowrap">{periodText}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      id={cardId}
      data-testid="bento-card"
      data-theme={theme}
      data-format="story"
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
        <div className={`grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2 text-[10px] font-mono ${t.legendText}`}>
          {displayTopics.map((topic, idx) => (
            <div key={topic.name} className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: t.topicPalette[idx % t.topicPalette.length] }}
              />
              <span className="truncate flex-1 min-w-0">{topic.name}</span>
              <span className="opacity-70 tabular-nums shrink-0">{topic.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Archetype Pill Bar */}
      <div
        className={`mt-3 rounded-full px-4 py-2.5 flex items-center justify-between gap-2 ${t.archetypePill}`}
      >
        <span className={`font-mono text-[10px] uppercase tracking-[0.14em] shrink-0 ${t.archetypeLabel}`}>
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

      {/* Strict Single-Line Footer */}
      <div className={`mt-3 pt-1 flex items-center justify-between gap-3 font-mono text-[9.5px] tracking-[0.1em] uppercase whitespace-nowrap ${t.footerText}`}>
        <span className="truncate min-w-0">{hostLabel}</span>
        <span className="shrink-0 whitespace-nowrap">{periodText}</span>
      </div>
    </div>
  );
}
