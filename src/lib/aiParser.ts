import JSZip from 'jszip';
import LZString from 'lz-string';

export type AIProvider =
  | 'gemini'
  | 'claude'
  | 'chatgpt'
  | 'cursor'
  | 'perplexity'
  | 'deepseek'
  | 'grok';

export const ALL_AI_PROVIDERS: AIProvider[] = [
  'gemini',
  'claude',
  'chatgpt',
  'cursor',
  'perplexity',
  'deepseek',
  'grok',
];

export interface NormalizedExchange {
  id: string;
  provider: AIProvider;
  timestamp: number; // Unix ms
  userText: string;
  userWords: number;
  aiWords: number;
  detectedTopics: string[];
  politeHits: number;
  frustratedHits: number;
}

export interface ProviderBreakdown {
  provider: AIProvider;
  label: string;
  prompts: number;
  percentage: number;
  roleTitle: string;
}

export interface WrappedStats {
  handle: string;
  periodLabel: string; // "2026" or "All-Time"
  providersUsed: AIProvider[];
  providerBreakdown: ProviderBreakdown[];
  totalPrompts: number;
  totalUserWords: number;
  totalAiWords: number;
  activeDays: number;
  longestStreak: number;
  bestMonth: string;
  bestDayOfWeek: string;
  peakHour: number;
  nightOwlPercentage: number;
  monthlyCounts: number[]; // length 12 (Jan - Dec)
  hourlyCounts: number[]; // length 24
  dailyActivityMap: Record<string, number>; // "YYYY-MM-DD": count
  politenessScore: number; // 0 - 100
  politeCount: number;
  frustratedCount: number;
  avgPromptWords: number;
  topTopics: { name: string; percentage: number; count: number }[];
  archetype: string;
  percentileBadge: string;
  vibeTag: string;
  customRoast?: string;
}

const TOPIC_RULES: { name: string; pattern: RegExp }[] = [
  { name: 'TypeScript', pattern: /\b(typescript|\.tsx?|interface\s+\w+|zod|trpc)\b/i },
  { name: 'JavaScript', pattern: /\b(javascript|\.jsx?|node\.?js|npm|bun|pnpm)\b/i },
  { name: 'React / Next.js', pattern: /\b(react|next\.?js|tailwind|useState|useEffect|vercel)\b/i },
  { name: 'Python', pattern: /\b(python|\.py\b|pandas|fastapi|django|pytorch|pip)\b/i },
  { name: 'SQL / Database', pattern: /\b(sql|postgres|supabase|prisma|mongodb|query|schema)\b/i },
  { name: 'Shell / DevOps', pattern: /\b(bash|zsh|docker|ubuntu|ssh|linux|nginx|vps|git)\b/i },
  { name: 'HTML / CSS', pattern: /\b(html|css|flexbox|grid|keyframes|svg)\b/i },
  { name: 'Writing & Docs', pattern: /\b(essay|email|rewrite|summarize|draft|caption|article)\b/i },
  { name: 'Business & Pitch', pattern: /\b(startup|pitch|pricing|client|invoice|marketing|seo)\b/i },
  { name: 'Study & Research', pattern: /\b(explain|study|exam|assignment|research|paper|concept)\b/i },
];

