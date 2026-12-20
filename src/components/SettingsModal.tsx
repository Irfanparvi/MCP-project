import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  Save,
  X,
  AlertTriangle,
} from 'lucide-react';
import type { ConnectionInfo } from '../types/pharmacy';
import {
  DEFAULT_WEBHOOK_URL,
  isValidHttpUrl,
  testWebhookConnection,
} from '../utils/webhook';
import { getStatusDotClass } from './Header';

interface SettingsModalProps {
  isOpen: boolean;
  webhookUrl: string;
  sessionId: string;
  connectionInfo: ConnectionInfo;
  onClose: () => void;
  onSaveWebhookUrl: (newUrl: string) => void;
  onUpdateConnectionInfo: (info: ConnectionInfo) => void;
}

export function SettingsModal({
  isOpen,
  webhookUrl,
  sessionId,
  connectionInfo,
  onClose,
  onSaveWebhookUrl,
  onUpdateConnectionInfo,
}: SettingsModalProps) {
  const [urlDraft, setUrlDraft] = useState(webhookUrl);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUrlDraft(webhookUrl);
      setValidationError(null);
    }
  }, [isOpen, webhookUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlDraft.trim();
    if (!isValidHttpUrl(trimmed)) {
      setValidationError(
        'Please enter a valid URL starting with https:// or http://'
      );
      return;
    }
    setValidationError(null);
    onSaveWebhookUrl(trimmed);
    onClose();
  };

  const handleTest = async () => {
    const trimmed = urlDraft.trim();
    if (!isValidHttpUrl(trimmed)) {
      setValidationError(
        'Please enter a valid URL starting with https:// or http://'
      );
      return;
    }
    setValidationError(null);
    setIsTesting(true);
    onUpdateConnectionInfo({
      status: 'checking',
      label: 'Checking...',
      detail: 'Sending a test POST request to your n8n webhook...',
    });
    const result = await testWebhookConnection(trimmed, sessionId);
    onSaveWebhookUrl(trimmed);
    onUpdateConnectionInfo(result);
    setIsTesting(false);
  };

  const handleReset = () => {
    setUrlDraft(DEFAULT_WEBHOOK_URL);
    setValidationError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-teal-200/80 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-teal-100 bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/80 px-5 py-4">
          <div>
            <h2
              id="settings-modal-title"
              className="text-base font-bold text-slate-900"
            >
              n8n Webhook Settings
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Connect MediPlus AI Agent directly to your live n8n endpoint.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-5">
          {/* Live connection status card */}
          <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${getStatusDotClass(
                  connectionInfo.status
                )}`}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Status: {connectionInfo.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {connectionInfo.detail}
                </p>
              </div>
            </div>
            {connectionInfo.status === 'connected' ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : connectionInfo.status === 'cors_error' ||
              connectionInfo.status === 'unreachable' ? (
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-rose-500"
                aria-hidden="true"
              />
            ) : null}
          </div>

          {/* Webhook URL input */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="n8n-webhook-url"
                className="text-xs font-semibold text-slate-800"
              >
                n8n Webhook URL (POST)
              </label>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-teal-700 transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset placeholder
              </button>
            </div>
            <input
              id="n8n-webhook-url"
              type="url"
              value={urlDraft}
              onChange={(e) => {
                setUrlDraft(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={DEFAULT_WEBHOOK_URL}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
            {validationError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {validationError}
              </p>
            )}
          </div>

          {/* Compact request contract note */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Expected Payload Format</p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 font-mono text-[11px] text-teal-100">
{`POST ${urlDraft.trim() || DEFAULT_WEBHOOK_URL}
{ "chatInput": "<user_message>", "sessionId": "${sessionId}" }`}
            </pre>
            <p className="mt-2 leading-relaxed text-slate-500">
              Reads JSON keys <code className="font-mono text-slate-700">output</code>,{' '}
              <code className="font-mono text-slate-700">reply</code>, or{' '}
              <code className="font-mono text-slate-700">text</code> (including arrays). If you see a CORS error, set{' '}
              <strong className="font-medium text-slate-700">Allowed Origins (CORS)</strong> in your n8n Webhook node options.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleTest}
              disabled={isTesting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 disabled:opacity-60"
            >
              {isTesting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : null}
              <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Webhook
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
