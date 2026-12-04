import { type WrappedStats, decodeStatsFromUrlParam } from './aiParser';
import { buildWrappedStatsFromPromptEntries, parseMagicPromptResponse } from './promptParser';

export type BattleSide = 'left' | 'right' | 'tie';

export interface BattleMetricRow {
  id: 'prompts' | 'streak' | 'nightOwl' | 'politeness';
  label: string;
  leftDisplay: string;
  rightDisplay: string;
  leftValue: number;
  rightValue: number;
  winner: BattleSide;
}

export interface BattleReport {
  left: WrappedStats;
  right: WrappedStats;
  metrics: BattleMetricRow[];
  leftTopAi: string;
  rightTopAi: string;
  sameTopAi: boolean;
  compatibilityScore: number;
  compatibilityTitle: string;
  compatibilityCaption: string;
  winnerSide: BattleSide;
  winnerHandle: string;
  verdictHeadline: string;
  verdictSubline: string;
}

/**
 * Extracts a rival's WrappedStats from:
 * 1. A full AI Wrapped share URL containing ?d=...
 * 2. A raw compressed ?d= string
 * 3. A Magic Prompt JSON reply pasted directly
 */
export function parseFriendShareInput(rawInput: string, fallbackHandle = '@friend'): WrappedStats | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // 1. Try URL with ?d= parameter
  const queryMatch = trimmed.match(/[?&]d=([^&#\s]+)/);
  if (queryMatch?.[1]) {
    const decoded = decodeStatsFromUrlParam(queryMatch[1]);
    if (decoded && typeof decoded.totalPrompts === 'number') {
      return decoded;
    }
  }

  // 2. Try raw ?d= compressed payload directly (no braces, URL-safe base64 chars)
  if (!trimmed.includes('{') && !trimmed.includes(' ') && trimmed.length >= 24) {
    const decoded = decodeStatsFromUrlParam(trimmed);
    if (decoded && typeof decoded.totalPrompts === 'number') {
      return decoded;
    }
  }

  // 3. Try Magic Prompt JSON reply (allows someone opening a friend's link to paste their own JSON!)
  const promptEntries = parseMagicPromptResponse(trimmed);
  if (promptEntries.length > 0) {
    return buildWrappedStatsFromPromptEntries(promptEntries, fallbackHandle);
  }

  return null;
}

function compareSide(leftVal: number, rightVal: number): BattleSide {
  if (leftVal > rightVal) return 'left';
  if (rightVal > leftVal) return 'right';
  return 'tie';
}

export function computeBattleReport(left: WrappedStats, right: WrappedStats): BattleReport {
  const leftTopAi = left.providerBreakdown[0]?.label || 'Gemini';
  const rightTopAi = right.providerBreakdown[0]?.label || 'Gemini';
  const sameTopAi = leftTopAi.toLowerCase() === rightTopAi.toLowerCase();

  const metrics: BattleMetricRow[] = [
    {
      id: 'prompts',
      label: 'Total Prompts',
      leftDisplay: left.totalPrompts.toLocaleString('en-US'),
      rightDisplay: right.totalPrompts.toLocaleString('en-US'),
      leftValue: left.totalPrompts,
      rightValue: right.totalPrompts,
      winner: compareSide(left.totalPrompts, right.totalPrompts),
    },
    {
      id: 'streak',
      label: 'Longest Streak',
      leftDisplay: `${left.longestStreak}d`,
      rightDisplay: `${right.longestStreak}d`,
      leftValue: left.longestStreak,
      rightValue: right.longestStreak,
      winner: compareSide(left.longestStreak, right.longestStreak),
    },
    {
      id: 'nightOwl',
      label: 'Night-Owl %',
      leftDisplay: `${left.nightOwlPercentage}%`,
      rightDisplay: `${right.nightOwlPercentage}%`,
      leftValue: left.nightOwlPercentage,
      rightValue: right.nightOwlPercentage,
      winner: compareSide(left.nightOwlPercentage, right.nightOwlPercentage),
    },
    {
      id: 'politeness',
      label: 'Politeness',
      leftDisplay: `${left.politenessScore}%`,
      rightDisplay: `${right.politenessScore}%`,
      leftValue: left.politenessScore,
      rightValue: right.politenessScore,
      winner: compareSide(left.politenessScore, right.politenessScore),
    },
  ];

  // Compatibility score (45..99)
  const nightAlignment = Math.max(0, 100 - Math.abs(left.nightOwlPercentage - right.nightOwlPercentage) * 2.2);
  const politeAlignment = Math.max(0, 100 - Math.abs(left.politenessScore - right.politenessScore) * 1.4);

  const leftTopics = new Set(left.topTopics.map((t) => t.name.toLowerCase()));
  const sharedTopics = right.topTopics.filter((t) => leftTopics.has(t.name.toLowerCase())).length;
  const topicScore = Math.min(100, 40 + sharedTopics * 22);

  const leftProviders = new Set(left.providersUsed);
  const sharedProviders = right.providersUsed.filter((p) => leftProviders.has(p)).length;
  const providerScore = sameTopAi ? 96 : sharedProviders > 0 ? 78 : 56;

  const rawCompatibility = Math.round(
    nightAlignment * 0.3 + politeAlignment * 0.2 + topicScore * 0.25 + providerScore * 0.25
  );
  const compatibilityScore = Math.max(48, Math.min(99, rawCompatibility));

  const bothNightOwls = left.nightOwlPercentage >= 20 && right.nightOwlPercentage >= 20;
  let compatibilityTitle = 'Balanced Co-Founders';
  let compatibilityCaption = 'Different workflows that cover each other’s blind spots.';

  if (compatibilityScore >= 88 && bothNightOwls) {
    compatibilityTitle = 'Certified 3 AM Shipping Partners';
    compatibilityCaption = 'Same late-night circadian rhythm and overlapping AI stack.';
  } else if (compatibilityScore >= 85) {
    compatibilityTitle = 'Synced Prompt Architects';
    compatibilityCaption = 'Uncannily similar prompting habits, domains, and model taste.';
  } else if (compatibilityScore >= 72) {
    compatibilityTitle = 'Chaos & Precision Duo';
    compatibilityCaption = 'One brings volume, the other brings focus — lethal hackathon team.';
  } else {
    compatibilityTitle = 'Rival Stack Energy';
    compatibilityCaption = 'Opposite prompting styles and different model allegiances.';
  }

  // Scoreboard verdict: Prompts (2 pts), Streak (1 pt), Active Days (1 pt), Words (1 pt)
  let leftScore = 0;
  let rightScore = 0;
  if (left.totalPrompts > right.totalPrompts) leftScore += 2;
  else if (right.totalPrompts > left.totalPrompts) rightScore += 2;

  if (left.longestStreak > right.longestStreak) leftScore += 1;
  else if (right.longestStreak > left.longestStreak) rightScore += 1;

  if (left.activeDays > right.activeDays) leftScore += 1;
  else if (right.activeDays > left.activeDays) rightScore += 1;

  if (left.totalUserWords > right.totalUserWords) leftScore += 1;
  else if (right.totalUserWords > left.totalUserWords) rightScore += 1;

  const winnerSide: BattleSide =
    leftScore > rightScore ? 'left' : rightScore > leftScore ? 'right' : 'tie';
  const winnerHandle =
    winnerSide === 'left' ? left.handle : winnerSide === 'right' ? right.handle : 'Dead Heat';

  const promptDiff = Math.abs(left.totalPrompts - right.totalPrompts);
  let verdictHeadline = 'Dead Even Heavyweights';
  let verdictSubline = 'Both builders went toe-to-toe across every 2026 metric.';

  if (winnerSide !== 'tie') {
    verdictHeadline = `${winnerHandle} Prompted Harder`;
    verdictSubline =
      promptDiff > 0
        ? `Won by ${promptDiff.toLocaleString('en-US')} prompts and a stronger 2026 momentum edge.`
        : `Edged out the showdown on streak consistency and active days.`;
  }

  return {
    left,
    right,
    metrics,
    leftTopAi,
    rightTopAi,
    sameTopAi,
    compatibilityScore,
    compatibilityTitle,
    compatibilityCaption,
    winnerSide,
    winnerHandle,
    verdictHeadline,
    verdictSubline,
  };
}

/**
 * Generates a realistic Demo Rival whose handle never collides with the current user's handle.
 */
export function buildDemoRivalStats(currentHandle: string): WrappedStats {
  const isAlex = currentHandle.toLowerCase().includes('alex');
  const rivalHandle = isAlex ? '@devkai' : '@alexbuilds';

  if (isAlex) {
    return {
      handle: rivalHandle,
      periodLabel: '2026',
      providersUsed: ['gemini', 'claude'],
      providerBreakdown: [
        { provider: 'gemini', label: 'Gemini', prompts: 820, percentage: 56, roleTitle: 'The Deep Researcher' },
        { provider: 'claude', label: 'Claude', prompts: 645, percentage: 44, roleTitle: 'The Heavy Builder' },
      ],
      totalPrompts: 1465,
      totalUserWords: 49200,
      totalAiWords: 388000,
      activeDays: 214,
      longestStreak: 44,
      bestMonth: 'October',
      bestDayOfWeek: 'Thu',
      peakHour: 1,
      nightOwlPercentage: 31,
      monthlyCounts: [92, 104, 118, 126, 112, 120, 134, 141, 148, 169, 112, 89],
      hourlyCounts: [95, 142, 118, 72, 28, 10, 8, 14, 29, 48, 66, 74, 58, 62, 71, 68, 59, 44, 38, 46, 61, 82, 91, 81],
      dailyActivityMap: {},
      politenessScore: 76,
      politeCount: 198,
      frustratedCount: 62,
      avgPromptWords: 34,
      topTopics: [
        { name: 'TypeScript', count: 520, percentage: 36 },
        { name: 'React / Next.js', count: 380, percentage: 26 },
        { name: 'System Design', count: 250, percentage: 17 },
        { name: 'Python / AI', count: 195, percentage: 13 },
        { name: 'Writing & Docs', count: 120, percentage: 8 },
      ],
      archetype: '3AM Vibe Coder',
      percentileBadge: 'Top 2%',
      vibeTag: '3AM VIBE CODING',
    };
  }

  return {
    handle: rivalHandle,
    periodLabel: '2026',
    providersUsed: ['claude', 'gemini', 'chatgpt'],
    providerBreakdown: [
      { provider: 'claude', label: 'Claude', prompts: 568, percentage: 44, roleTitle: 'The Heavy Builder' },
      { provider: 'gemini', label: 'Gemini', prompts: 425, percentage: 33, roleTitle: 'The Deep Researcher' },
      { provider: 'chatgpt', label: 'ChatGPT', prompts: 291, percentage: 23, roleTitle: 'The Quick Fixer' },
    ],
    totalPrompts: 1284,
    totalUserWords: 42400,
    totalAiWords: 326000,
    activeDays: 198,
    longestStreak: 38,
    bestMonth: 'September',
    bestDayOfWeek: 'Tue',
    peakHour: 2,
    nightOwlPercentage: 28,
    monthlyCounts: [74, 82, 96, 105, 98, 112, 118, 126, 152, 124, 108, 89],
    hourlyCounts: [86, 102, 134, 68, 22, 9, 10, 16, 32, 54, 68, 72, 56, 60, 64, 61, 52, 42, 36, 44, 58, 74, 80, 78],
    dailyActivityMap: {},
    politenessScore: 84,
    politeCount: 214,
    frustratedCount: 41,
    avgPromptWords: 33,
    topTopics: [
      { name: 'TypeScript', count: 448, percentage: 35 },
      { name: 'React / Next.js', count: 312, percentage: 24 },
      { name: 'Python / AI', count: 218, percentage: 17 },
      { name: 'System Design', count: 168, percentage: 13 },
      { name: 'Business & Pitch', count: 138, percentage: 11 },
    ],
    archetype: 'Model Hopper',
    percentileBadge: 'Top 3%',
    vibeTag: '3AM VIBE CODING',
  };
}
