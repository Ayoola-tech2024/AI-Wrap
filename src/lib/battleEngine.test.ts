import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { encodeStatsToUrlParam } from './aiParser.ts';
import { getGeminiSoloDemoStats, getMultiAiDemoStats } from './demoData.ts';
import {
  buildDemoRivalStats,
  computeBattleReport,
  parseFriendShareInput,
} from './battleEngine.ts';

describe('battleEngine', () => {
  it('decodes rival stats from full ?d= share URL, raw ?d= string, and Magic Prompt JSON', () => {
    const sample = getMultiAiDemoStats('@rivaldev');
    const encoded = encodeStatsToUrlParam(sample);

    const fromUrl = parseFriendShareInput(`https://ai-wrapped.vercel.app/?d=${encoded}`);
    assert.ok(fromUrl);
    assert.equal(fromUrl.handle, '@rivaldev');
    assert.equal(fromUrl.totalPrompts, sample.totalPrompts);

    const fromRaw = parseFriendShareInput(encoded);
    assert.ok(fromRaw);
    assert.equal(fromRaw.handle, '@rivaldev');

    const fromJson = parseFriendShareInput(
      'Here you go!\n```json\n{"provider":"claude","prompts":910,"longestStreak":32,"nightOwlPercentage":27,"politenessScore":81}\n```',
      '@you'
    );
    assert.ok(fromJson);
    assert.equal(fromJson.handle, '@you');
    assert.equal(fromJson.totalPrompts, 910);
  });

  it('computes accurate battle comparison metrics, compatibility score, and winner verdict', () => {
    const left = getMultiAiDemoStats('@alexbuilds');
    const right = getGeminiSoloDemoStats('@mayaresearch');

    const report = computeBattleReport(left, right);
    assert.equal(report.metrics.length, 4);
    assert.equal(report.metrics[0].id, 'prompts');
    assert.ok(report.compatibilityScore >= 48 && report.compatibilityScore <= 99);
    assert.ok(report.verdictHeadline.length > 5);
    assert.equal(report.winnerSide, left.totalPrompts > right.totalPrompts ? 'left' : 'right');
  });

  it('generates a distinct demo rival handle that does not collide with current handle', () => {
    const rivalForAlex = buildDemoRivalStats('@alexbuilds');
    assert.notEqual(rivalForAlex.handle, '@alexbuilds');

    const rivalForMaya = buildDemoRivalStats('@mayaresearch');
    assert.equal(rivalForMaya.handle, '@alexbuilds');
  });
});
