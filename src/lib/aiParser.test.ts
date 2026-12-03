import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWrappedStats,
  decodeStatsFromUrlParam,
  encodeStatsToUrlParam,
  parseChatGPTJson,
  parseClaudeJson,
  parseGeminiHtml,
  parseGeminiJson,
} from './aiParser';
import { getGeminiSoloDemoStats, getMultiAiDemoStats } from './demoData';
import {
  buildHeatmapMatrix,
  computeNovelEquivalent,
  formatHourLabel,
  getMonogram,
  getPromptStyleClassification,
} from './wrappedHelpers';

test('parseChatGPTJson walks active branch from current_node and counts user + AI words', () => {
  const sample = [
    {
      create_time: 1770000000,
      current_node: 'node-3',
      mapping: {
        'node-1': {
          parent: null,
          message: {
            id: 'u1',
            author: { role: 'user' },
            create_time: 1770000000, // Feb 2026
            content: { parts: ['Please explain TypeScript interfaces and React hooks'] },
          },
        },
        'node-alt': {
          parent: 'node-1',
          message: {
            id: 'u-dead-branch',
            author: { role: 'user' },
            create_time: 1770000010,
            content: { parts: ['Abandoned branch should be ignored'] },
          },
        },
        'node-2': {
          parent: 'node-1',
          message: {
            id: 'a1',
            author: { role: 'assistant' },
            create_time: 1770000020,
            content: { parts: ['Here is a crisp explanation of interfaces and hooks in React.'] },
          },
        },
        'node-3': {
          parent: 'node-2',
          message: {
            id: 'u2',
            author: { role: 'user' },
            create_time: 1770000050,
            content: { parts: ['FIX THIS error right now!'] },
          },
        },
      },
    },
  ];

  const parsed = parseChatGPTJson(sample);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].provider, 'chatgpt');
  assert.equal(parsed[0].politeHits, 1);
  assert.ok(parsed[0].detectedTopics.includes('TypeScript'));
  assert.ok(parsed[0].detectedTopics.includes('React / Next.js'));
  assert.equal(parsed[0].aiWords, 11);
  assert.ok(parsed[1].frustratedHits >= 2);
});

test('parseClaudeJson handles both string text and content block arrays', () => {
  const sample = [
    {
      created_at: '2026-05-10T02:15:00.000Z',
      chat_messages: [
        {
          uuid: 'm1',
          sender: 'human',
          created_at: '2026-05-10T02:15:00.000Z',
          content: [{ type: 'text', text: 'Please build a Postgres SQL schema with Prisma' }],
        },
        {
          uuid: 'm2',
          sender: 'assistant',
          created_at: '2026-05-10T02:15:10.000Z',
          content: [{ type: 'text', text: 'Sure thing here is your clean Prisma schema.' }],
        },
      ],
    },
  ];

  const parsed = parseClaudeJson(sample);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].provider, 'claude');
  assert.equal(parsed[0].aiWords, 8);
  assert.ok(parsed[0].detectedTopics.includes('SQL / Database'));
});

test('parseGeminiJson and parseGeminiHtml extract Gemini prompts accurately', () => {
  const jsonSample = [
    {
      header: 'Gemini Apps',
      title: 'Prompted Please summarize this Python FastAPI research paper',
      time: '2026-09-12T14:00:00.000Z',
      safeHtmlItem: [{ html: '<p>Here is a concise summary of the paper.</p>' }],
    },
    {
      header: 'YouTube',
      title: 'Watched some video',
      time: '2026-09-12T15:00:00.000Z',
    },
  ];

  const parsedJson = parseGeminiJson(jsonSample);
  assert.equal(parsedJson.length, 1);
  assert.equal(parsedJson[0].provider, 'gemini');
  assert.equal(parsedJson[0].aiWords, 8);
  assert.ok(parsedJson[0].detectedTopics.includes('Python'));

  const htmlSample = `
    <div class="content-cell">
      Prompted Explain Docker networking on Linux<br/>
      Sep 14, 2026, 2:30:00 AM UTC
    </div>
  `;
  const parsedHtml = parseGeminiHtml(htmlSample);
  assert.equal(parsedHtml.length, 1);
  assert.equal(parsedHtml[0].provider, 'gemini');
  assert.ok(parsedHtml[0].detectedTopics.includes('Shell / DevOps'));
});

test('computeWrappedStats calculates streaks, 2026 vs All-Time fallback, and archetypes', () => {
  const multiStats = getMultiAiDemoStats('@alexbuilds');
  assert.equal(multiStats.periodLabel, '2026');
  assert.equal(multiStats.providersUsed.length, 3);
  assert.equal(multiStats.archetype, 'Model Hopper');
  assert.equal(multiStats.percentileBadge, 'Top 1%');
  assert.ok(multiStats.longestStreak >= 42);
  assert.equal(multiStats.topTopics.length, 5);

  const soloStats = getGeminiSoloDemoStats('@mayaresearch');
  assert.equal(soloStats.periodLabel, '2026');
  assert.deepEqual(soloStats.providersUsed, ['gemini']);
  assert.equal(soloStats.archetype, 'Gemini Purist');

  // Test All-Time fallback when fewer than 5 prompts are in 2026
  const oldExchanges = [
    {
      id: 'old-1',
      provider: 'gemini' as const,
      timestamp: Date.parse('2025-11-01T10:00:00Z'),
      userText: 'Please explain TypeScript',
      userWords: 3,
      aiWords: 40,
      detectedTopics: ['TypeScript'],
      politeHits: 1,
      frustratedHits: 0,
    },
    {
      id: 'old-2',
      provider: 'gemini' as const,
      timestamp: Date.parse('2025-11-02T10:00:00Z'),
      userText: 'Thanks explain React',
      userWords: 3,
      aiWords: 50,
      detectedTopics: ['React / Next.js'],
      politeHits: 1,
      frustratedHits: 0,
    },
  ];
  const allTimeStats = computeWrappedStats(oldExchanges, 'devuser', 2026);
  assert.equal(allTimeStats.periodLabel, 'All-Time');
  assert.equal(allTimeStats.handle, '@devuser');
  assert.equal(allTimeStats.longestStreak, 2);
});

test('URL compression round-trip and heatmap helper work seamlessly', () => {
  const stats = getMultiAiDemoStats('@alexbuilds');
  const encoded = encodeStatsToUrlParam(stats);
  assert.ok(encoded.length > 20);

  const decoded = decodeStatsFromUrlParam(encoded);
  assert.ok(decoded !== null);
  assert.equal(decoded.handle, stats.handle);
  assert.equal(decoded.totalPrompts, stats.totalPrompts);
  assert.equal(decoded.archetype, stats.archetype);

  // Corrupted input safely returns null
  assert.equal(decodeStatsFromUrlParam('!!!not-valid-lz!!!'), null);

  // Heatmap generates exact grid length both with dailyActivityMap and compact fallback
  assert.equal(buildHeatmapMatrix(stats).length, 108);
  assert.equal(buildHeatmapMatrix(decoded).length, 108);

  // Formatters
  assert.equal(formatHourLabel(0), '12:00 AM');
  assert.equal(formatHourLabel(2), '2:00 AM');
  assert.equal(formatHourLabel(15), '3:00 PM');
  assert.equal(getMonogram('@alexbuilds'), 'AL');
  assert.equal(getPromptStyleClassification(12).title, 'One-Line Sniper');
  assert.equal(getPromptStyleClassification(55).title, 'Context Novelist');
  assert.ok(computeNovelEquivalent(50000, 160000).includes('3.0'));
});
