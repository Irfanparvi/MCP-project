import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Cross,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { QUICK_SUGGESTIONS } from '../data/mcpServices';
import type { ChatMessage, ConnectionInfo } from '../types/pharmacy';
import { formatTime } from '../utils/webhook';
import { ChatMessageBody } from './ChatMessageBody';
import { getStatusDotClass } from './Header';

const ASSISTANT_EMBLEM_URL =
  '/src/assets/images/assistant_emblem_1797752459246.jpg';

interface ChatInterfaceProps {
  variant: 'drawer' | 'full';
  messages: ChatMessage[];
  isSending: boolean;
  sessionId: string;
  connectionInfo: ConnectionInfo;
  draftInput: string;
  draftNotice: string | null;
  draftVersion: number;
  onDraftChange: (value: string) => void;
  onSendMessage: (text: string) => void;
  onNewSession: () => void;
  onClearHistory: () => void;
  onOpenSettings: () => void;
  onExpandToFull?: () => void;
  onMinimizeToDirectory?: () => void;
  onCloseDrawer?: () => void;
}

function AssistantAvatar({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const [imgError, setImgError] = useState(false);
  const dimensions = size === 'sm' ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-9 w-9 sm:h-10 sm:w-10';

  if (imgError) {
    return (
      <div
        className={`${dimensions} flex shrink-0 items-center justify-center rounded-full border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-50 text-teal-700`}
        aria-hidden="true"
      >
        <Cross className="h-3.5 w-3.5 stroke-[2.5]" />
      </div>
    );
  }

  return (
    <img
      src={ASSISTANT_EMBLEM_URL}
      alt="MediPlus AI Agent"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dimensions} shrink-0 rounded-full border border-teal-200/80 bg-white object-cover shadow-xs`}
    />
  );
}

export function ChatInterface({
  variant,
  messages,
  isSending,
  sessionId,
  connectionInfo,
  draftInput,
  draftNotice,
  draftVersion,
  onDraftChange,
  onSendMessage,
  onNewSession,
  onClearHistory,
  onOpenSettings,
  onExpandToFull,
  onMinimizeToDirectory,
  onCloseDrawer,
}: ChatInterfaceProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessionCopied, setSessionCopied] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    if (draftVersion > 0) {
      setFlashActive(true);
      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus();
        const len = inputRef.current?.value.length ?? 0;
        inputRef.current?.setSelectionRange(len, len);
      }, 120);
      const flashTimer = window.setTimeout(() => setFlashActive(false), 950);
      return () => {
        window.clearTimeout(focusTimer);
        window.clearTimeout(flashTimer);
      };
    }
  }, [draftVersion]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draftInput.trim();
    if (!trimmed || isSending) return;
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleCopySession = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setSessionCopied(true);
      window.setTimeout(() => setSessionCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className={`flex flex-col bg-white ${
        variant === 'full'
          ? 'h-[calc(100dvh-11.5rem)] lg:h-[calc(100vh-8.5rem)] min-h-[460px] lg:min-h-[580px] rounded-2xl border border-teal-200/80 shadow-sm overflow-hidden'
          : 'h-full'
      }`}
    >
      {/* Rich teal-tinted chat header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-teal-100 bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/70 px-3.5 py-3 sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <AssistantAvatar size="md" />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              MediPlus AI Agent
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${getStatusDotClass(
                  connectionInfo.status
                )}`}
                aria-hidden="true"
              />
              <span className="truncate">{connectionInfo.label}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <button
                type="button"
                onClick={handleCopySession}
                title="Copy persistent Session ID"
                className="inline-flex min-w-0 items-center gap-1 font-mono text-[11px] text-slate-500 hover:text-teal-700 transition-colors"
              >
                <span className="truncate max-w-[92px] sm:max-w-[145px]">
                  {sessionId}
                </span>
                {sessionCopied ? (
                  <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                ) : (
                  <Copy className="h-2.5 w-2.5 shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={onNewSession}
            title="Start a new session ID"
            aria-label="Start a new session ID"
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-teal-100/70 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClearHistory}
            title="Clear chat history"
            aria-label="Clear chat history"
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
          {variant === 'drawer' && onExpandToFull && (
            <button
              type="button"
              onClick={onExpandToFull}
              title="Open full-tab view"
              aria-label="Open full-tab view"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-teal-100/70 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {variant === 'full' && onMinimizeToDirectory && (
            <button
              type="button"
              onClick={onMinimizeToDirectory}
              title="Back to Services Directory"
              aria-label="Back to Services Directory"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-teal-100/70 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {variant === 'drawer' && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              title="Close chat drawer"
              aria-label="Close chat drawer"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Placeholder setup callout banner */}
      {connectionInfo.status === 'placeholder' && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 sm:flex-nowrap sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <span className="leading-snug">
              Placeholder webhook URL active. Add your live n8n URL to send messages.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
          >
            <Settings2 className="h-3 w-3" aria-hidden="true" />
            Configure
          </button>
        </div>
      )}

      {/* Messages area */}
      <div
        className="chat-scroll flex-1 overflow-y-auto bg-gradient-to-b from-[#F4FAF9] via-[#F8FAFC] to-[#F3F8FB] px-3.5 py-5 sm:px-5"
        role="log"
        aria-live="polite"
        aria-label="Conversation history"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {messages.map((message) => {
            const isUser = message.role === 'user';
            const isError =
              message.status === 'error' ||
              message.status === 'config_required';

            return (
              <div
                key={message.id}
                className={`flex items-end gap-2 sm:gap-2.5 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && <AssistantAvatar size="sm" />}

                <div
                  className={`flex max-w-[86%] flex-col sm:max-w-[78%] ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 shadow-xs ${
                      isUser
                        ? 'rounded-br-sm bg-gradient-to-br from-teal-700 to-emerald-600 text-white'
                        : isError
                        ? 'rounded-bl-sm border border-rose-200 bg-rose-50 text-rose-950'
                        : 'rounded-bl-sm border border-teal-100/90 bg-white text-slate-800'
                    }`}
                  >
                    {isError && (
                      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {message.status === 'config_required'
                            ? 'Webhook Setup Required'
                            : 'Connection Notice'}
                        </span>
                      </div>
                    )}
                    <ChatMessageBody content={message.content} isUser={isUser} />

                    {isError && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-rose-200/70 pt-2.5">
                        {message.status === 'config_required' && (
                          <button
                            type="button"
                            onClick={onOpenSettings}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
                          >
                            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Open Settings
                          </button>
                        )}
                        {message.retryPrompt && (
                          <button
                            type="button"
                            onClick={() => onSendMessage(message.retryPrompt!)}
                            disabled={isSending}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            Retry
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Timestamp + Copy action */}
                  <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-slate-400">
                    <span className="font-mono tabular-nums">
                      {formatTime(message.timestamp)}
                    </span>
                    {!isUser && !isError && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyMessage(message.id, message.content)
                        }
                        className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-teal-700"
                        title="Copy reply"
                      >
                        {copiedId === message.id ? (
                          <>
                            <Check
                              className="h-3 w-3 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-end justify-start gap-2.5">
              <AssistantAvatar size="sm" />
              <div className="rounded-2xl rounded-bl-sm border border-teal-100 bg-white px-4 py-3.5 shadow-xs">
                <div
                  className="flex items-center gap-1.5"
                  aria-label="Assistant is typing"
                >
                  <span className="typing-dot h-2 w-2 rounded-full bg-teal-600" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-sky-500" />
                </div>
              </div>
            </div>
          )}

          <div ref={endOfMessagesRef} />
        </div>
      </div>

      {/* Quick-action suggestion chips + input composer */}
      <div className="shrink-0 border-t border-teal-100/90 bg-white px-3.5 py-3 sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onDraftChange(suggestion)}
                className="shrink-0 rounded-full border border-teal-200/80 bg-teal-50/50 px-3 py-1.5 text-xs font-medium text-teal-900 transition-colors hover:border-teal-400 hover:bg-teal-100/80 whitespace-nowrap"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {draftNotice && (
            <p className="mb-2 text-xs font-medium text-teal-700">
              Sample prompt inserted from {draftNotice}. Review or press Enter to send.
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <label htmlFor={`chat-input-${variant}`} className="sr-only">
              Message MediPlus AI Agent
            </label>
            <textarea
              ref={inputRef}
              id={`chat-input-${variant}`}
              rows={2}
              value={draftInput}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about medicines, stock, policies, reminders, or bills..."
              className={`min-h-[46px] max-h-32 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15 ${
                flashActive ? 'prompt-inserted-flash' : ''
              }`}
            />
            <button
              type="submit"
              disabled={!draftInput.trim() || isSending}
              aria-label="Send message"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm shadow-teal-900/15 transition-all hover:from-teal-800 hover:to-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-2 hidden text-[11px] text-slate-400 sm:block">
            Press <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-mono text-[10px] text-slate-500">Enter</kbd> to send, <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-mono text-[10px] text-slate-500">Shift+Enter</kbd> for a new line. For medical emergencies, consult a licensed physician.
          </p>
        </div>
      </div>
    </div>
  );
}
