import {
  type AIProvider,
  type NormalizedExchange,
  type WrappedStats,
  analyzePromptText,
  computeWrappedStats,
} from './aiParser';

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type DemoProvider = 'claude' | 'gemini' | 'chatgpt';

const SAMPLE_PROMPTS: Record<DemoProvider, string[]> = {
  claude: [
    'Please refactor this TypeScript interface and React useState hook for cleaner streaming state',
    'Thanks! Now design a TypeScript Next.js App Router API handler with zod validation and Postgres schema',
    'FIX THIS TypeScript error in my React component, it is still broken after refactoring',
    'Please review this TypeScript tailwind CSS grid layout and optimize the responsive breakpoints',
    'Build a clean TypeScript SQL query with Supabase RLS policies for multi-tenant workspaces',
    'Why did you drop the TypeScript error boundary? Fix this async hook please',
    'Draft a TypeScript SDK client with retry logic and strict typing',
  ],
  gemini: [
    'Please explain the latest research paper on long-context reasoning models and summarize key tradeoffs',
    'Compare Python FastAPI vs TypeScript Node.js for an AI inference pipeline and outline architecture',
    'Help me study distributed systems consensus concepts and outline architecture tradeoffs',
    'Analyze this startup pitch deck pricing strategy and improve our SEO copywriting',
    'Please analyze these SQL database indexing patterns and explain query planner costs',
    'Write a clear technical overview of TypeScript type inference and modern React compiler patterns',
    'Research Docker and Ubuntu nginx VPS hardening checklist for zero-downtime deploys',
  ],
  chatgpt: [
    'Quick bash one-liner to inspect docker logs on ubuntu linux server',
    'Fix this CSS flexbox alignment issue on Safari mobile right now',
    'Polish this client email to sound sharp and confident, thanks',
    'Convert this JSON payload into a TypeScript interface and zod schema please',
    'Python pandas snippet to deduplicate rows and export clean CSV',
    'Why is git rebase showing a conflict here? STILL BROKEN',
    'TypeScript regex helper for parsing launch pitch links',
  ],
};

function generateDemoExchanges(mode: 'multi' | 'gemini-solo'): NormalizedExchange[] {
  const rand = createSeededRandom(mode === 'multi' ? 20260918 : 20260422);
  const exchanges: NormalizedExchange[] = [];

  // Monthly weights peaking in September (multi) or October (gemini-solo)
  const monthWeights =
    mode === 'multi'
      ? [95, 118, 140, 128, 152, 146, 165, 182, 238, 198, 174, 144]
      : [72, 86, 108, 114, 136, 142, 158, 170, 188, 212, 168, 126];

  // Hour weights peaking strongly around 2 AM (multi) or 11 PM (solo)
  const hourWeights =
    mode === 'multi'
      ? [7, 10, 18, 11, 5, 2, 1, 2, 4, 7, 9, 10, 8, 9, 11, 10, 9, 8, 7, 8, 9, 11, 13, 12]
      : [4, 5, 6, 3, 2, 1, 2, 4, 8, 12, 15, 14, 11, 13, 16, 14, 12, 10, 9, 11, 13, 15, 14, 9];

  const hourTotal = hourWeights.reduce((a, b) => a + b, 0);
  const pickHour = () => {
    let r = rand() * hourTotal;
    for (let h = 0; h < 24; h++) {
      r -= hourWeights[h];
      if (r <= 0) return h;
    }
    return 2;
  };

  // Create a strong deterministic streak in September / October
  const streakStart = new Date(Date.UTC(2026, mode === 'multi' ? 8 : 9, 2));
  const streakLength = mode === 'multi' ? 42 : 34;

  let seq = 0;
  const pushExchange = (provider: DemoProvider, ts: number) => {
    const pool = SAMPLE_PROMPTS[provider];
    const baseText = pool[Math.floor(rand() * pool.length)];
    const extraWords = Math.floor(rand() * 18);
    const userWords = baseText.split(/\s+/).length + extraWords;
    const aiWords = Math.round(userWords * (4.8 + rand() * 5.2));
    const { detectedTopics, politeHits, frustratedHits } = analyzePromptText(baseText);

    exchanges.push({
      id: `demo-${mode}-${seq++}`,
      provider,
      timestamp: ts,
      userText: baseText,
      userWords,
      aiWords,
      detectedTopics,
      politeHits,
      frustratedHits,
    });
  };

  const pickProvider = (): DemoProvider => {
    if (mode === 'gemini-solo') return 'gemini';
    const r = rand();
    if (r < 0.44) return 'claude';
    if (r < 0.77) return 'gemini';
    return 'chatgpt';
  };

  // Guarantee continuous streak days
  for (let d = 0; d < streakLength; d++) {
    const dayDate = new Date(streakStart.getTime() + d * 86_400_000);
    const promptsToday = 3 + Math.floor(rand() * 5);
    for (let p = 0; p < promptsToday; p++) {
      const hour = pickHour();
      const minute = Math.floor(rand() * 60);
      const ts = Date.UTC(
        dayDate.getUTCFullYear(),
        dayDate.getUTCMonth(),
        dayDate.getUTCDate(),
        hour,
        minute
      );
      pushExchange(pickProvider(), ts);
    }
  }

  // Fill remaining 2026 monthly volume with Tuesday / Thursday coding bursts
  for (let month = 0; month < 12; month++) {
    const daysInMonth = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
    const count = monthWeights[month];
    for (let i = 0; i < count; i++) {
      let day = 1 + Math.floor(rand() * daysInMonth);
      // Slight bias toward Tuesday (day 2)
      const probe = new Date(Date.UTC(2026, month, day));
      if (probe.getUTCDay() !== 2 && rand() < 0.24) {
        const diff = (2 - probe.getUTCDay() + 7) % 7;
        day = Math.min(daysInMonth, Math.max(1, day + diff - (day + diff > daysInMonth ? 7 : 0)));
      }
      const hour = pickHour();
      const minute = Math.floor(rand() * 60);
      const ts = Date.UTC(2026, month, day, hour, minute);
      pushExchange(pickProvider(), ts);
    }
  }

  return exchanges.sort((a, b) => a.timestamp - b.timestamp);
}

let cachedMultiStats: WrappedStats | null = null;
let cachedGeminiSoloStats: WrappedStats | null = null;

export function getMultiAiDemoStats(handle = '@alexbuilds'): WrappedStats {
  if (!cachedMultiStats) {
    cachedMultiStats = computeWrappedStats(generateDemoExchanges('multi'), '@alexbuilds', 2026);
  }
  const clean = handle.trim();
  if (!clean || clean === '@alexbuilds') return cachedMultiStats;
  return {
    ...cachedMultiStats,
    handle: clean.startsWith('@') ? clean : `@${clean}`,
  };
}

export function getGeminiSoloDemoStats(handle = '@mayaresearch'): WrappedStats {
  if (!cachedGeminiSoloStats) {
    cachedGeminiSoloStats = computeWrappedStats(
      generateDemoExchanges('gemini-solo'),
      '@mayaresearch',
      2026
    );
  }
  const clean = handle.trim();
  if (!clean || clean === '@mayaresearch') return cachedGeminiSoloStats;
  return {
    ...cachedGeminiSoloStats,
    handle: clean.startsWith('@') ? clean : `@${clean}`,
  };
}
