import { Resvg } from '@resvg/resvg-js';
import type { WrappedStats } from '../lib/aiParser';
import { computeBattleReport } from '../lib/battleEngine';

export function escapeXml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateText(text: string, maxLen: number): string {
  const clean = String(text || '').trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

export function buildWrappedOgSvg(stats: WrappedStats, hostLabel = 'ai-wrapped.vercel.app'): string {
  const handle = escapeXml(truncateText(stats.handle || '@ai-builder', 24));
  const prompts = escapeXml((stats.totalPrompts || 0).toLocaleString('en-US'));
  const streakNum = escapeXml(String(stats.longestStreak || 0));
  const topAi = escapeXml(truncateText(stats.providerBreakdown?.[0]?.label || 'Gemini', 14));
  const archetype = escapeXml(truncateText(stats.archetype || 'Prompt Architect', 22));
  const badge = escapeXml(truncateText(stats.percentileBadge || 'Top 10%', 12));
  const bestMonth = escapeXml(truncateText(stats.bestMonth || 'September', 12));
  const host = escapeXml(truncateText(hostLabel, 32).toUpperCase());
  const topics = (stats.topTopics || []).slice(0, 3).map((t) => `${t.name} ${t.percentage}%`);
  const topicsLine = escapeXml(truncateText(topics.join('  ·  ') || 'AI Prompts', 76));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0D12" />
      <stop offset="100%" stop-color="#131722" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bgGrad)" />
  <rect x="28" y="28" width="1144" height="574" rx="34" fill="#0B0D12" stroke="#262C3A" stroke-width="2" />

  <!-- Top Header -->
  <circle cx="88" cy="96" r="10" fill="#FFB800" />
  <text x="112" y="105" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="28" font-weight="700">AI WRAPPED 2026</text>
  <text x="112" y="142" fill="#94A3B8" font-family="DejaVu Sans Mono, monospace" font-size="22">${handle}</text>

  <!-- Percentile Pill -->
  <rect x="964" y="72" width="160" height="48" rx="24" fill="#2A220A" stroke="#FFB800" stroke-width="2" />
  <text x="1044" y="104" text-anchor="middle" fill="#FFB800" font-family="DejaVu Sans Mono, monospace" font-size="20" font-weight="700">${badge}</text>

  <!-- Tile 1: Prompts (Solar Amber) -->
  <rect x="74" y="180" width="335" height="225" rx="28" fill="#FFB800" />
  <text x="104" y="224" fill="#0B0D12" opacity="0.78" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">TOTAL PROMPTS</text>
  <text x="104" y="318" fill="#0B0D12" font-family="DejaVu Sans, Arial, sans-serif" font-size="70" font-weight="800">${prompts}</text>
  <text x="104" y="374" fill="#0B0D12" opacity="0.82" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">BEST MONTH: ${bestMonth}</text>

  <!-- Tile 2: Streak (Signal Coral) -->
  <rect x="432" y="180" width="335" height="225" rx="28" fill="#FF6B4A" />
  <text x="462" y="224" fill="#0B0D12" opacity="0.78" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">LONGEST STREAK</text>
  <text x="462" y="318" fill="#0B0D12" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="800">${streakNum}<tspan font-size="30" font-weight="700"> days</tspan></text>
  <text x="462" y="374" fill="#0B0D12" opacity="0.82" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">NIGHT OWL: ${stats.nightOwlPercentage || 0}%</text>

  <!-- Tile 3: Top AI (Electric Indigo) + Archetype (Glacier Cyan) -->
  <rect x="790" y="180" width="335" height="104" rx="24" fill="#3D45FF" />
  <text x="820" y="218" fill="#E0E7FF" font-family="DejaVu Sans Mono, monospace" font-size="16" font-weight="700">TOP AI MODEL</text>
  <text x="820" y="264" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="38" font-weight="800">${topAi}</text>

  <rect x="790" y="301" width="335" height="104" rx="24" fill="#38E4FF" />
  <text x="820" y="339" fill="#0B0D12" opacity="0.75" font-family="DejaVu Sans Mono, monospace" font-size="16" font-weight="700">ARCHETYPE</text>
  <text x="820" y="384" fill="#0B0D12" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="800">${archetype}</text>

  <!-- Topics Strip -->
  <rect x="74" y="432" width="1051" height="72" rx="20" fill="#13161F" stroke="#252B3A" stroke-width="1.5" />
  <text x="104" y="476" fill="#E2E8F0" font-family="DejaVu Sans Mono, monospace" font-size="21">${topicsLine}</text>

  <!-- Footer -->
  <text x="74" y="562" fill="#64748B" font-family="DejaVu Sans Mono, monospace" font-size="18">${host}</text>
  <text x="1125" y="562" text-anchor="end" fill="#FFB800" font-family="DejaVu Sans Mono, monospace" font-size="18" font-weight="700">THINK YOU PROMPTED HARDER? OPEN TO BATTLE</text>
</svg>`;
}

export function buildBattleOgSvg(
  left: WrappedStats,
  right: WrappedStats,
  hostLabel = 'ai-wrapped.vercel.app'
): string {
  const report = computeBattleReport(left, right);
  const leftHandle = escapeXml(truncateText(left.handle, 20));
  const rightHandle = escapeXml(truncateText(right.handle, 20));
  const leftPrompts = escapeXml(left.totalPrompts.toLocaleString('en-US'));
  const rightPrompts = escapeXml(right.totalPrompts.toLocaleString('en-US'));
  const verdict = escapeXml(truncateText(report.verdictHeadline, 36));
  const compat = escapeXml(`${report.compatibilityScore}% VIBE MATCH · ${truncateText(report.compatibilityTitle, 28)}`);
  const host = escapeXml(truncateText(hostLabel, 32).toUpperCase());

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0B0D12" />
  <rect x="28" y="28" width="1144" height="574" rx="34" fill="#0B0D12" stroke="#262C3A" stroke-width="2" />

  <text x="74" y="96" fill="#FFB800" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">2026 AI SHOWDOWN · VS BATTLE</text>
  <text x="1125" y="96" text-anchor="end" fill="#94A3B8" font-family="DejaVu Sans Mono, monospace" font-size="20">${host}</text>

  <!-- Left Player -->
  <rect x="74" y="132" width="465" height="236" rx="28" fill="#13161F" stroke="#FFB800" stroke-width="3" />
  <text x="108" y="186" fill="#FFB800" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="800">${leftHandle}</text>
  <text x="108" y="268" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="800">${leftPrompts}</text>
  <text x="108" y="314" fill="#94A3B8" font-family="DejaVu Sans Mono, monospace" font-size="20">PROMPTS · ${left.longestStreak}D STREAK · ${escapeXml(report.leftTopAi)}</text>

  <!-- VS Circle -->
  <circle cx="600" cy="250" r="40" fill="#3D45FF" />
  <text x="600" y="261" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="800">VS</text>

  <!-- Right Player -->
  <rect x="660" y="132" width="465" height="236" rx="28" fill="#13161F" stroke="#38E4FF" stroke-width="3" />
  <text x="694" y="186" fill="#38E4FF" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="800">${rightHandle}</text>
  <text x="694" y="268" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="800">${rightPrompts}</text>
  <text x="694" y="314" fill="#94A3B8" font-family="DejaVu Sans Mono, monospace" font-size="20">PROMPTS · ${right.longestStreak}D STREAK · ${escapeXml(report.rightTopAi)}</text>

  <!-- Vibe Match -->
  <rect x="74" y="400" width="1051" height="74" rx="22" fill="#FFB800" />
  <text x="600" y="446" text-anchor="middle" fill="#0B0D12" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="800">${compat}</text>

  <!-- Verdict -->
  <rect x="74" y="492" width="1051" height="72" rx="22" fill="#3D45FF" />
  <text x="600" y="538" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="28" font-weight="800">VERDICT: ${verdict}</text>
</svg>`;
}

