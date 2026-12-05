import type { AIProvider, WrappedStats } from './aiParser';

export type BentoThemeId = 'solar' | 'graphite' | 'editorial' | 'infrared';

export interface ThemeOption {
  id: BentoThemeId;
  label: string;
  swatchBg: string;
  swatchAccent: string;
}

export const BENTO_THEMES: ThemeOption[] = [
  { id: 'solar', label: 'Solar Studio', swatchBg: '#0B0D12', swatchAccent: '#FFB800' },
  { id: 'graphite', label: 'Graphite Ice', swatchBg: '#11141C', swatchAccent: '#38E4FF' },
  { id: 'editorial', label: 'Warm Editorial', swatchBg: '#F6F2E9', swatchAccent: '#0B0D12' },
  { id: 'infrared', label: 'Infrared Noir', swatchBg: '#170B0D', swatchAccent: '#FF6B4A' },
];

export const PROVIDER_META: Record<
  AIProvider,
  { name: string; color: string; textColor: string; roleTitle: string }
> = {
  gemini: {
    name: 'Gemini',
    color: '#38E4FF',
    textColor: '#0B0D12',
    roleTitle: 'The Deep Researcher',
  },
  claude: {
    name: 'Claude',
    color: '#FF6B4A',
    textColor: '#0B0D12',
    roleTitle: 'The Heavy Builder',
  },
  chatgpt: {
    name: 'ChatGPT',
    color: '#FFB800',
    textColor: '#0B0D12',
    roleTitle: 'The Quick Fixer',
  },
  cursor: {
    name: 'Cursor',
    color: '#3D45FF',
    textColor: '#FFFFFF',
    roleTitle: 'The IDE Co-Pilot',
  },
  perplexity: {
    name: 'Perplexity',
    color: '#2DD4BF',
    textColor: '#0B0D12',
    roleTitle: 'The Fact Hunter',
  },
  deepseek: {
    name: 'DeepSeek',
    color: '#60A5FA',
    textColor: '#0B0D12',
    roleTitle: 'The Reasoning Engine',
  },
  grok: {
    name: 'Grok',
    color: '#EAE3D2',
    textColor: '#0B0D12',
    roleTitle: 'The Live Pulse',
  },
};

export const TOPIC_COLORS = ['#FFB800', '#38E4FF', '#FF6B4A', '#3D45FF', '#EAE3D2'];

export function formatHourLabel(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  if (normalized === 0) return '12:00 AM';
  if (normalized === 12) return '12:00 PM';
  return normalized < 12 ? `${normalized}:00 AM` : `${normalized - 12}:00 PM`;
}

export function formatShortHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

export function formatCompactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString('en-US');
}

export function computeNovelEquivalent(totalUserWords: number, totalAiWords: number): string {
  const totalWords = totalUserWords + totalAiWords;
  const novels = Math.max(0.1, totalWords / 70_000);
  if (novels >= 10) return `${Math.round(novels).toLocaleString('en-US')} full-length novels`;
  return `${novels.toFixed(1)} full-length novels`;
}

export function getPromptStyleClassification(avgPromptWords: number): {
  title: string;
  caption: string;
} {
  if (avgPromptWords < 18) {
    return {
      title: 'One-Line Sniper',
      caption: 'Zero fluff. Rapid-fire commands straight to the point.',
    };
  }
  if (avgPromptWords <= 42) {
    return {
      title: 'Precision Tactician',
      caption: 'Tight specs, sharp constraints, minimal wasted tokens.',
    };
  }
  return {
    title: 'Context Novelist',
    caption: 'Rich specs, full edge cases, and architectural essays.',
  };
}

export function getCircadianRoast(peakHour: number, nightOwlPercentage: number): string {
  if (nightOwlPercentage >= 24 || (peakHour >= 0 && peakHour <= 4)) {
    return `${nightOwlPercentage}% of your prompts fired between midnight and 4 AM. Sleep was optional in 2026.`;
  }
  if (peakHour >= 5 && peakHour <= 9) {
    return `You peaked at ${formatHourLabel(peakHour)} before everyone else opened Slack. Unreasonably disciplined.`;
  }
  if (peakHour >= 21) {
    return `After-hours builder energy: ${nightOwlPercentage}% late-night sessions with peak flow at ${formatHourLabel(peakHour)}.`;
  }
  return `Peak output locked in at ${formatHourLabel(peakHour)} — ${nightOwlPercentage}% late-night overtime when deadlines hit.`;
}

export function getMonogram(handle: string): string {
  const stripped = handle.replace(/^@+/, '').trim();
  if (!stripped) return 'AI';
  const parts = stripped.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return stripped.slice(0, 2).toUpperCase();
}

export function getWatermarkHost(): string {
  if (typeof window === 'undefined') return 'ai-wrapped.vercel.app';
  const host = (window.location.host || '').trim();
  if (
    !host ||
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.length > 36
  ) {
    return 'ai-wrapped.vercel.app';
  }
  return host;
}

/**
 * Generates an array of intensity levels (0..4) for a crisp 18-column x 6-row (108-cell)
 * contribution dot matrix. Uses real dailyActivityMap when available, and deterministically
 * reconstructs a faithful proportional matrix from monthlyCounts for compact ?d= share URLs.
 */
export function buildHeatmapMatrix(stats: WrappedStats, cols = 18, rows = 6): number[] {
  const totalCells = cols * rows;
  const entries = Object.entries(stats.dailyActivityMap || {});

  if (entries.length >= 10) {
    const year = stats.periodLabel === 'All-Time' ? 2026 : Number(stats.periodLabel) || 2026;
    const startMs = Date.UTC(year, 0, 1);
    const endMs = Date.UTC(year, 11, 31);
    const spanMs = Math.max(1, endMs - startMs);
    const buckets = Array(totalCells).fill(0);

    for (const [dayKey, count] of entries) {
      const ts = Date.parse(dayKey);
      if (Number.isNaN(ts)) continue;
      const ratio = Math.min(0.999, Math.max(0, (ts - startMs) / spanMs));
      const idx = Math.floor(ratio * totalCells);
      buckets[idx] += count;
    }

    const maxBucket = Math.max(1, ...buckets);
    return buckets.map((val) => {
      if (val <= 0) return 0;
      const ratio = val / maxBucket;
      if (ratio >= 0.72) return 4;
      if (ratio >= 0.45) return 3;
      if (ratio >= 0.2) return 2;
      return 1;
    });
  }

  // Deterministic fallback from monthlyCounts (e.g., compact shared ?d= links)
  const monthly = stats.monthlyCounts.length === 12 ? stats.monthlyCounts : Array(12).fill(10);
  const maxMonth = Math.max(1, ...monthly);
  const cells: number[] = [];

  for (let i = 0; i < totalCells; i++) {
    const monthIdx = Math.min(11, Math.floor((i / totalCells) * 12));
    const baseRatio = monthly[monthIdx] / maxMonth;
    // Deterministic hash pattern per cell so matrix looks organically rhythmic
    const hash = Math.sin((i + 1) * 12.9898 + (stats.totalPrompts || 7) * 0.13) * 43758.5453;
    const frac = hash - Math.floor(hash);
    const combined = baseRatio * 0.72 + frac * 0.42;
    if (monthly[monthIdx] === 0 || combined < 0.24) cells.push(0);
    else if (combined < 0.46) cells.push(1);
    else if (combined < 0.68) cells.push(2);
    else if (combined < 0.88) cells.push(3);
    else cells.push(4);
  }

  return cells;
}