const POLITE_REGEX = /\b(please|pls|thank you|thanks|appreciate|kindly)\b/gi;
const FRUSTRATED_REGEX = /\b(fix this|still broken|doesn'?t work|not working|wrong|error|wtf|why did you)\b/gi;

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

export function analyzePromptText(text: string) {
  const detectedTopics: string[] = [];
  for (const rule of TOPIC_RULES) {
    if (rule.pattern.test(text)) detectedTopics.push(rule.name);
  }
  const politeHits = (text.match(POLITE_REGEX) || []).length;
  const capsBursts = (text.match(/\b[A-Z]{4,}\b/g) || []).filter(
    (w) =>
      ![
        'HTML', 'CSS', 'JSON', 'API', 'SQL', 'HTTP', 'HTTPS',
        'URL', 'JWT', 'SDK', 'CLI', 'VPS', 'UI', 'UX', 'AI',
      ].includes(w)
  ).length;
  const frustratedHits = (text.match(FRUSTRATED_REGEX) || []).length + capsBursts;

  return { detectedTopics, politeHits, frustratedHits };
}

// 1. ChatGPT conversations.json parser (walks active branch from current_node)
export function parseChatGPTJson(raw: any[]): NormalizedExchange[] {
  const results: NormalizedExchange[] = [];

  for (const conv of raw) {
    if (!conv?.mapping || !conv?.current_node) continue;
    const orderedNodes: any[] = [];
    const visited = new Set<string>();
    let cursor: string | null = conv.current_node;

    while (cursor && !visited.has(cursor)) {
      visited.add(cursor);
      const node = conv.mapping[cursor];
      if (!node) break;
      orderedNodes.push(node);
      cursor = node.parent || null;
    }
    orderedNodes.reverse();

    for (let i = 0; i < orderedNodes.length; i++) {
      const msg = orderedNodes[i]?.message;
      if (!msg || msg.author?.role !== 'user') continue;

      const parts = Array.isArray(msg.content?.parts) ? msg.content.parts : [];
      const userText = parts.filter((p: unknown) => typeof p === 'string').join('\n').trim();
      if (!userText) continue;

      let aiWords = 0;
      const nextMsg = orderedNodes[i + 1]?.message;
      if (nextMsg?.author?.role === 'assistant' && Array.isArray(nextMsg.content?.parts)) {
        const aiText = nextMsg.content.parts.filter((p: unknown) => typeof p === 'string').join('\n');
        aiWords = countWords(aiText);
      }

      const tsSec = msg.create_time || conv.create_time || 0;
      const timestamp = tsSec > 1e11 ? tsSec : tsSec * 1000;
      if (!timestamp) continue;

      const { detectedTopics, politeHits, frustratedHits } = analyzePromptText(userText);
      results.push({
        id: `chatgpt-${msg.id || timestamp}-${userText.slice(0, 24)}`,
        provider: 'chatgpt',
        timestamp,
        userText,
        userWords: countWords(userText),
        aiWords,
        detectedTopics,
        politeHits,
        frustratedHits,
      });
    }
  }
  return results;
}

// 2. Claude conversations.json parser
export function parseClaudeJson(raw: any[]): NormalizedExchange[] {
  const results: NormalizedExchange[] = [];

  for (const conv of raw) {
    const messages = conv?.chat_messages;
    if (!Array.isArray(messages)) continue;

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (msg?.sender !== 'human') continue;

      let userText = typeof msg.text === 'string' ? msg.text : '';
      if (!userText && Array.isArray(msg.content)) {
        userText = msg.content
          .filter((b: any) => b?.type === 'text' && typeof b.text === 'string')
          .map((b: any) => b.text)
          .join('\n');
      }
      userText = userText.trim();
      if (!userText) continue;

      let aiWords = 0;
      const nextMsg = messages[i + 1];
      if (nextMsg?.sender === 'assistant') {
        const aiText =
          typeof nextMsg.text === 'string'
            ? nextMsg.text
            : Array.isArray(nextMsg.content)
              ? nextMsg.content
                  .filter((b: any) => b?.type === 'text')
                  .map((b: any) => b.text)
                  .join('\n')
              : '';
        aiWords = countWords(aiText);
      }

      const timestamp = Date.parse(msg.created_at || conv.created_at || '');
      if (Number.isNaN(timestamp)) continue;

      const { detectedTopics, politeHits, frustratedHits } = analyzePromptText(userText);
      results.push({
        id: `claude-${msg.uuid || timestamp}-${userText.slice(0, 24)}`,
        provider: 'claude',
        timestamp,
        userText,
        userWords: countWords(userText),
        aiWords,
        detectedTopics,
        politeHits,
        frustratedHits,
      });
    }
  }
  return results;
}

