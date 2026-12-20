import { useState } from 'react';
import { MessageSquareText, Settings2 } from 'lucide-react';

const CLINICAL_BACKDROP_URL =
  '/src/assets/images/clinical_teal_backdrop_1797761427201.jpg';

interface IntegrationGuideSectionProps {
  onOpenChat: () => void;
  onOpenSettings: () => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Prompt & Session Memory',
    description:
      'Every message is sent with a persistent browser Session ID stored in localStorage so your n8n workflow remembers earlier context across turns.',
    meta: 'POST { chatInput, sessionId }',
  },
  {
    number: '02',
    title: 'n8n MCP Tool Routing',
    description:
      'Your n8n AI Agent node decides which connected MCP tool to invoke—whether D.Watson lookup, RAG policies, Google Workspace, search, or calculations.',
    meta: '8 Connected MCP Services',
  },
  {
    number: '03',
    title: 'Clean JSON Response',
    description:
      'Replies are parsed automatically from output, reply, text, or nested array formats returned by your Respond to Webhook node and displayed with timestamps.',
    meta: 'CORS-aware error recovery',
  },
];

export function IntegrationGuideSection({
  onOpenChat,
  onOpenSettings,
}: IntegrationGuideSectionProps) {
  const [bgError, setBgError] = useState(false);

  return (
    <section
      id="integration-flow"
      aria-labelledby="integration-flow-heading"
      className="relative scroll-mt-20 overflow-hidden bg-[#082F2E] py-16 text-white sm:py-24"
    >
      {/* Atmospheric clinical photography backdrop */}
      {!bgError && (
        <img
          src={CLINICAL_BACKDROP_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#072B2A]/95 via-[#0B3E3B]/88 to-[#0B3342]/92"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-300">
              Workflow Architecture
            </p>
            <h2
              id="integration-flow-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl text-balance"
            >
              Direct Webhook Connection to Your n8n Agent
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100/85 sm:text-base">
              No middleware guesswork—connect straight to your own n8n workflow
              with transparent payload formatting and instant connection testing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 whitespace-nowrap"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Configure Webhook
            </button>
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 whitespace-nowrap"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              Open AI Agent
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="flex flex-col rounded-2xl border border-white/15 bg-white/[0.08] p-6 backdrop-blur-md transition-colors hover:bg-white/[0.11]"
            >
              <span className="font-mono text-sm font-medium text-emerald-300 tabular-nums">
                {step.number}.
              </span>
              <h3 className="mt-3 text-lg font-bold text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-teal-50/85">
                {step.description}
              </p>
              <p className="mt-5 border-t border-white/10 pt-3.5 font-mono text-xs text-emerald-200/90">
                {step.meta}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