export function buildDefaultOgSvg(hostLabel = 'ai-wrapped.vercel.app'): string {
  const host = escapeXml(truncateText(hostLabel, 32).toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0B0D12" />
  <rect x="28" y="28" width="1144" height="574" rx="34" fill="#0B0D12" stroke="#262C3A" stroke-width="2" />
  <circle cx="96" cy="112" r="14" fill="#FFB800" />
  <text x="128" y="124" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="800">ai-wrapped</text>
  <text x="84" y="275" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="84" font-weight="800">Your 2026 in AI.</text>
  <text x="84" y="346" fill="#CBD5E1" font-family="DejaVu Sans, Arial, sans-serif" font-size="30">Unwrap Gemini, Claude, ChatGPT, Cursor, Perplexity, DeepSeek &amp; Grok.</text>
  <rect x="84" y="410" width="380" height="68" rx="34" fill="#FFB800" />
  <text x="274" y="454" text-anchor="middle" fill="#0B0D12" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="800">10-SECOND MAGIC PROMPT</text>
  <rect x="488" y="410" width="340" height="68" rx="34" fill="#13161F" stroke="#38E4FF" stroke-width="2" />
  <text x="658" y="454" text-anchor="middle" fill="#38E4FF" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="800">VS A FRIEND BATTLE</text>
  <text x="84" y="554" fill="#64748B" font-family="DejaVu Sans Mono, monospace" font-size="20">${host} · 100% LOCAL IN YOUR BROWSER</text>
</svg>`;
}

export function renderSvgToPngBuffer(svg: string): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'DejaVu Sans',
    },
  });
  const pngData = resvg.render();
  return Buffer.from(pngData.asPng());
}
