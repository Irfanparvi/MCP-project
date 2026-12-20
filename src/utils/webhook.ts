import type { ChatMessage, ConnectionInfo } from '../types/pharmacy';

export const DEFAULT_WEBHOOK_URL =
  'https://parvi.app.n8n.cloud/webhook/YOUR-WEBHOOK-PATH';

export const STORAGE_KEYS = {
  WEBHOOK_URL: 'mediplus_n8n_webhook_url',
  SESSION_ID: 'mediplus_session_id',
  CHAT_HISTORY: 'mediplus_chat_history',
} as const;

export function isPlaceholderWebhookUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('YOUR-WEBHOOK-PATH') ||
    trimmed.includes('your-webhook-path')
  );
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateSessionId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `mp-${datePart}-${randomPart}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
    if (existing && existing.trim().length > 0) {
      return existing.trim();
    }
    const created = generateSessionId();
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

export function saveSessionId(sessionId: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWebhookUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.WEBHOOK_URL);
    if (saved && saved.trim().length > 0) {
      return saved.trim();
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_WEBHOOK_URL;
}

export function saveWebhookUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WEBHOOK_URL, url.trim());
  } catch {
    // Ignore storage write errors
  }
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is ChatMessage =>
          item &&
          typeof item.id === 'string' &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.content === 'string' &&
          typeof item.timestamp === 'string'
      );
    }
  } catch {
    // Ignore corrupted history
  }
  return [];
}

export function saveChatHistory(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEYS.CHAT_HISTORY,
      JSON.stringify(messages.slice(-100))
    );
  } catch {
    // Ignore storage write errors
  }
}

export function createInitialWelcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'assistant',
    content:
      'Welcome to **MediPlus Medicine Store**. I am connected to your n8n MCP workflow and ready to help with medicine lookups, store policies, order logging, refill reminders, medical references, and billing calculations.\n\nSelect any tool card from the directory or type a question below to get started.',
    timestamp: new Date().toISOString(),
    status: 'sent',
  };
}

export function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function extractTextFromObject(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    // Common n8n pattern: [{ output: "..." }]
    const first = extractTextFromObject(value[0]);
    if (first) return first;
    return null;
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const priorityKeys = [
      'output',
      'reply',
      'text',
      'message',
      'response',
      'answer',
      'result',
    ];
    for (const key of priorityKeys) {
      if (key in record) {
        const candidate = record[key];
        if (typeof candidate === 'string' && candidate.trim().length > 0) {
          return candidate.trim();
        }
        if (candidate && typeof candidate === 'object') {
          const nested = extractTextFromObject(candidate);
          if (nested) return nested;
        }
      }
    }
    if ('json' in record) {
      const nestedJson = extractTextFromObject(record.json);
      if (nestedJson) return nestedJson;
    }
    if ('data' in record) {
      const nestedData = extractTextFromObject(record.data);
      if (nestedData) return nestedData;
    }
  }

  return null;
}

export function parseWebhookResponse(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return 'The webhook responded with an empty message. Verify that your n8n "Respond to Webhook" node returns a JSON field such as `output`, `reply`, or `text`.';
  }

  try {
    const parsed = JSON.parse(trimmed);
    const extracted = extractTextFromObject(parsed);
    if (extracted) return extracted;
    if (typeof parsed === 'string') return parsed;
    return JSON.stringify(parsed, null, 2);
  } catch {
    return trimmed;
  }
}

export interface WebhookSendResult {
  ok: boolean;
  reply?: string;
  errorKind?: 'cors' | 'network' | 'http' | 'placeholder' | 'timeout';
  errorMessage?: string;
  statusCode?: number;
}

export async function sendWebhookMessage(
  webhookUrl: string,
  chatInput: string,
  sessionId: string,
  timeoutMs = 30000
): Promise<WebhookSendResult> {
  const targetUrl = webhookUrl.trim();

  if (isPlaceholderWebhookUrl(targetUrl)) {
    return {
      ok: false,
      errorKind: 'placeholder',
      errorMessage:
        'Your n8n Webhook URL is still set to the default placeholder (`YOUR-WEBHOOK-PATH`). Open **Settings** in the header and paste your active n8n webhook URL to connect the agent.',
    };
  }

  if (!isValidHttpUrl(targetUrl)) {
    return {
      ok: false,
      errorKind: 'network',
      errorMessage:
        'The configured Webhook URL is not valid. Make sure it starts with `https://` or `http://`.',
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
      },
      body: JSON.stringify({
        chatInput,
        sessionId,
      }),
      signal: controller.signal,
    });

    const rawText = await response.text();

    if (!response.ok) {
      let detail = '';
      if (rawText.trim().length > 0) {
        const snippet = rawText.trim().slice(0, 220);
        detail = `\n\nServer detail: \`${snippet}\``;
      }
      return {
        ok: false,
        errorKind: 'http',
        statusCode: response.status,
        errorMessage: `The n8n webhook returned HTTP **${response.status} ${response.statusText || 'Error'}**. Confirm that the workflow is published and active, and that the webhook accepts POST requests.${detail}`,
      };
    }

    return {
      ok: true,
      reply: parseWebhookResponse(rawText),
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        errorKind: 'timeout',
        errorMessage:
          'The request timed out after 30 seconds while waiting for the n8n workflow to respond. Please check if any MCP tool node is stalled and try again.',
      };
    }

    // In browsers, CORS blocks and DNS/network failures both reject as TypeError.
    return {
      ok: false,
      errorKind: 'cors',
      errorMessage:
        'Could not reach your n8n webhook. This usually happens when **CORS headers** are not enabled on the n8n Webhook node (or the workflow is inactive / offline).\n\nIn n8n, open your **Webhook** node → **Options → Allowed Origins (CORS)** and allow this site origin or `*`, then ensure the workflow is **Active**.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function getInitialConnectionInfo(url: string): ConnectionInfo {
  if (isPlaceholderWebhookUrl(url)) {
    return {
      status: 'placeholder',
      label: 'Setup needed',
      detail: 'Replace the placeholder webhook path with your live n8n URL.',
    };
  }
  if (!isValidHttpUrl(url)) {
    return {
      status: 'unreachable',
      label: 'Invalid URL',
      detail: 'Enter a valid http:// or https:// webhook endpoint.',
    };
  }
  return {
    status: 'untested',
    label: 'Ready',
    detail: 'Webhook URL saved. Send a message or test connection.',
  };
}

