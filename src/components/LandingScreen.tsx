import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  FileArchive,
  ImagePlus,
  Lock,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  type AIProvider,
  type NormalizedExchange,
  parseUploadedFiles,
} from '../lib/aiParser';
import { getMultiAiDemoStats } from '../lib/demoData';
import { PROVIDER_META, getMonogram } from '../lib/wrappedHelpers';
import { BentoCard } from './BentoCard';
import { ExportGuide } from './ExportGuide';

interface UploadedFileEntry {
  id: string;
  name: string;
  sizeBytes: number;
  exchanges: NormalizedExchange[];
  providers: AIProvider[];
}

interface LandingScreenProps {
  handle: string;
  onHandleChange: (val: string) => void;
  avatarUrl: string | null;
  onAvatarChange: (url: string | null) => void;
  onGenerateFromExchanges: (exchanges: NormalizedExchange[]) => void;
  onLaunchMultiDemo: () => void;
  onLaunchSoloDemo: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function LandingScreen({
  handle,
  onHandleChange,
  avatarUrl,
  onAvatarChange,
  onGenerateFromExchanges,
  onLaunchMultiDemo,
  onLaunchSoloDemo,
}: LandingScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [entries, setEntries] = useState<UploadedFileEntry[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allExchanges = entries.flatMap((e) => e.exchanges);
  const detectedProviders = Array.from(
    new Set(entries.flatMap((e) => e.providers))
  ) as AIProvider[];

  const previewStats = getMultiAiDemoStats(handle.trim() || '@alexbuilds');

  const processFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setIsParsing(true);
    setErrorMsg(null);

    try {
      const nextEntries: UploadedFileEntry[] = [];
      let unrecognizedFiles: string[] = [];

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
        setEntries((prev) => [...prev, ...nextEntries]);
      }

      if (unrecognizedFiles.length > 0) {
        setErrorMsg(
          `Could not find Gemini, Claude, or ChatGPT chats in: ${unrecognizedFiles.join(', ')}. Drop a .zip, conversations.json, MyActivity.json, or MyActivity.html export.`
        );
      }
    } finally {
      setIsParsing(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAvatarChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    setErrorMsg(null);
  };

  const handleGenerateClick = () => {
    if (allExchanges.length === 0) {
      setErrorMsg('Drop at least one Gemini, Claude, or ChatGPT export first — or try an instant demo below.');
      return;
    }
    onGenerateFromExchanges(allExchanges);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col">
      {/* Top Navigation Bar */}
      <header className="w-full max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6 border-b border-white/10">
        <a
          href="/"
          className="inline-flex items-center gap-2 font-display font-extrabold text-xl tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A] rounded-lg"
        >
          <span>ai-wrapped</span>
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full bg-[#C4F82A] shadow-[0_0_12px_#C4F82A]"
          />
        </a>

        <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 rounded-full px-3.5 py-2 whitespace-nowrap shrink-0">
          <Lock className="w-3.5 h-3.5 text-[#C4F82A] shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">100% Local Browser Parsing</span>
          <span className="sm:hidden">100% Local</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Hero, Personalization, Multi-AI Dropzone & Demos */}
          <div className="lg:col-span-7 flex flex-col">
            <h1 className="font-display font-extrabold text-[clamp(2.85rem,5.5vw,5rem)] leading-[0.96] tracking-tight text-white text-balance">
              Your 2026 in AI.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
              Drop your Gemini, Claude, or ChatGPT export. Upload one AI for{' '}
              <span className="text-white font-medium">Solo Loyalty Mode</span> or combine all three
              for a full <span className="text-white font-medium">AI Stack Showdown</span>. Your
              chats never leave your device.
            </p>

            {/* Optional Personalization Row */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label
                  htmlFor="handle-input"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 mb-1.5"
                >
                  Handle (optional)
                </label>
                <input
                  id="handle-input"
                  type="text"
                  value={handle}
                  onChange={(e) => onHandleChange(e.target.value)}
                  placeholder="@yourhandle"
                  maxLength={32}
                  className="w-full h-12 px-4 rounded-2xl bg-[#121216] border border-white/15 text-sm font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C4F82A] transition-colors"
                />
              </div>

              <div className="sm:col-span-5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 mb-1.5">
                  Avatar (optional)
                </span>
                <div className="flex items-center gap-2.5 h-12">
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
                    className="flex-1 h-12 px-3.5 rounded-2xl bg-[#121216] border border-white/15 hover:border-white/35 text-sm font-medium text-zinc-200 flex items-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A]"
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Uploaded avatar preview"
                        className="w-7 h-7 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-lg bg-[#C4F82A] text-[#09090B] font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                        {getMonogram(handle || '@ai')}
                      </span>
                    )}
                    <span className="truncate text-xs">
                      {avatarUrl ? 'Change photo' : 'Add photo'}
                    </span>
                    <ImagePlus className="w-4 h-4 text-zinc-400 ml-auto shrink-0" aria-hidden="true" />
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => onAvatarChange(null)}
                      aria-label="Remove uploaded profile photo"
                      className="h-12 w-12 rounded-2xl bg-[#121216] border border-white/15 hover:border-white/35 flex items-center justify-center text-zinc-400 hover:text-white transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Unified Multi-File Drag-and-Drop Zone */}
            <div className="mt-5">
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
                className={`relative rounded-3xl border-2 border-dashed p-6 sm:p-7 transition-colors ${
                  isDragging
                    ? 'border-[#C4F82A] bg-[#C4F82A]/[0.06]'
                    : entries.length > 0
                      ? 'border-white/25 bg-[#121216]'
                      : 'border-white/20 bg-[#121216]/80 hover:border-white/35'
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

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                      <Upload className="w-5 h-5 text-[#C4F82A]" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-display font-bold text-lg text-white leading-snug">
                        {isParsing
                          ? 'Parsing exports locally in browser...'
                          : 'Drop Gemini, Claude, or ChatGPT exports'}
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                        Accepts multiple <span className="font-mono text-zinc-300">.zip</span>,{' '}
                        <span className="font-mono text-zinc-300">.json</span>, or{' '}
                        <span className="font-mono text-zinc-300">.html</span> files at once.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isParsing}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A]"
                  >
                    {entries.length > 0 ? 'Add more files' : 'Browse files'}
                  </button>
                </div>

                {/* Live Provider Detection Status & Mode Indicator */}
                {detectedProviders.length > 0 && (
                  <div className="mt-5 pt-5 border-t border-white/10 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {(['gemini', 'claude', 'chatgpt'] as AIProvider[]).map((prov) => {
                          const active = detectedProviders.includes(prov);
                          if (!active) return null;
                          return (
                            <span
                              key={prov}
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#C4F82A]/50 text-[#C4F82A]"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              {PROVIDER_META[prov].name} Detected
                            </span>
                          );
                        })}
                      </div>

                      <div className="font-mono text-xs uppercase tracking-[0.12em] text-zinc-300">
                        {detectedProviders.length >= 2 ? (
                          <span className="text-[#FF4D94] font-bold">
                            Multi-AI Stack Showdown Edition
                          </span>
                        ) : (
                          <span className="text-[#C7B8EA] font-bold">Solo Loyalty Edition</span>
                        )}
                      </div>
                    </div>

                    {/* Uploaded file rows */}
                    <ul className="space-y-2">
                      {entries.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-white/10 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileArchive className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                            <span className="font-mono text-zinc-200 truncate">{entry.name}</span>
                            <span className="text-zinc-500 whitespace-nowrap shrink-0 tabular-nums">
                              {formatFileSize(entry.sizeBytes)} · {entry.exchanges.length.toLocaleString('en-US')} prompts
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeEntry(entry.id)}
                            aria-label={`Remove ${entry.name}`}
                            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl bg-[#FF4D94]/15 border border-[#FF4D94]/40 px-4 py-3 text-xs sm:text-sm text-pink-200"
                  >
                    {errorMsg}
                  </div>
                )}
              </div>

              {/* Primary Neon Lime CTA */}
              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerateClick}
                  disabled={isParsing}
                  className="flex-1 h-14 px-6 rounded-2xl bg-[#C4F82A] hover:bg-[#d2ff4d] active:scale-[0.99] text-[#09090B] font-display font-extrabold text-base sm:text-lg tracking-tight flex items-center justify-center gap-2.5 transition-all whitespace-nowrap cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>
                    {allExchanges.length > 0
                      ? `Generate My 2026 Wrapped (${allExchanges.length.toLocaleString('en-US')} prompts)`
                      : 'Generate My 2026 Wrapped'}
                  </span>
                  <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Instant Zero-Friction Demo Bar */}
            <div className="mt-5 pt-5 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Don&apos;t have your export handy? Preview in 1 click
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onLaunchMultiDemo}
                  className="h-12 px-4 rounded-2xl bg-[#121216] hover:bg-white/[0.08] border border-white/15 hover:border-[#C4F82A]/60 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A]"
                >
                  <Sparkles className="w-4 h-4 text-[#C4F82A] shrink-0" aria-hidden="true" />
                  <span>Try Demo (Multi-AI Stack)</span>
                </button>
                <button
                  type="button"
                  onClick={onLaunchSoloDemo}
                  className="h-12 px-4 rounded-2xl bg-[#121216] hover:bg-white/[0.08] border border-white/15 hover:border-[#2E4CFF]/80 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4CFF]"
                >
                  <span>Try Demo (Gemini Only)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive 2026 Bento Preview Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="relative w-full max-w-[356px]">
              {/* Subtle ambient neon halo behind preview */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-[#2E4CFF]/20 via-transparent to-[#C4F82A]/20 blur-2xl"
              />
              <div className="relative lg:rotate-[1.25deg] hover:rotate-0 transition-transform duration-300">
                <BentoCard
                  stats={previewStats}
                  theme="neon"
                  avatarUrl={avatarUrl}
                  cardId="landing-preview-card"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-mono text-zinc-400 px-1">
                <span>Live 9:16 card preview</span>
                <button
                  type="button"
                  onClick={onLaunchMultiDemo}
                  className="text-[#C4F82A] hover:underline font-semibold cursor-pointer"
                >
                  Open full story →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible 3-Tab Export Guide */}
        <ExportGuide />
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-zinc-500">
        <span>ai-wrapped.app · 100% client-side JSZip parsing</span>
        <span>Zero servers · Zero tracking · Zero chats uploaded</span>
      </footer>
    </div>
  );
}
