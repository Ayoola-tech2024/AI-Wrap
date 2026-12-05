import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeBattleToUrlParam,
  decodeBattleFromUrlParam,
  ALL_AI_PROVIDERS,
} from '../lib/aiParser';
import { getMultiAiDemoStats } from '../lib/demoData';
import { buildDemoRivalStats } from '../lib/battleEngine';
import {
  parseMagicPromptResponse,
  buildWrappedStatsFromPromptEntries,
} from '../lib/promptParser';
import {
  escapeXml,
  buildWrappedOgSvg,
  buildBattleOgSvg,
  buildDefaultOgSvg,
  renderSvgToPngBuffer,
} from './ogRenderer';

test('ALL_AI_PROVIDERS includes all 7 supported AI assistants', () => {
  assert.deepEqual(ALL_AI_PROVIDERS, [
    'gemini',
    'claude',
    'chatgpt',
    'cursor',
    'perplexity',
    'deepseek',
    'grok',
  ]);
});

test('battle URL param encodes and decodes both players cleanly', () => {
  const left = getMultiAiDemoStats('@builder-a');
  const right = buildDemoRivalStats(left.handle);

  const encoded = encodeBattleToUrlParam(left, right);
  assert.ok(encoded.length > 10);

  const decoded = decodeBattleFromUrlParam(encoded);
  assert.ok(decoded);
  assert.equal(decoded.left.handle, left.handle);
  assert.equal(decoded.right.handle, right.handle);
  assert.equal(decoded.left.totalPrompts, left.totalPrompts);
  assert.equal(decoded.right.totalPrompts, right.totalPrompts);
  assert.equal(decoded.left.longestStreak, left.longestStreak);
  assert.equal(decoded.right.longestStreak, right.longestStreak);
});

test('promptParser parses and stacks new AI providers (Cursor, Perplexity, DeepSeek, Grok)', () => {
  const cursorRaw = `Sure! Here is your recap:
\`\`\`json
{
  "provider": "cursor",
  "prompts": 520,
  "activeDays": 140,
  "longestStreak": 22,
  "bestMonth": "October",
  "bestDayOfWeek": "Thu",
  "peakHour": 2,
  "nightOwlPercentage": 61,
  "politenessScore": 45,
  "topTopics": [
    { "name": "TypeScript", "percentage": 45 },
    { "name": "Refactoring", "percentage": 35 },
    { "name": "API Routes", "percentage": 20 }
  ]
}
\`\`\``;

  const perplexityRaw = `{
    "provider": "perplexity",
    "prompts": 310,
    "activeDays": 95,
    "longestStreak": 14,
    "bestMonth": "November",
    "bestDayOfWeek": "Tue",
    "peakHour": 14,
    "nightOwlPercentage": 32,
    "politenessScore": 82,
    "topTopics": [
      { "name": "AI Research", "percentage": 60 },
      { "name": "Cloud", "percentage": 40 }
    ]
  }`;

  const cursorParsed = parseMagicPromptResponse(cursorRaw);
  const perplexityParsed = parseMagicPromptResponse(perplexityRaw);
  assert.equal(cursorParsed.length, 1);
  assert.equal(perplexityParsed.length, 1);
  assert.equal(cursorParsed[0].provider, 'cursor');
  assert.equal(perplexityParsed[0].provider, 'perplexity');

  const merged = buildWrappedStatsFromPromptEntries(
    [...cursorParsed, ...perplexityParsed],
    '@stacker'
  );
  assert.equal(merged.totalPrompts, 830);
  assert.equal(merged.providerBreakdown[0].provider, 'cursor');
  assert.equal(merged.providerBreakdown[1].provider, 'perplexity');
  assert.equal(merged.longestStreak, 22);
});

test('OG SVG builders escape XML payloads and render valid PNG buffers via resvg', () => {
  assert.equal(
    escapeXml('<script>&"test"</script>'),
    '&lt;script&gt;&amp;&quot;test&quot;&lt;/script&gt;'
  );

  const left = getMultiAiDemoStats('@<xss>&dev');
  const right = buildDemoRivalStats(left.handle);

  const wrappedSvg = buildWrappedOgSvg(left, 'ai-wrapped.vercel.app');
  assert.ok(!wrappedSvg.includes('<xss>'));
  assert.ok(wrappedSvg.includes('&lt;xss&gt;&amp;dev'));

  const battleSvg = buildBattleOgSvg(left, right, 'ai-wrapped.vercel.app');
  assert.ok(battleSvg.includes('2026 AI SHOWDOWN'));

  const defaultSvg = buildDefaultOgSvg('ai-wrapped.vercel.app');
  const png = renderSvgToPngBuffer(defaultSvg);
  assert.ok(png.length > 5000);
  // PNG magic header: 89 50 4E 47
  assert.equal(png[0], 0x89);
  assert.equal(png[1], 0x50);
  assert.equal(png[2], 0x4e);
  assert.equal(png[3], 0x47);
});
