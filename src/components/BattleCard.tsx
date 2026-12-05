import { Crown, Sparkles, Swords } from 'lucide-react';
import type { BattleReport } from '../lib/battleEngine';
import { getMonogram, getWatermarkHost } from '../lib/wrappedHelpers';

interface BattleCardProps {
  report: BattleReport;
  leftAvatarUrl?: string | null;
  cardId?: string;
}

export function BattleCard({
  report,
  leftAvatarUrl = null,
  cardId = 'wrapped-battle-card',
}: BattleCardProps) {
  const { left, right, metrics } = report;
  const hostLabel = getWatermarkHost();

  return (
    <div
      id={cardId}
      data-testid="battle-card"
      className="relative w-full aspect-[9/16] rounded-[28px] border border-white/15 bg-[#0B0D12] text-white p-5 flex flex-col justify-between overflow-hidden select-none shadow-2xl"
    >
      {/* Top Banner */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFB800]">
          <Swords className="w-3.5 h-3.5" aria-hidden="true" />
          <span>2026 AI SHOWDOWN</span>
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/12 text-slate-300">
          VS MODE
        </span>
      </div>

      {/* Split-Screen Contender Header */}
      <div className="grid grid-cols-11 items-center gap-1.5 mt-2.5">
        {/* Left Player (Solar Amber) */}
        <div className="col-span-5 rounded-2xl bg-[#13161F] border border-[#FFB800]/35 p-2.5 flex flex-col items-center text-center min-w-0">
          <div className="relative">
            {leftAvatarUrl ? (
              <img
                src={leftAvatarUrl}
                alt={`${left.handle} avatar`}
                className="w-10 h-10 rounded-xl object-cover border border-[#FFB800]/50"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#FFB800] text-[#0B0D12] font-display font-extrabold text-sm flex items-center justify-center">
                {getMonogram(left.handle)}
              </div>
            )}
            {report.winnerSide === 'left' && (
              <span
                aria-label="Winner"
                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#FFB800] text-[#0B0D12] flex items-center justify-center shadow"
              >
                <Crown className="w-3 h-3" aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="font-display font-extrabold text-xs text-white truncate w-full mt-1.5">
            {left.handle}
          </div>
          <div className="font-mono text-[9px] text-[#FFB800] truncate w-full mt-0.5">
            {left.archetype}
          </div>
        </div>

        {/* Center VS Badge */}
        <div className="col-span-1 flex items-center justify-center">
          <span className="font-display font-extrabold text-[11px] tracking-wider text-slate-400">
            VS
          </span>
        </div>

        {/* Right Player (Glacier Cyan) */}
        <div className="col-span-5 rounded-2xl bg-[#13161F] border border-[#38E4FF]/35 p-2.5 flex flex-col items-center text-center min-w-0">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-[#38E4FF] text-[#0B0D12] font-display font-extrabold text-sm flex items-center justify-center">
              {getMonogram(right.handle)}
            </div>
            {report.winnerSide === 'right' && (
              <span
                aria-label="Winner"
                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#38E4FF] text-[#0B0D12] flex items-center justify-center shadow"
              >
                <Crown className="w-3 h-3" aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="font-display font-extrabold text-xs text-white truncate w-full mt-1.5">
            {right.handle}
          </div>
          <div className="font-mono text-[9px] text-[#38E4FF] truncate w-full mt-0.5">
            {right.archetype}
          </div>
        </div>
      </div>

      {/* Head-to-Head Metric Bars */}
      <div className="mt-2.5 space-y-2">
        {metrics.map((row) => {
          const total = Math.max(1, row.leftValue + row.rightValue);
          const leftPct = Math.max(14, Math.min(86, Math.round((row.leftValue / total) * 100)));
          const rightPct = 100 - leftPct;
          return (
            <div
              key={row.id}
              className="rounded-xl bg-[#13161F] border border-white/8 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-display font-extrabold tabular-nums ${
                    row.winner === 'left' ? 'text-[#FFB800]' : 'text-white/85'
                  }`}
                >
                  {row.leftDisplay}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  {row.label}
                </span>
                <span
                  className={`font-display font-extrabold tabular-nums ${
                    row.winner === 'right' ? 'text-[#38E4FF]' : 'text-white/85'
                  }`}
                >
                  {row.rightDisplay}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden flex gap-[2px] bg-white/10">
                <div
                  style={{ width: `${leftPct}%` }}
                  className={`h-full rounded-l-full ${
                    row.winner === 'left' ? 'bg-[#FFB800]' : 'bg-[#FFB800]/55'
                  }`}
                />
                <div
                  style={{ width: `${rightPct}%` }}
                  className={`h-full rounded-r-full ${
                    row.winner === 'right' ? 'bg-[#38E4FF]' : 'bg-[#38E4FF]/55'
                  }`}
                />
              </div>
            </div>
          );
        })}

        {/* Top AI Row */}
        <div className="rounded-xl bg-[#13161F] border border-white/8 px-3 py-2 flex items-center justify-between gap-2">
          <span className="font-display font-bold text-xs text-[#FFB800] truncate">
            {report.leftTopAi}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 shrink-0 inline-flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
            Top AI
          </span>
          <span className="font-display font-bold text-xs text-[#38E4FF] truncate text-right">
            {report.rightTopAi}
          </span>
        </div>
      </div>

      {/* Vibe Compatibility Highlight Tile */}
      <div className="mt-2.5 rounded-2xl bg-[#FFB800] text-[#0B0D12] px-4 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-75">
            Vibe Compatibility
          </span>
          <span className="font-display font-extrabold text-2xl leading-none tabular-nums">
            {report.compatibilityScore}%
          </span>
        </div>
        <div className="font-display font-extrabold text-sm leading-tight mt-1">
          {report.compatibilityTitle}
        </div>
      </div>

      {/* Winner Verdict Banner */}
      <div className="mt-2 rounded-2xl bg-[#3D45FF] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] opacity-80">
            Verdict
          </div>
          <div className="font-display font-extrabold text-sm leading-tight truncate">
            {report.verdictHeadline}
          </div>
        </div>
        <Crown className="w-5 h-5 text-[#FFB800] shrink-0" aria-hidden="true" />
      </div>

      {/* Strict Single-Line Footer Watermark */}
      <div className="mt-2 pt-1 flex items-center justify-between gap-3 font-mono text-[9.5px] tracking-[0.1em] uppercase whitespace-nowrap text-slate-500">
        <span className="truncate min-w-0">{hostLabel}</span>
        <span className="shrink-0 whitespace-nowrap">BATTLE 2026</span>
      </div>
    </div>
  );
}