// 3. Gemini Takeout MyActivity.json parser
export function parseGeminiJson(raw: any[]): NormalizedExchange[] {
  const results: NormalizedExchange[] = [];

  for (const item of raw) {
    const title = typeof item?.title === 'string' ? item.title : '';
    const isGemini =
      item?.header === 'Gemini Apps' ||
      (Array.isArray(item?.products) && item.products.includes('Gemini Apps')) ||
      /^Prompted\s+/i.test(title);

    if (!isGemini || !/^Prompted\s+/i.test(title)) continue;

    const userText = title.replace(/^Prompted\s+/i, '').trim();
    if (!userText) continue;

    const timestamp = Date.parse(item.time || '');
    if (Number.isNaN(timestamp)) continue;

    let aiWords = 0;
    if (Array.isArray(item.safeHtmlItem)) {
      const htmlCombined = item.safeHtmlItem.map((s: any) => s?.html || '').join(' ');
      aiWords = countWords(stripHtml(htmlCombined));
    }

    const { detectedTopics, politeHits, frustratedHits } = analyzePromptText(userText);
    results.push({
      id: `gemini-${timestamp}-${userText.slice(0, 24)}`,
      provider: 'gemini',
      timestamp,
      userText,
      userWords: countWords(userText),
      aiWords: aiWords || Math.round(countWords(userText) * 4.5),
      detectedTopics,
      politeHits,
      frustratedHits,
    });
  }
  return results;
}

// 4. Gemini Takeout MyActivity.html fallback parser
export function parseGeminiHtml(htmlText: string): NormalizedExchange[] {
  const results: NormalizedExchange[] = [];

  const extractCellTexts = (): string[] => {
    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(htmlText, 'text/html');
      return Array.from(doc.querySelectorAll('.content-cell')).map((c) => c.textContent || '');
    }
    const matches = htmlText.match(/<div[^>]*class="[^"]*content-cell[^"]*"[^>]*>[\s\S]*?<\/div>/gi) || [];
    return matches.map((block) =>
      block
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]*>/g, '\n')
        .replace(/&nbsp;/g, ' ')
    );
  };

  const cellTexts = extractCellTexts();

  for (const text of cellTexts) {
    if (!text.includes('Prompted ')) continue;
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const promptLine = lines.find((l) => l.startsWith('Prompted '));
    const dateLine = lines[lines.length - 1];
    if (!promptLine || !dateLine) continue;

    const userText = promptLine.replace(/^Prompted\s+/i, '').trim();
    const timestamp = Date.parse(dateLine.replace(/\s+[A-Z]{2,5}$/, ''));
    if (!userText || Number.isNaN(timestamp)) continue;

    const { detectedTopics, politeHits, frustratedHits } = analyzePromptText(userText);
    results.push({
      id: `gemini-html-${timestamp}-${userText.slice(0, 24)}`,
      provider: 'gemini',
      timestamp,
      userText,
      userWords: countWords(userText),
      aiWords: Math.round(countWords(userText) * 4.5),
      detectedTopics,
      politeHits,
      frustratedHits,
    });
  }
  return results;
}

