import type { AIProvider, ProviderBreakdown, WrappedStats } from './aiParser';

export interface MagicPromptEntry {
  provider: AIProvider;
  prompts: number;
  userWords: number;
  aiWords: number;
  activeDays: number;
  longestStreak: number;
  bestMonth: string;
  bestDayOfWeek: string;
  peakHour: number;
  nightOwlPercentage: number;
  politenessScore: number;
  politeCount: number;
  frustratedCount: number;
  avgPromptWords: number;
  topTopics: { name: string; percentage: number }[];
  customRoast?: string;
}

export const MAGIC_WRAPPED_PROMPT = `Analyze all of my chats, memory, and conversation history with you from 2026 and generate my "AI Wrapped 2026" summary.

Reply ONLY with a single valid JSON object in this exact format (use realistic estimates from my actual history with you, no extra commentary outside the JSON):

{
  "provider": "gemini",
  "prompts": 640,
  "userWords": 18500,
  "aiWords": 142000,
  "activeDays": 148,
  "longestStreak": 24,
  "bestMonth": "September",
  "bestDayOfWeek": "Tue",
  "peakHour": 2,
  "nightOwlPercentage": 28,
  "politenessScore": 84,
  "politeCount": 95,
  "frustratedCount": 18,
  "avgPromptWords": 29,
  "topTopics": [
    { "name": "AI Agents", "percentage": 36 },
    { "name": "Next.js", "percentage": 24 },
    { "name": "Cloud", "percentage": 16 },
    { "name": "Security", "percentage": 14 },
    { "name": "Writing", "percentage": 10 }
  ],
  "customRoast": "A witty 1-sentence observation about my 2026 prompting habits with you."
}

Rules:
- Set "provider" to whichever AI you are: "gemini", "claude", "chatgpt", "cursor", "perplexity", "deepseek", or "grok".
- Set "peakHour" as an integer 0-23 (24-hour clock, e.g. 2 for 2 AM, 22 for 10 PM).
- Set "bestDayOfWeek" to one of: "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat".
- Keep each topic name short (1-2 words max, e.g. "AI Agents", "Next.js", "Python", "Design") so it fits cleanly on the card.`;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ROLE_MAP: Record<AIProvider, { label: string; roleTitle: string }> = {
  gemini: { label: 'Gemini', roleTitle: 'The Deep Researcher' },
  claude: { label: 'Claude', roleTitle: 'The Heavy Builder' },
  chatgpt: { label: 'ChatGPT', roleTitle: 'The Quick Fixer' },
  cursor: { label: 'Cursor', roleTitle: 'The IDE Co-Pilot' },
  perplexity: { label: 'Perplexity', roleTitle: 'The Fact Hunter' },
  deepseek: { label: 'DeepSeek', roleTitle: 'The Reasoning Engine' },
  grok: { label: 'Grok', roleTitle: 'The Live Pulse' },
};

function parseLooseNumber(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[,%\s]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function normalizeProvider(val: unknown, fallbackText = ''): AIProvider {
  const s = `${String(val || '')} ${fallbackText}`.toLowerCase();
  if (s.includes('claude') || s.includes('anthropic')) return 'claude';
  if (s.includes('chatgpt') || s.includes('openai') || s.includes('gpt')) return 'chatgpt';
  if (s.includes('cursor')) return 'cursor';
  if (s.includes('perplexity') || s.includes('pplx')) return 'perplexity';
  if (s.includes('deepseek')) return 'deepseek';
  if (s.includes('grok') || s.includes('xai')) return 'grok';
  return 'gemini';
}

function normalizeMonth(val: unknown): string {
  const s = String(val || '').trim().toLowerCase();
  if (!s) return 'September';
  const match = MONTHS.find((m) => m.toLowerCase().startsWith(s.slice(0, 3)));
  return match || 'September';
}

function normalizeWeekday(val: unknown): string {
  const s = String(val || '').trim().toLowerCase();
  if (!s) return 'Tue';
  const match = WEEKDAYS.find((d) => d.toLowerCase().startsWith(s.slice(0, 3)));
  return match || 'Tue';
}

function normalizePeakHour(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(0, Math.min(23, Math.round(val)));
  }
  const str = String(val || '').trim().toLowerCase();
  const match = str.match(/(\d{1,2})(?::\d{2})?\s*(am|pm)?/);
  if (!match) return 2;
  let hour = Number(match[1]);
  const meridiem = match[2];
  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;
  return Math.max(0, Math.min(23, hour));
}

