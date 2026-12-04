import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAGIC_WRAPPED_PROMPT,
  buildWrappedStatsFromPromptEntries,
  parseMagicPromptResponse,
} from './promptParser';

test('parseMagicPromptResponse parses markdown-fenced JSON with surrounding AI chatter', () => {
  const aiReply = `
Sure! Here is your 2026 AI Wrapped summary based on our conversations:

\`\`\`json
{
  "provider": "gemini",
  "prompts": "1,120",
  "userWords": 34000,
  "aiWords": 240000,
  "activeDays": 195,
  "longestStreak": 31,
  "bestMonth": "Oct",
  "bestDayOfWeek": "Thursday",
  "peakHour": "2:00 AM",
  "nightOwlPercentage": 34,
  "politenessScore": 91,
  "politeCount": 140,
  "frustratedCount": 14,
  "avgPromptWords": 30,
  "topTopics": [
    { "name": "TypeScript", "percentage": 42 },
    { "name": "System Design", "percentage": 26 },
    { "name": "Study & Research", "percentage": 18 }
  ],
  "customRoast": "You treated 2 AM like prime office hours and thanked Gemini after every crash.",
}
\`\`\`

Hope you enjoy your Wrapped!
  `;

  const entries = parseMagicPromptResponse(aiReply);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].provider, 'gemini');
  assert.equal(entries[0].prompts, 1120);
  assert.equal(entries[0].bestMonth, 'October');
  assert.equal(entries[0].bestDayOfWeek, 'Thu');
  assert.equal(entries[0].peakHour, 2);
  assert.ok(entries[0].customRoast?.includes('2 AM'));
});

test('parseMagicPromptResponse merges multiple AI JSON replies into Multi-AI Stack Showdown stats', () => {
  const combined = `
  { "provider": "claude", "prompts": 900, "bestMonth": "September", "peakHour": 23, "topTopics": [{ "name": "TypeScript", "percentage": 55 }] }
  { "provider": "gemini", "prompts": 600, "bestMonth": "October", "peakHour": 14, "topTopics": [{ "name": "Research", "percentage": 60 }] }
  { "provider": "chatgpt", "prompts": 300, "bestMonth": "August", "peakHour": 10, "topTopics": [{ "name": "Python", "percentage": 50 }] }
  `;

  const entries = parseMagicPromptResponse(combined);
  assert.equal(entries.length, 3);

  const stats = buildWrappedStatsFromPromptEntries(entries, 'damisile');
  assert.equal(stats.handle, '@damisile');
  assert.equal(stats.totalPrompts, 1800);
  assert.equal(stats.providersUsed.length, 3);
  assert.equal(stats.archetype, 'Model Hopper');
  assert.equal(stats.percentileBadge, 'Top 1%');
  assert.equal(stats.providerBreakdown[0].provider, 'claude');
  assert.equal(stats.providerBreakdown[0].percentage, 50);
  assert.equal(stats.monthlyCounts.length, 12);
  assert.equal(stats.hourlyCounts.length, 24);
});

test('parseMagicPromptResponse safely returns empty array on invalid text and prompt template is valid', () => {
  assert.deepEqual(parseMagicPromptResponse('Hello I have no JSON here'), []);
  assert.ok(MAGIC_WRAPPED_PROMPT.includes('"provider"'));
  assert.ok(MAGIC_WRAPPED_PROMPT.includes('"topTopics"'));
});