// Main entry point: accepts mixed ZIP, JSON, or HTML files
export async function parseUploadedFiles(files: File[]): Promise<NormalizedExchange[]> {
  const collected: NormalizedExchange[] = [];

  const routeJsonPayload = (parsed: unknown) => {
    if (!Array.isArray(parsed) || parsed.length === 0) return;
    const sample = parsed.find((x) => x && typeof x === 'object') as any;
    if (!sample) return;

    if (sample.mapping && sample.current_node) {
      collected.push(...parseChatGPTJson(parsed));
    } else if (Array.isArray(sample.chat_messages)) {
      collected.push(...parseClaudeJson(parsed));
    } else if (sample.header === 'Gemini Apps' || typeof sample.title === 'string') {
      collected.push(...parseGeminiJson(parsed));
    }
  };

  for (const file of files) {
    const lower = file.name.toLowerCase();

    if (lower.endsWith('.zip')) {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter((f) => !f.dir && !f.name.includes('__MACOSX'));

      for (const entry of entries) {
        const entryLower = entry.name.toLowerCase();
        if (entryLower.endsWith('.json')) {
          try {
            const content = await entry.async('string');
            routeJsonPayload(JSON.parse(content));
          } catch {
            // Skip non-conversation JSON metadata files
          }
        } else if (entryLower.endsWith('myactivity.html')) {
          const html = await entry.async('string');
          collected.push(...parseGeminiHtml(html));
        }
      }
    } else if (lower.endsWith('.json')) {
      const content = await file.text();
      routeJsonPayload(JSON.parse(content));
    } else if (lower.endsWith('.html')) {
      const html = await file.text();
      collected.push(...parseGeminiHtml(html));
    }
  }

  const uniqueMap = new Map<string, NormalizedExchange>();
  for (const item of collected) {
    if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
  }

  return Array.from(uniqueMap.values()).sort((a, b) => a.timestamp - b.timestamp);
}