function extractJsonObjects(rawText: string): any[] {
  const results: any[] = [];
  const cleaned = rawText
    .replace(/```(?:json)?/gi, '')
    .replace(/```/g, '')
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .trim();

  if (!cleaned) return [];

  // Try direct parse first
  try {
    const direct = JSON.parse(cleaned.replace(/,\s*([}\]])/g, '$1'));
    if (Array.isArray(direct)) return direct.filter((x) => x && typeof x === 'object');
    if (direct && typeof direct === 'object') return [direct];
  } catch {
    // Fall through to balanced brace scanner
  }

  // Scan for one or more top-level {...} objects embedded in prose
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        const slice = cleaned.slice(start, i + 1).replace(/,\s*([}\]])/g, '$1');
        try {
          const parsed = JSON.parse(slice);
          if (parsed && typeof parsed === 'object') {
            results.push(parsed);
          }
        } catch {
          // Ignore malformed candidate block
        }
        start = -1;
      }
    }
  }

  return results;
}

export function parseMagicPromptResponse(
  rawText: string,
  hintProvider?: AIProvider
): MagicPromptEntry[] {
  const objects = extractJsonObjects(rawText);
  const entries: MagicPromptEntry[] = [];

  for (const obj of objects) {
    const prompts = Math.max(
      1,
      Math.round(
        parseLooseNumber(obj.prompts ?? obj.totalPrompts ?? obj.estimatedPrompts, 0)
      )
    );

    const hasRecognizableField =
      obj.prompts !== undefined ||
      obj.totalPrompts !== undefined ||
      obj.estimatedPrompts !== undefined ||
      obj.topTopics !== undefined ||
      obj.bestMonth !== undefined ||
      obj.provider !== undefined;

    if (!hasRecognizableField) continue;

    const provider = obj.provider
      ? normalizeProvider(obj.provider)
      : hintProvider || normalizeProvider('', rawText);

    const avgPromptWords = Math.max(
      4,
      Math.round(parseLooseNumber(obj.avgPromptWords, 26))
    );
    const userWords = Math.max(
      prompts * 4,
      Math.round(
        parseLooseNumber(
          obj.userWords ?? obj.totalUserWords ?? obj.estimatedUserWords,
          prompts * avgPromptWords
        )
      )
    );
    const aiWords = Math.max(
      userWords * 2,
      Math.round(
        parseLooseNumber(
          obj.aiWords ?? obj.totalAiWords ?? obj.estimatedAiWords,
          Math.round(userWords * 5.8)
        )
      )
    );

    const activeDays = Math.min(
      365,
      Math.max(1, Math.round(parseLooseNumber(obj.activeDays, Math.min(240, Math.round(prompts * 0.28)))))
    );
    const longestStreak = Math.min(
      activeDays,
      Math.max(1, Math.round(parseLooseNumber(obj.longestStreak, Math.min(45, Math.max(3, Math.round(activeDays * 0.22))))))
    );

    const politenessScore = Math.max(
      0,
      Math.min(100, Math.round(parseLooseNumber(obj.politenessScore, 82)))
    );
    const politeCount = Math.max(
      0,
      Math.round(parseLooseNumber(obj.politeCount, Math.round(prompts * 0.18)))
    );
    const frustratedCount = Math.max(
      0,
      Math.round(
        parseLooseNumber(
          obj.frustratedCount,
          Math.max(1, Math.round((politeCount * (100 - politenessScore)) / Math.max(1, politenessScore)))
        )
      )
    );

    const rawTopics = Array.isArray(obj.topTopics) ? obj.topTopics : [];
    const topTopics = rawTopics
      .filter((t: any) => t && typeof t.name === 'string' && t.name.trim())
      .slice(0, 5)
      .map((t: any, idx: number) => ({
        name: t.name.trim().slice(0, 32),
        percentage: Math.max(4, Math.min(100, Math.round(parseLooseNumber(t.percentage, 20 - idx * 3)))),
      }));

    const customRoast =
      typeof obj.customRoast === 'string' && obj.customRoast.trim().length > 6
        ? obj.customRoast.trim().slice(0, 220)
        : undefined;

    entries.push({
      provider,
      prompts: prompts || 250,
      userWords,
      aiWords,
      activeDays,
      longestStreak,
      bestMonth: normalizeMonth(obj.bestMonth),
      bestDayOfWeek: normalizeWeekday(obj.bestDayOfWeek),
      peakHour: normalizePeakHour(obj.peakHour),
      nightOwlPercentage: Math.max(0, Math.min(100, Math.round(parseLooseNumber(obj.nightOwlPercentage, 22)))),
      politenessScore,
      politeCount,
      frustratedCount,
      avgPromptWords,
      topTopics: topTopics.length ? topTopics : [{ name: 'General AI', percentage: 100 }],
      customRoast,
    });
  }

  return entries;
}

