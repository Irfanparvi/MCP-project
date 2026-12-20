export type ServiceCategory =
  | 'all'
  | 'pharmacy'
  | 'workspace'
  | 'research';

export type McpIconKey =
  | 'pill'
  | 'database'
  | 'mail'
  | 'calendar'
  | 'table'
  | 'book'
  | 'globe'
  | 'calculator';

export type ServiceAccent =
  | 'teal'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'green'
  | 'indigo'
  | 'cyan'
  | 'violet';

export interface McpService {
  id: string;
  name: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  description: string;
  capabilities: string;
  samplePrompt: string;
  icon: McpIconKey;
  accent: ServiceAccent;
}

export interface PharmacyHighlight {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  prompt: string;
  actionLabel: string;
}

export type ConnectionStatus =
  | 'placeholder'
  | 'untested'
  | 'checking'
  | 'connected'
  | 'cors_error'
  | 'unreachable';

export interface ConnectionInfo {
  status: ConnectionStatus;
  label: string;
  detail: string;
  lastChecked?: string;
}

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  status?: 'sent' | 'error' | 'config_required';
  errorKind?: 'cors' | 'network' | 'http' | 'placeholder' | 'timeout';
  retryPrompt?: string;
  sourceService?: string;
}

export type AppView = 'directory' | 'chat';
