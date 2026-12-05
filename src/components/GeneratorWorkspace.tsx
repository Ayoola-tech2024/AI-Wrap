import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileArchive,
  ImagePlus,
  Plus,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import {
  type AIProvider,
  type NormalizedExchange,
  type WrappedStats,
  parseUploadedFiles,
} from '../lib/aiParser';
import {
  MAGIC_WRAPPED_PROMPT,
  type MagicPromptEntry,
  buildWrappedStatsFromPromptEntries,
  parseMagicPromptResponse,
} from '../lib/promptParser';
import { PROVIDER_META, getMonogram } from '../lib/wrappedHelpers';
import { convertImageFileToDataUrl } from '../lib/exportImage';

interface UploadedFileEntry {
  id: string;
  name: string;
  sizeBytes: number;
  exchanges: NormalizedExchange[];
  providers: AIProvider[];
}

interface GeneratorWorkspaceProps {
  handle: string;
  onHandleChange: (val: string) => void;
  avatarUrl: string | null;
  onAvatarChange: (url: string | null) => void;
  onGenerateFromExchanges: (exchanges: NormalizedExchange[]) => void;
  onGenerateFromStats: (stats: WrappedStats) => void;
}

type ExportableProvider = 'gemini' | 'claude' | 'chatgpt';

const EXPORT_SHORT_GUIDES: Record<
  ExportableProvider,
  { label: string; url: string; urlLabel: string; fileLabel: string; steps: string[] }
> = {
  gemini: {
    label: 'Gemini',
    url: 'https://takeout.google.com',
    urlLabel: 'takeout.google.com',
    fileLabel: '.zip, MyActivity.json, or MyActivity.html',
    steps: [
      'Open Google Takeout → Deselect all → check My Activity.',
      'Click All activity data included → select Gemini Apps only → choose JSON (HTML also works).',
      'Download the archive once ready and drop it in Step 2 below.',
    ],
  },
  claude: {
    label: 'Claude',
    url: 'https://claude.ai/settings/privacy',
    urlLabel: 'claude.ai/settings/privacy',
    fileLabel: '.zip or conversations.json',
    steps: [
      'Open Claude Privacy Settings and click Export data.',
      'Download the .zip emailed by Anthropic and drop it in Step 2 below.',
    ],
  },
  chatgpt: {
    label: 'ChatGPT',
    url: 'https://chatgpt.com/#settings/DataControls',
    urlLabel: 'chatgpt.com/#settings/DataControls',
    fileLabel: '.zip or conversations.json',
    steps: [
      'Open ChatGPT Settings → Data Controls → click Export data.',
      'Download the .zip emailed by OpenAI and drop it in Step 2 below.',
    ],
  },
};

const AI_QUICK_LINKS: { id: AIProvider; label: string; url: string }[] = [
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com/app' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/new' },
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 'cursor', label: 'Cursor', url: 'https://cursor.com' },
  { id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai' },
  { id: 'deepseek', label: 'DeepSeek', url: 'https://chat.deepseek.com' },
  { id: 'grok', label: 'Grok', url: 'https://grok.com' },
];

function formatFileSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function GeneratorWorkspace({
  handle,
  onHandleChange,
  avatarUrl,
  onAvatarChange,
  onGenerateFromExchanges,
  onGenerateFromStats,
}: GeneratorWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [inputMode, setInputMode] = useState<'prompt' | 'upload'>('prompt');

  // Magic Prompt state
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPromptText, setShowPromptText] = useState(false);
  const [pasteDraft, setPasteDraft] = useState('');
  const [stackedPromptEntries, setStackedPromptEntries] = useState<MagicPromptEntry[]>([]);
  const [stackNotice, setStackNotice] = useState<string | null>(null);
  const [promptError, setPromptError] = useState<string | null>(null);

  // Archive Upload state
  const [exportTab, setExportTab] = useState<ExportableProvider>('gemini');
  const [fileEntries, setFileEntries] = useState<UploadedFileEntry[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const draftParsed = pasteDraft.trim() ? parseMagicPromptResponse(pasteDraft) : [];
  const combinedPromptEntries = (() => {
    const map = new Map<AIProvider, MagicPromptEntry>();
    for (const e of stackedPromptEntries) map.set(e.provider, e);
    for (const e of draftParsed) map.set(e.provider, e);
    return Array.from(map.values());
  })();

  const allFileExchanges = fileEntries.flatMap((e) => e.exchanges);
  const detectedFileProviders = Array.from(
    new Set(fileEntries.flatMap((e) => e.providers))
  ) as AIProvider[];

  const commitParsedEntries = (parsed: MagicPromptEntry[]) => {
    setStackedPromptEntries((prev) => {
      const map = new Map<AIProvider, MagicPromptEntry>();
      for (const item of prev) map.set(item.provider, item);
      for (const item of parsed) map.set(item.provider, item);
      return Array.from(map.values());
    });
    setPasteDraft('');
    setPromptError(null);
    const names = parsed.map((p) => PROVIDER_META[p.provider].name).join(' & ');
    setStackNotice(`Stacked ${names}! Paste another AI or generate now.`);
  };

  const handleDraftChange = (nextValue: string) => {
    setPromptError(null);
    if (nextValue.includes('{') && nextValue.includes('}')) {
      const parsed = parseMagicPromptResponse(nextValue);
      if (parsed.length > 0) {
        commitParsedEntries(parsed);
        return;
      }
    }
    setPasteDraft(nextValue);
  };

  const handleDraftPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted) return;
    const parsed = parseMagicPromptResponse(pasted);
    if (parsed.length > 0) {
      e.preventDefault();
      commitParsedEntries(parsed);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(MAGIC_WRAPPED_PROMPT);
      } else {
        const ta = document.createElement('textarea');
        ta.value = MAGIC_WRAPPED_PROMPT;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2600);
    } catch {
      setShowPromptText(true);
    }
  };

  const handleAddDraftToStack = () => {
    if (!pasteDraft.trim()) {
      setPromptError('Paste your AI’s JSON reply first, then stack another AI.');
      return;
    }
    const parsed = parseMagicPromptResponse(pasteDraft);
    if (parsed.length === 0) {
      setPromptError(
        'Could not find a valid Wrapped JSON block in that reply. Copy the full JSON response from Gemini, Claude, or ChatGPT.'
      );
      return;
    }
    commitParsedEntries(parsed);
  };

  const removeStackedProvider = (provider: AIProvider) => {
    setStackedPromptEntries((prev) => prev.filter((item) => item.provider !== provider));
    setStackNotice(null);
  };

  const handleGenerateFromPrompt = () => {
    if (combinedPromptEntries.length === 0) {
      setPromptError(
        pasteDraft.trim()
          ? 'Could not detect Wrapped JSON in your pasted text. Paste the JSON block your AI replied with.'
          : 'Copy the Magic Prompt in Step 1, send it to your AI, and paste its reply in Step 2 — or try a 1-tap demo below.'
      );
      return;
    }
    setPromptError(null);
    const stats = buildWrappedStatsFromPromptEntries(
      combinedPromptEntries,
      handle.trim() || '@ai-builder'
    );
    onGenerateFromStats(stats);
  };

  const processFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setIsParsing(true);
    setUploadError(null);

    try {
      const nextEntries: UploadedFileEntry[] = [];
      const unrecognizedFiles: string[] = [];

      for (const file of incoming) {
        try {
          const parsed = await parseUploadedFiles([file]);
          if (parsed.length === 0) {
            unrecognizedFiles.push(file.name);
            continue;
          }
          const providers = Array.from(new Set(parsed.map((p) => p.provider)));
          nextEntries.push({
            id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
            name: file.name,
            sizeBytes: file.size,
            exchanges: parsed,
            providers,
          });
        } catch {
          unrecognizedFiles.push(file.name);
        }
      }

      if (nextEntries.length > 0) {
        setFileEntries((prev) => [...prev, ...nextEntries]);
      }

      if (unrecognizedFiles.length > 0) {
        setUploadError(
          `Could not find Gemini, Claude, or ChatGPT chats in: ${unrecognizedFiles.join(', ')}. Follow Step 1 above or switch to Instant Prompt.`
        );
      }
    } finally {
      setIsParsing(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await convertImageFileToDataUrl(file, 256);
      onAvatarChange(dataUrl);
    } catch {
      // Ignore unreadable image
    }
    e.target.value = '';
  };

  const handleGenerateFromFiles = () => {
    if (allFileExchanges.length === 0) {
      setUploadError(
        'Drop at least one export file in Step 2 first — or switch to Instant Prompt (10 sec).'
      );
      return;
    }
    onGenerateFromExchanges(allFileExchanges);
  };

  const currentGuide = EXPORT_SHORT_GUIDES[exportTab];

  return (
    <div
      id="get-started"
      className="mt-7 rounded-3xl bg-[#13161F] border border-white/12 overflow-hidden divide-y divide-white/10 scroll-mt-24"
    >
      {/* Unified Header Row: Mode Switcher */}
      <div className="px-5 py-3.5 bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Choose how to generate your AI Wrapped"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B0D12] border border-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'prompt'}
            onClick={() => setInputMode('prompt')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] ${
              inputMode === 'prompt'
                ? 'bg-[#FFB800] text-[#0B0D12]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Instant Prompt (10 sec)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'upload'}
            onClick={() => setInputMode('upload')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800] ${
              inputMode === 'upload'
                ? 'bg-[#EAE3D2] text-[#0B0D12]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Exact File Export</span>
          </button>
        </div>

        <span className="font-mono text-[11px] text-zinc-500 hidden sm:inline">
          {inputMode === 'prompt' ? 'Zero Takeout wait' : 'Full .zip / .json parsing'}
        </span>
      </div>

      {/* MODE 1: INSTANT MAGIC PROMPT (Clean hairline-divided Steps 1 & 2) */}
      {inputMode === 'prompt' && (
        <div role="tabpanel" className="divide-y divide-white/10">
          {/* Step 1 */}
          <div className="p-5">
            <div className="flex items-start gap-3">
              <span className="font-mono text-[11px] font-bold text-[#FFB800] pt-1 shrink-0 tabular-nums">
                01.
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-base text-white">
                    Copy the Magic Prompt &amp; send it to your AI
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowPromptText((prev) => !prev)}
                    aria-expanded={showPromptText}
                    className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <span>{showPromptText ? 'Hide' : 'Preview'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${showPromptText ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="h-10 px-4 rounded-xl bg-[#FFB800] hover:bg-[#ffc633] text-[#0B0D12] font-display font-extrabold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Prompt Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Magic Prompt</span>
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-zinc-400">
                    <span>Open:</span>
                    {AI_QUICK_LINKS.map((link, idx) => (
                      <span key={link.id} className="inline-flex items-center gap-3">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-zinc-200 hover:text-[#38E4FF] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                        </a>
                        {idx < AI_QUICK_LINKS.length - 1 && (
                          <span className="text-zinc-700" aria-hidden="true">·</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {showPromptText && (
                  <pre className="mt-3 p-3.5 rounded-2xl bg-[#0B0D12] border border-white/10 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
                    {MAGIC_WRAPPED_PROMPT}
                  </pre>
                )}
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-5">
            <div className="flex items-start gap-3">
              <span className="font-mono text-[11px] font-bold text-[#38E4FF] pt-1 shrink-0 tabular-nums">
                02.
              </span>
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="magic-prompt-paste"
                  className="block font-display font-bold text-base text-white"
                >
                  Paste your AI&apos;s JSON reply
                </label>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Auto-strips markdown &amp; chat text. Works with Gemini, Claude, ChatGPT, Cursor,
                  Perplexity, DeepSeek &amp; Grok — paste one by one to stack.
                </p>

                {/* Removable Stacked Provider Chips ABOVE textarea */}
                {stackedPromptEntries.length > 0 && (
                  <div
                    data-testid="stacked-provider-chips"
                    className="mt-2.5 flex flex-wrap items-center gap-2"
                  >
                    {stackedPromptEntries.map((entry) => {
                      const meta = PROVIDER_META[entry.provider];
                      return (
                        <span
                          key={entry.provider}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B0D12] border border-white/15 font-mono text-xs font-bold text-white"
                        >
                          <Check
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: meta.color }}
                            aria-hidden="true"
                          />
                          <span>
                            {meta.name} ({entry.prompts.toLocaleString('en-US')} prompts)
                          </span>
                          <button
                            type="button"
                            onClick={() => removeStackedProvider(entry.provider)}
                            aria-label={`Remove ${meta.name}`}
                            className="ml-0.5 p-0.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </span>
                      );
                    })}
                    <span className="font-mono text-[11px] text-[#FFB800]">
                      {stackedPromptEntries.length >= 2 ? 'Multi-AI Showdown' : 'Solo Loyalty'}
                    </span>
                  </div>
                )}

                <textarea
                  id="magic-prompt-paste"
                  rows={3}
                  value={pasteDraft}
                  onPaste={handleDraftPaste}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder={
                    stackedPromptEntries.length > 0
                      ? 'Paste a 2nd or 3rd AI reply to stack (e.g. Claude or ChatGPT)...'
                      : 'Paste the JSON reply here... (e.g. ```json { "provider": "gemini", ... } ```)'
                  }
                  className="mt-2.5 w-full rounded-2xl bg-[#0B0D12] border border-white/12 focus:border-[#FFB800] p-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition-colors resize-y"
                />

                {stackNotice && !promptError && (
                  <p className="mt-2 text-xs font-mono text-[#38E4FF]">{stackNotice}</p>
                )}

                {draftParsed.length > 0 && combinedPromptEntries.length < 7 && (
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddDraftToStack}
                      className="text-xs font-mono font-bold text-zinc-200 hover:text-[#38E4FF] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stack this AI</span>
                    </button>
                  </div>
                )}

                {promptError && (
                  <p role="alert" className="mt-2.5 text-xs text-[#FF6B4A] font-medium">
                    {promptError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: EXACT FILE EXPORT (Steps BEFORE Upload, cleanly hairline-divided) */}
      {inputMode === 'upload' && (
        <div role="tabpanel" className="divide-y divide-white/10">
          {/* Step 1: Instructions FIRST */}
          <div className="p-5">
            <div className="flex items-start gap-3">
              <span className="font-mono text-[11px] font-bold text-[#FFB800] pt-1 shrink-0 tabular-nums">
                01.
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-base text-white">
                    First, download your chat export
                  </h2>
                  <div
                    role="tablist"
                    aria-label="Export instructions by AI provider"
                    className="inline-flex items-center gap-1 text-xs font-mono"
                  >
                    {(['gemini', 'claude', 'chatgpt'] as ExportableProvider[]).map((prov) => (
                      <button
                        key={prov}
                        type="button"
                        role="tab"
                        aria-selected={exportTab === prov}
                        onClick={() => setExportTab(prov)}
                        className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          exportTab === prov
                            ? 'bg-[#FFB800] text-[#0B0D12] font-bold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {EXPORT_SHORT_GUIDES[prov].label}
                      </button>
                    ))}
                  </div>
                </div>

                <ol className="mt-3 space-y-1.5 text-xs sm:text-sm text-zinc-300">
                  {currentGuide.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="font-mono text-[11px] text-zinc-500 mt-0.5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                  <a
                    href={currentGuide.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#38E4FF] hover:underline inline-flex items-center gap-1.5"
                  >
                    <span>Open {currentGuide.urlLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setInputMode('prompt')}
                    className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Taking too long? Use Instant Prompt →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Upload Dropzone SECOND */}
          <div className="p-5">
            <div className="flex items-start gap-3">
              <span className="font-mono text-[11px] font-bold text-[#38E4FF] pt-1 shrink-0 tabular-nums">
                02.
              </span>
              <div className="flex-1 min-w-0">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.length) {
                      void processFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`rounded-2xl border border-dashed p-4 transition-colors ${
                    isDragging
                      ? 'border-[#FFB800] bg-[#FFB800]/[0.06]'
                      : 'border-white/20 bg-[#0B0D12] hover:border-white/35'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".zip,.json,.html"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void processFiles(e.target.files);
                      }
                      e.target.value = '';
                    }}
                    aria-label="Upload Gemini, Claude, or ChatGPT export files"
                    className="sr-only"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-display font-bold text-sm text-white">
                        {isParsing
                          ? 'Parsing exports locally...'
                          : 'Drop your export file(s) here'}
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Accepts <span className="font-mono text-zinc-300">{currentGuide.fileLabel}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isParsing}
                      className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {fileEntries.length > 0 ? 'Add more files' : 'Browse files'}
                    </button>
                  </div>

                  {detectedFileProviders.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                        {detectedFileProviders.map((prov) => (
                          <span key={prov} className="inline-flex items-center gap-1 text-[#FFB800] font-bold">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            {PROVIDER_META[prov].name} Detected
                          </span>
                        ))}
                        <span className="text-zinc-400">
                          · {detectedFileProviders.length >= 2 ? 'Multi-AI Showdown' : 'Solo Loyalty'}
                        </span>
                      </div>

                      <ul className="space-y-1.5">
                        {fileEntries.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-2 text-xs text-zinc-300"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileArchive className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                              <span className="font-mono truncate">{entry.name}</span>
                              <span className="text-zinc-500 whitespace-nowrap shrink-0 tabular-nums">
                                ({formatFileSize(entry.sizeBytes)} · {entry.exchanges.length} prompts)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setFileEntries((prev) => prev.filter((item) => item.id !== entry.id))
                              }
                              aria-label={`Remove ${entry.name}`}
                              className="p-1 text-zinc-500 hover:text-white cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {uploadError && (
                  <p role="alert" className="mt-2.5 text-xs text-[#FF6B4A] font-medium">
                    {uploadError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3 Footer Row: Handle + Avatar + Primary Generate CTA */}
      <div className="p-5 bg-white/[0.02] space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex-1">
            <label htmlFor="handle-input" className="sr-only">
              Handle (optional)
            </label>
            <input
              id="handle-input"
              type="text"
              value={handle}
              onChange={(e) => onHandleChange(e.target.value)}
              placeholder="@yourhandle (optional)"
              maxLength={32}
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-xs sm:text-sm font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FFB800] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="sr-only"
              aria-label="Upload profile photo"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="h-11 px-3 rounded-xl bg-[#0B0D12] border border-white/12 hover:border-white/30 text-xs font-medium text-zinc-200 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Uploaded avatar preview"
                  className="w-6 h-6 rounded-md object-cover shrink-0"
                />
              ) : (
                <span className="w-6 h-6 rounded-md bg-[#FFB800] text-[#0B0D12] font-display font-extrabold text-[11px] flex items-center justify-center shrink-0">
                  {getMonogram(handle || '@ai')}
                </span>
              )}
              <span>{avatarUrl ? 'Change photo' : 'Photo'}</span>
              <ImagePlus className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
            </button>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => onAvatarChange(null)}
                aria-label="Remove uploaded profile photo"
                className="h-11 w-11 rounded-xl bg-[#0B0D12] border border-white/12 hover:border-white/30 flex items-center justify-center text-zinc-400 hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={inputMode === 'prompt' ? handleGenerateFromPrompt : handleGenerateFromFiles}
          disabled={isParsing}
          className="w-full h-13 px-6 rounded-2xl bg-[#FFB800] hover:bg-[#ffc633] active:scale-[0.99] text-[#0B0D12] font-display font-extrabold text-base tracking-tight flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>
            {inputMode === 'prompt'
              ? combinedPromptEntries.length > 0
                ? `Generate My 2026 Wrapped (${combinedPromptEntries.length} ${combinedPromptEntries.length === 1 ? 'AI' : 'AIs'} ready)`
                : 'Generate My 2026 Wrapped'
              : allFileExchanges.length > 0
                ? `Generate My 2026 Wrapped (${allFileExchanges.length.toLocaleString('en-US')} prompts)`
                : 'Generate My 2026 Wrapped'}
          </span>
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
