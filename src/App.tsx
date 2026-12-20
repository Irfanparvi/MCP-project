import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Cross,
  MessageSquareText,
  ShieldCheck,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { ChatInterface } from './components/ChatInterface';
import { Header } from './components/Header';
import { IntegrationGuideSection } from './components/IntegrationGuideSection';
import { McpServicesSection } from './components/McpServicesSection';
import { PharmacyShowcaseSection } from './components/PharmacyShowcaseSection';
import { SettingsModal } from './components/SettingsModal';
import { MCP_SERVICES } from './data/mcpServices';
import type { AppView, ChatMessage, ConnectionInfo } from './types/pharmacy';
import {
  createInitialWelcomeMessage,
  generateSessionId,
  getInitialConnectionInfo,
  getOrCreateSessionId,
  loadChatHistory,
  loadWebhookUrl,
  saveChatHistory,
  saveSessionId,
  saveWebhookUrl,
  sendWebhookMessage,
} from './utils/webhook';

const HERO_IMAGE_URL =
  '/src/assets/images/hero_pharmacy_counter_1797752461620.jpg';

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: '8 Active MCP Tools',
    subtitle: 'Connected via your n8n server',
    tint: 'bg-teal-50 text-teal-700',
  },
  {
    icon: Zap,
    title: 'Instant Stock & Policy Help',
    subtitle: 'D.Watson lookup & RAG answers',
    tint: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: Clock,
    title: 'Persistent Memory',
    subtitle: 'Session ID saved in browser',
    tint: 'bg-sky-50 text-sky-700',
  },
  {
    icon: Stethoscope,
    title: 'Pharmacy-Ready Workflows',
    subtitle: 'Reminders, receipts & records',
    tint: 'bg-indigo-50 text-indigo-700',
  },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('directory');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);

  const [webhookUrl, setWebhookUrl] = useState<string>(() => loadWebhookUrl());
  const [sessionId, setSessionId] = useState<string>(() =>
    getOrCreateSessionId()
  );
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo>(() =>
    getInitialConnectionInfo(loadWebhookUrl())
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = loadChatHistory();
    return saved.length > 0 ? saved : [createInitialWelcomeMessage()];
  });

  const [draftInput, setDraftInput] = useState('');
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [draftVersion, setDraftVersion] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen && !isSettingsOpen) {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isDrawerOpen, isSettingsOpen]);

  const handleSaveWebhookUrl = (newUrl: string) => {
    setWebhookUrl(newUrl);
    saveWebhookUrl(newUrl);
    setConnectionInfo(getInitialConnectionInfo(newUrl));
  };

  const handleTryInChat = (samplePrompt: string, serviceName: string) => {
    setDraftInput(samplePrompt);
    setDraftNotice(serviceName);
    setDraftVersion((v) => v + 1);
    if (activeView === 'directory') {
      setIsDrawerOpen(true);
    }
  };

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
      status: 'sent',
    };

    setMessages((prev) => [...prev, userMessage]);
    setDraftInput('');
    setDraftNotice(null);
    setIsSending(true);

    const result = await sendWebhookMessage(webhookUrl, trimmed, sessionId);

    if (result.ok && result.reply) {
      setConnectionInfo({
        status: 'connected',
        label: 'Connected',
        detail:
          'Last message received a valid response from your n8n webhook.',
        lastChecked: new Date().toISOString(),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.reply!,
          timestamp: new Date().toISOString(),
          status: 'sent',
        },
      ]);
    } else if (result.errorKind === 'placeholder') {
      setConnectionInfo({
        status: 'placeholder',
        label: 'Setup needed',
        detail: 'Replace YOUR-WEBHOOK-PATH with your live n8n webhook URL.',
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content:
            result.errorMessage ||
            'Please configure your live n8n Webhook URL in Settings.',
          timestamp: new Date().toISOString(),
          status: 'config_required',
          errorKind: 'placeholder',
          retryPrompt: trimmed,
        },
      ]);
    } else {
      setConnectionInfo({
        status: result.errorKind === 'cors' ? 'cors_error' : 'unreachable',
        label: result.errorKind === 'cors' ? 'CORS / Offline' : 'Unreachable',
        detail:
          result.errorKind === 'cors'
            ? 'Blocked by browser CORS policy or endpoint offline.'
            : 'Last request failed to receive a valid response.',
        lastChecked: new Date().toISOString(),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content:
            result.errorMessage ||
            'Unable to reach your n8n webhook. Please check your URL and CORS settings.',
          timestamp: new Date().toISOString(),
          status: 'error',
          errorKind: result.errorKind,
          retryPrompt: trimmed,
        },
      ]);
    }

    setIsSending(false);
  };

  const handleNewSession = () => {
    const freshId = generateSessionId();
    setSessionId(freshId);
    saveSessionId(freshId);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Started a fresh conversation session (\`${freshId}\`). Your n8n agent memory is reset for this new session.`,
        timestamp: new Date().toISOString(),
        status: 'sent',
      },
    ]);
    setDraftNotice(null);
  };

  const handleClearHistory = () => {
    setMessages([createInitialWelcomeMessage()]);
    setDraftNotice(null);
  };

  const openFullChat = () => {
    setIsDrawerOpen(false);
    setActiveView('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToDirectorySection = (sectionId: string) => {
    setActiveView('directory');
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const sharedChatProps = {
    messages,
    isSending,
    sessionId,
    connectionInfo,
    draftInput,
    draftNotice,
    draftVersion,
    onDraftChange: (value: string) => {
      setDraftInput(value);
      if (draftNotice && value.trim().length === 0) setDraftNotice(null);
    },
    onSendMessage: handleSendMessage,
    onNewSession: handleNewSession,
    onClearHistory: handleClearHistory,
    onOpenSettings: () => setIsSettingsOpen(true),
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFA] text-slate-900">
      <Header
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view === 'chat') setIsDrawerOpen(false);
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        connectionInfo={connectionInfo}
      />

      <main className="flex-1">
        {activeView === 'directory' ? (
          <>
            {/* Lush Atmospheric Hero Section */}
            <section className="hero-atmosphere border-b border-teal-100/80">
              <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
                <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className="flex flex-col justify-center lg:col-span-6">
                    <p className="text-sm font-semibold text-teal-700">
                      MediPlus Medicine Store
                    </p>
                    <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[3rem] lg:leading-[1.1] text-balance">
                      Trustworthy pharmacy care, powered by connected MCP tools.
                    </h1>
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                      Look up medicine stock at D.Watson, check store policies,
                      log customer orders, schedule refill reminders, and run
                      dosage or billing math through a single AI agent connected
                      to your n8n webhook.
                    </p>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <button
                        type="button"
                        onClick={() => setIsDrawerOpen(true)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition-all hover:from-teal-800 hover:to-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 whitespace-nowrap"
                      >
                        <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                        Chat with AI Agent
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          document
                            .getElementById('mcp-services')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-white/90 px-5 py-3 text-sm font-semibold text-teal-900 shadow-xs transition-colors hover:border-teal-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap"
                      >
                        Explore 8 MCP Services
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Framed Hero Photography */}
                  <div className="relative lg:col-span-6">
                    <div
                      aria-hidden="true"
                      className="hidden sm:block absolute -inset-2 rounded-[26px] bg-gradient-to-tr from-teal-200/50 via-emerald-100/40 to-sky-200/50 blur-[1px]"
                    />
                    <div className="relative h-64 overflow-hidden rounded-2xl border border-white bg-teal-50 shadow-lg shadow-teal-900/10 sm:h-80 lg:h-full lg:min-h-[390px]">
                      {heroImageError ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-8 text-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white">
                            <Cross className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
                          </div>
                          <p className="mt-4 font-display text-lg font-bold text-slate-900">
                            MediPlus Medicine Store
                          </p>
                          <p className="mt-1 max-w-xs text-sm text-slate-600">
                            AI-powered pharmacy desk connected to your n8n MCP server.
                          </p>
                        </div>
                      ) : (
                        <img
                          src={HERO_IMAGE_URL}
                          alt="Bright modern MediPlus pharmacy counter with a smiling pharmacist organizing medicines"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImageError(true)}
                          className="h-full w-full object-cover object-center"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Responsive full-width 4-column feature strip below the hero */}
                <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-4">
                  {TRUST_HIGHLIGHTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3.5 shadow-xs backdrop-blur-sm"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tint}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Section 1: Dedicated MCP Services Directory */}
            <McpServicesSection onTryInChat={handleTryInChat} />

            {/* Editorial Photography Showcase + Wellness Banner */}
            <PharmacyShowcaseSection onTryInChat={handleTryInChat} />

            {/* Deep Teal Clinical Workflow Section */}
            <IntegrationGuideSection
              onOpenChat={openFullChat}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          </>
        ) : (
          /* Section 2: Full-Tab Dedicated AI Assistant View */
          <section className="services-atmosphere min-h-[calc(100vh-4rem)]">
            <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
              {/* Mobile & Tablet Horizontal MCP Tool Picker */}
              <div className="mb-3 lg:hidden">
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                  {MCP_SERVICES.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() =>
                        handleTryInChat(service.samplePrompt, service.name)
                      }
                      className="shrink-0 rounded-xl border border-teal-200/80 bg-white px-3 py-2 text-xs font-semibold text-teal-900 shadow-xs transition-colors hover:border-teal-400 hover:bg-teal-50 whitespace-nowrap"
                    >
                      {service.name.replace(' (Simple Vector Store)', '')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left quick tool prompt sidebar on desktop */}
                <aside className="hidden h-[calc(100vh-8.5rem)] min-h-[580px] flex-col overflow-hidden rounded-2xl border border-teal-200/80 bg-white shadow-sm lg:col-span-4 lg:flex">
                  <div className="border-b border-teal-100 bg-gradient-to-r from-teal-50 via-white to-emerald-50/70 px-5 py-4">
                    <h2 className="text-sm font-bold text-slate-900">
                      Connected MCP Services
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Click any tool to insert its sample prompt into the chat.
                    </p>
                  </div>
                  <div className="chat-scroll flex-1 divide-y divide-slate-100 overflow-y-auto">
                    {MCP_SERVICES.map((service) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() =>
                          handleTryInChat(service.samplePrompt, service.name)
                        }
                        className="flex w-full items-start justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-teal-50/70 focus-visible:bg-teal-50 focus-visible:outline-none"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {service.name}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                            {service.samplePrompt}
                          </p>
                        </div>
                        <span className="mt-0.5 shrink-0 text-[11px] font-semibold text-emerald-700">
                          Active
                        </span>
                      </button>
                    ))}
                  </div>
                </aside>

                {/* Main full-tab chat panel */}
                <div className="lg:col-span-8">
                  <ChatInterface
                    variant="full"
                    {...sharedChatProps}
                    onMinimizeToDirectory={() => setActiveView('directory')}
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Rich Multi-Column Footer */}
      {activeView === 'directory' && (
        <footer className="border-t border-teal-100 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-emerald-600 text-white">
                    <Cross className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                    MediPlus
                  </span>
                </div>
                <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-600">
                  Modern AI-powered pharmacy assistant connecting your n8n MCP
                  server tools for medicine lookups, policies, scheduling, and
                  billing.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-900">Navigation</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToDirectorySection('mcp-services')}
                      className="hover:text-teal-700 transition-colors"
                    >
                      Connected MCP Services
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToDirectorySection('pharmacy-care')}
                      className="hover:text-teal-700 transition-colors"
                    >
                      Pharmacy Care Showcase
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToDirectorySection('integration-flow')}
                      className="hover:text-teal-700 transition-colors"
                    >
                      How It Works
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-900">Assistant</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(true)}
                      className="hover:text-teal-700 transition-colors"
                    >
                      Open Chat Drawer
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={openFullChat}
                      className="hover:text-teal-700 transition-colors"
                    >
                      Full-Tab AI Agent
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsSettingsOpen(true)}
                      className="hover:text-teal-700 transition-colors"
                    >
                      n8n Webhook Settings
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-900">Advisory</h3>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  Always verify prescription dosing and clinical decisions with
                  a licensed pharmacist or healthcare provider.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
              <p>© {new Date().getFullYear()} MediPlus Medicine Store.</p>
              <p className="text-slate-400">
                Powered by your n8n Webhook & MCP Server
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* Floating Chat Launcher */}
      {activeView === 'directory' && !isDrawerOpen && (
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open MediPlus AI Agent chat drawer"
          className="fixed bottom-4 right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-teal-700 to-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-teal-900/25 transition-all duration-150 hover:scale-[1.03] hover:from-teal-800 hover:to-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 sm:px-5"
        >
          <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">AI Agent</span>
        </button>
      )}

      {/* Dedicated Floating Slide-Over Chat Drawer */}
      {isDrawerOpen && activeView === 'directory' && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-900/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="MediPlus AI Agent chat drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDrawerOpen(false);
          }}
        >
          <div className="h-full w-full max-w-md border-l border-teal-200/70 bg-white shadow-2xl sm:max-w-lg">
            <ChatInterface
              variant="drawer"
              {...sharedChatProps}
              onExpandToFull={openFullChat}
              onCloseDrawer={() => setIsDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Webhook Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        webhookUrl={webhookUrl}
        sessionId={sessionId}
        connectionInfo={connectionInfo}
        onClose={() => setIsSettingsOpen(false)}
        onSaveWebhookUrl={handleSaveWebhookUrl}
        onUpdateConnectionInfo={setConnectionInfo}
      />
    </div>
  );
}