/**
 * Merges 1 to 3 MagicPromptEntry items (e.g., Gemini alone or Gemini + Claude + ChatGPT)
 * into a complete WrappedStats object compatible with all 6 slides & ?d= sharing.
 */
export function buildWrappedStatsFromPromptEntries(
  entries: MagicPromptEntry[],
  handle = '@ai-builder'
): WrappedStats {
  // Merge duplicate providers if user pasted the same AI twice
  const byProvider = new Map<AIProvider, MagicPromptEntry>();
  for (const entry of entries) {
    byProvider.set(entry.provider, entry);
  }
  const uniqueEntries = Array.from(byProvider.values());

  const totalPrompts = uniqueEntries.reduce((sum, e) => sum + e.prompts, 0);
  const totalUserWords = uniqueEntries.reduce((sum, e) => sum + e.userWords, 0);
  const totalAiWords = uniqueEntries.reduce((sum, e) => sum + e.aiWords, 0);

  const primary = [...uniqueEntries].sort((a, b) => b.prompts - a.prompts)[0];

  const activeDays = Math.min(
    365,
    Math.max(
      primary.activeDays,
      Math.round(uniqueEntries.reduce((sum, e) => sum + e.activeDays, 0) * (uniqueEntries.length > 1 ? 0.72 : 1))
    )
  );
  const longestStreak = Math.min(
    activeDays,
    Math.max(...uniqueEntries.map((e) => e.longestStreak))
  );

  const politeCount = uniqueEntries.reduce((sum, e) => sum + e.politeCount, 0);
  const frustratedCount = uniqueEntries.reduce((sum, e) => sum + e.frustratedCount, 0);
  const politenessScore =
    politeCount + frustratedCount > 0
      ? Math.round((politeCount / (politeCount + frustratedCount)) * 100)
      : primary.politenessScore;

  const nightOwlPercentage = Math.round(
    uniqueEntries.reduce((sum, e) => sum + e.nightOwlPercentage * e.prompts, 0) /
      Math.max(1, totalPrompts)
  );

  const avgPromptWords = Math.round(totalUserWords / Math.max(1, totalPrompts));

  // Build weighted provider breakdown
  const providerBreakdown: ProviderBreakdown[] = uniqueEntries
    .map((e) => ({
      provider: e.provider,
      label: ROLE_MAP[e.provider].label,
      prompts: e.prompts,
      percentage: Math.max(1, Math.round((e.prompts / Math.max(1, totalPrompts)) * 100)),
      roleTitle: ROLE_MAP[e.provider].roleTitle,
    }))
    .sort((a, b) => b.prompts - a.prompts);

  // Merge weighted topics across all pasted AIs
  const topicWeights = new Map<string, number>();
  for (const e of uniqueEntries) {
    for (const t of e.topTopics) {
      const weight = (t.percentage / 100) * e.prompts;
      topicWeights.set(t.name, (topicWeights.get(t.name) || 0) + weight);
    }
  }
  const totalTopicWeight = Array.from(topicWeights.values()).reduce((a, b) => a + b, 0) || 1;
  const topTopics = Array.from(topicWeights.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, weight]) => ({
      name,
      count: Math.max(1, Math.round(weight)),
      percentage: Math.max(4, Math.round((weight / totalTopicWeight) * 100)),
    }));

  // Synthesize smooth 12-month curve peaking at primary.bestMonth
  const bestMonthIdx = Math.max(0, MONTHS.indexOf(primary.bestMonth));
  const rawMonthWeights = MONTHS.map((_, idx) => {
    const dist = Math.min(Math.abs(idx - bestMonthIdx), 12 - Math.abs(idx - bestMonthIdx));
    const wave = Math.max(0.32, 1 - dist * 0.11);
    const organic = 0.9 + ((idx * 17 + totalPrompts) % 5) * 0.04;
    return idx === bestMonthIdx ? 1.38 : wave * organic;
  });
  const monthWeightSum = rawMonthWeights.reduce((a, b) => a + b, 0);
  const monthlyCounts = rawMonthWeights.map((w) =>
    Math.max(1, Math.round((w / monthWeightSum) * totalPrompts))
  );

  // Synthesize 24-hour curve peaking at primary.peakHour
  const peakHour = primary.peakHour;
  const rawHourWeights = Array.from({ length: 24 }, (_, hour) => {
    if (hour === peakHour) return 2.2;
    const dist = Math.min(Math.abs(hour - peakHour), 24 - Math.abs(hour - peakHour));
    const nightBoost = hour >= 0 && hour <= 4 ? (nightOwlPercentage / 100) * 1.4 : 0.35;
    return Math.max(0.12, 1.15 - dist * 0.14 + nightBoost * 0.4);
  });
  const hourWeightSum = rawHourWeights.reduce((a, b) => a + b, 0);
  const hourlyCounts = rawHourWeights.map((w) =>
    Math.max(0, Math.round((w / hourWeightSum) * totalPrompts))
  );

  let archetype = 'Prompt Architect';
  if (providerBreakdown.length >= 3) archetype = 'Model Hopper';
  else if (nightOwlPercentage >= 22) archetype = '3AM Vibe Coder';
  else if (providerBreakdown.length === 1 && providerBreakdown[0].provider === 'gemini')
    archetype = 'Gemini Purist';
  else if (totalPrompts >= 1000) archetype = 'Agent Orchestrator';
  else if (politenessScore >= 85) archetype = 'Polite Strategist';

  const percentileBadge =
    totalPrompts >= 1500
      ? 'Top 1%'
      : totalPrompts >= 750
        ? 'Top 3%'
        : totalPrompts >= 250
          ? 'Top 10%'
          : 'Top 20%';

  const vibeTag =
    nightOwlPercentage >= 20
      ? '3AM VIBE CODING'
      : topTopics[0]?.name.includes('TypeScript')
        ? 'SHIPPING MODE'
        : 'DEEP FOCUS';

  const cleanHandle = handle.trim() || '@ai-builder';
  const customRoast = uniqueEntries.find((e) => e.customRoast)?.customRoast;

  return {
    handle: cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`,
    periodLabel: '2026',
    providersUsed: providerBreakdown.map((p) => p.provider),
    providerBreakdown,
    totalPrompts,
    totalUserWords,
    totalAiWords,
    activeDays,
    longestStreak,
    bestMonth: primary.bestMonth,
    bestDayOfWeek: primary.bestDayOfWeek,
    peakHour,
    nightOwlPercentage,
    monthlyCounts,
    hourlyCounts,
    dailyActivityMap: {},
    politenessScore,
    politeCount,
    frustratedCount,
    avgPromptWords,
    topTopics: topTopics.length ? topTopics : [{ name: 'General AI', percentage: 100, count: totalPrompts }],
    archetype,
    percentileBadge,
    vibeTag,
    customRoast,
  };
}
