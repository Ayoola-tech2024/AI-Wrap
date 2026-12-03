import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import type { AIProvider } from '../lib/aiParser';

interface GuideTab {
  id: AIProvider;
  label: string;
  accent: string;
  url: string;
  urlLabel: string;
  steps: string[];
  note?: string;
}

const GUIDE_TABS: GuideTab[] = [
  {
    id: 'gemini',
    label: 'Gemini',
    accent: '#2E4CFF',
    url: 'https://takeout.google.com',
    urlLabel: 'takeout.google.com',
    steps: [
      'Open Google Takeout and click Deselect all.',
      'Scroll down and check My Activity.',
      'Click All activity data included and select Gemini Apps only.',
      'Change the format from HTML to JSON, create the export, and drop the .zip or MyActivity.json above.',
    ],
    note: 'Forgot to switch from HTML to JSON? Drop MyActivity.html or the HTML .zip anyway — our local parser handles both automatically.',
  },
  {
    id: 'claude',
    label: 'Claude',
    accent: '#FF5C1A',
    url: 'https://claude.ai/settings/privacy',
    urlLabel: 'claude.ai/settings/privacy',
    steps: [
      'Open Claude Privacy Settings at claude.ai/settings/privacy.',
      'Click Export data to request your conversation archive.',
      'Download the .zip file from the email Anthropic sends you.',
      'Drop the .zip (or conversations.json) directly into the dropzone above.',
    ],
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    accent: '#C4F82A',
    url: 'https://chatgpt.com/#settings/DataControls',
    urlLabel: 'chatgpt.com/#settings/DataControls',
    steps: [
      'Open ChatGPT Data Controls in Settings.',
      'Click Export data and confirm the request.',
      'Download the .zip archive emailed to you by OpenAI.',
      'Drop the .zip (or conversations.json) into the dropzone above.',
    ],
  },
];

export function ExportGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AIProvider>('gemini');
  const current = GUIDE_TABS.find((t) => t.id === activeTab) || GUIDE_TABS[0];

  return (
    <section
      aria-labelledby="export-guide-heading"
      className="mt-14 border-t border-white/10 pt-8"
    >
      <button
        type="button"
        id="export-guide-heading"
        aria-expanded={isOpen}
        aria-controls="export-guide-panel"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-4 py-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A] rounded-xl"
      >
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
            Step-by-step instructions
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
            How to Export Your Data
          </h2>
        </div>
        <span className="flex items-center gap-2 text-sm font-medium text-zinc-300 group-hover:text-white transition-colors shrink-0">
          <span className="hidden sm:inline">{isOpen ? 'Hide guide' : 'View guide'}</span>
          <span className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center group-hover:border-[#C4F82A]/60 transition-colors">
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </span>
      </button>

      {isOpen && (
        <div
          id="export-guide-panel"
          className="mt-6 rounded-3xl bg-[#121216] border border-white/10 p-5 sm:p-7"
        >
          {/* Provider Tabs */}
          <div
            role="tablist"
            aria-label="AI export provider instructions"
            className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[#09090B] border border-white/10"
          >
            {GUIDE_TABS.map((tab) => {
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F82A] ${
                    selected
                      ? 'bg-[#C4F82A] text-[#09090B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Tab Content */}
          <div role="tabpanel" className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <ol className="lg:col-span-8 space-y-3.5">
              {current.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3.5 text-sm sm:text-base text-zinc-200 leading-relaxed">
                  <span className="font-mono text-xs font-bold text-[#09090B] bg-[#C4F82A] w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="lg:col-span-4 rounded-2xl bg-[#09090B] border border-white/10 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                  Direct Export Portal
                </div>
                <p className="text-sm text-zinc-300 mt-1.5 leading-relaxed">
                  Request your {current.label} archive directly from your account settings. Files stay strictly on your device.
                </p>
              </div>
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-sm font-semibold text-white transition-colors"
              >
                <span className="truncate font-mono text-xs">{current.urlLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0 text-[#C4F82A]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {current.note && (
            <p className="mt-5 pt-4 border-t border-white/10 text-xs sm:text-sm text-zinc-400">
              <span className="font-semibold text-[#C4F82A]">HTML Fallback Built-In:</span>{' '}
              {current.note}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