export async function testWebhookConnection(
  webhookUrl: string,
  sessionId: string
): Promise<ConnectionInfo> {
  const targetUrl = webhookUrl.trim();
  const checkedAt = new Date().toISOString();

  if (isPlaceholderWebhookUrl(targetUrl)) {
    return {
      status: 'placeholder',
      label: 'Setup needed',
      detail: 'Replace YOUR-WEBHOOK-PATH with your live n8n webhook URL.',
      lastChecked: checkedAt,
    };
  }

  if (!isValidHttpUrl(targetUrl)) {
    return {
      status: 'unreachable',
      label: 'Invalid URL',
      detail: 'URL must start with https:// or http://.',
      lastChecked: checkedAt,
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
      },
      body: JSON.stringify({
        chatInput: 'ping',
        sessionId: `${sessionId}-healthcheck`,
      }),
      signal: controller.signal,
    });

    if (response.ok) {
      return {
        status: 'connected',
        label: 'Connected',
        detail: `Webhook responded successfully (HTTP ${response.status}).`,
        lastChecked: checkedAt,
      };
    }

    return {
      status: 'unreachable',
      label: `HTTP ${response.status}`,
      detail: `Endpoint reached, but returned HTTP ${response.status}. Ensure the workflow is active and listens for POST.`,
      lastChecked: checkedAt,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        status: 'unreachable',
        label: 'Timed out',
        detail: 'No response within 10 seconds. Check n8n execution status.',
        lastChecked: checkedAt,
      };
    }
    return {
      status: 'cors_error',
      label: 'CORS / Offline',
      detail:
        'Browser blocked the request or the URL is unreachable. Check Allowed Origins (CORS) in your n8n Webhook node.',
      lastChecked: checkedAt,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