// Aggregate NormalizedExchange[] into final WrappedStats
export function computeWrappedStats(
  allExchanges: NormalizedExchange[],
  handle = '@ai-builder',
  targetYear = 2026
): WrappedStats {
  const yearFiltered = allExchanges.filter(
    (e) => new Date(e.timestamp).getFullYear() === targetYear
  );
  const useYear = yearFiltered.length >= 5;
  const dataset = useYear ? yearFiltered : allExchanges;
  const periodLabel = useYear ? String(targetYear) : 'All-Time';

  const monthlyCounts = Array(12).fill(0);
  const hourlyCounts = Array(24).fill(0);
  const weekdayCounts = Array(7).fill(0);
  const dailyActivityMap: Record<string, number> = {};
  const providerCounts: Record<AIProvider, number> = {
    gemini: 0,
    claude: 0,
    chatgpt: 0,
    cursor: 0,
    perplexity: 0,
    deepseek: 0,
    grok: 0,
  };
  const topicCounts: Record<string, number> = {};

  let totalUserWords = 0;
  let totalAiWords = 0;
  let politeCount = 0;
  let frustratedCount = 0;

  for (const ex of dataset) {
    const d = new Date(ex.timestamp);
    monthlyCounts[d.getMonth()]++;
    hourlyCounts[d.getHours()]++;
    weekdayCounts[d.getDay()]++;

    const dayKey = d.toISOString().slice(0, 10);
    dailyActivityMap[dayKey] = (dailyActivityMap[dayKey] || 0) + 1;

    providerCounts[ex.provider]++;
    totalUserWords += ex.userWords;
    totalAiWords += ex.aiWords;
    politeCount += ex.politeHits;
    frustratedCount += ex.frustratedHits;

    for (const topic of ex.detectedTopics) {
      topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    }
  }

  // Longest streak calculation
  const sortedDays = Object.keys(dailyActivityMap).sort();
  let longestStreak = sortedDays.length > 0 ? 1 : 0;
  let currentStreak = longestStreak;

  for (let i = 1; i < sortedDays.length; i++) {
    const prev = Date.parse(sortedDays[i - 1]);
    const curr = Date.parse(sortedDays[i]);
    const diffDays = Math.round((curr - prev) / 86_400_000);
    if (diffDays === 1) {
      currentStreak++;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 1;
    }
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const bestMonthIdx = monthlyCounts.indexOf(Math.max(...monthlyCounts));
  const bestDayIdx = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const peakHour = hourlyCounts.indexOf(Math.max(...hourlyCounts));

  const nightPrompts =
    hourlyCounts[0] + hourlyCounts[1] + hourlyCounts[2] + hourlyCounts[3] + hourlyCounts[4];
  const totalPrompts = dataset.length;
  const nightOwlPercentage = totalPrompts ? Math.round((nightPrompts / totalPrompts) * 100) : 0;

  const roleMap: Record<AIProvider, { label: string; roleTitle: string }> = {
    gemini: { label: 'Gemini', roleTitle: 'The Deep Researcher' },
    claude: { label: 'Claude', roleTitle: 'The Heavy Builder' },
    chatgpt: { label: 'ChatGPT', roleTitle: 'The Quick Fixer' },
    cursor: { label: 'Cursor', roleTitle: 'The IDE Co-Pilot' },
    perplexity: { label: 'Perplexity', roleTitle: 'The Fact Hunter' },
    deepseek: { label: 'DeepSeek', roleTitle: 'The Reasoning Engine' },
    grok: { label: 'Grok', roleTitle: 'The Live Pulse' },
  };

  const providerBreakdown: ProviderBreakdown[] = ALL_AI_PROVIDERS
    .filter((p) => providerCounts[p] > 0)
    .map((p) => ({
      provider: p,
      label: roleMap[p].label,
      prompts: providerCounts[p],
      percentage: Math.round((providerCounts[p] / Math.max(1, totalPrompts)) * 100),
      roleTitle: roleMap[p].roleTitle,
    }))
    .sort((a, b) => b.prompts - a.prompts);

  const totalTopicHits = Object.values(topicCounts).reduce((a, b) => a + b, 0) || 1;
  const topTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.max(4, Math.round((count / totalTopicHits) * 100)),
    }));

  const politenessScore =
    politeCount + frustratedCount === 0
      ? 78
      : Math.round((politeCount / (politeCount + frustratedCount)) * 100);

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

  return {
    handle: cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`,
    periodLabel,
    providersUsed: providerBreakdown.map((p) => p.provider),
    providerBreakdown,
    totalPrompts,
    totalUserWords,
    totalAiWords,
    activeDays: sortedDays.length,
    longestStreak,
    bestMonth: months[bestMonthIdx] || 'September',
    bestDayOfWeek: weekdays[bestDayIdx] || 'Tue',
    peakHour,
    nightOwlPercentage,
    monthlyCounts,
    hourlyCounts,
    dailyActivityMap,
    politenessScore,
    politeCount,
    frustratedCount,
    avgPromptWords: totalPrompts ? Math.round(totalUserWords / totalPrompts) : 0,
    topTopics: topTopics.length ? topTopics : [{ name: 'General AI', percentage: 100, count: totalPrompts }],
    archetype,
    percentileBadge,
    vibeTag,
  };
}

// Stateless URL compression for zero-database sharing (?d=...)
export function encodeStatsToUrlParam(stats: WrappedStats): string {
  const compact = { ...stats, dailyActivityMap: {} };
  return LZString.compressToEncodedURIComponent(JSON.stringify(compact));
}

export function decodeStatsFromUrlParam(param: string): WrappedStats | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(param);
    return json ? (JSON.parse(json) as WrappedStats) : null;
  } catch {
    return null;
  }
}

// Stateless Battle URL compression (?b=...) encoding both contenders
export function encodeBattleToUrlParam(left: WrappedStats, right: WrappedStats): string {
  const compactLeft = { ...left, dailyActivityMap: {} };
  const compactRight = { ...right, dailyActivityMap: {} };
  return LZString.compressToEncodedURIComponent(
    JSON.stringify({ l: compactLeft, r: compactRight })
  );
}

export function decodeBattleFromUrlParam(
  param: string
): { left: WrappedStats; right: WrappedStats } | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(param);
    if (!json) return null;
    const parsed = JSON.parse(json) as { l?: WrappedStats; r?: WrappedStats };
    if (
      parsed?.l &&
      parsed?.r &&
      typeof parsed.l.totalPrompts === 'number' &&
      typeof parsed.r.totalPrompts === 'number'
    ) {
      return { left: parsed.l, right: parsed.r };
    }
    return null;
  } catch {
    return null;
  }
}
