import { Cross, Settings2 } from 'lucide-react';
import type { AppView, ConnectionInfo } from '../types/pharmacy';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenSettings: () => void;
  connectionInfo: ConnectionInfo;
}

export function getStatusDotClass(status: ConnectionInfo['status']): string {
  switch (status) {
    case 'connected':
      return 'bg-emerald-500';
    case 'checking':
      return 'bg-teal-500';
    case 'cors_error':
    case 'unreachable':
      return 'bg-rose-500';
    case 'placeholder':
      return 'bg-amber-500';
    case 'untested':
    default:
      return 'bg-teal-600';
  }
}

export function Header({
  activeView,
  onSelectView,
  onOpenSettings,
  connectionInfo,
}: HeaderProps) {
  const scrollToSection = (id: string) => {
    if (activeView !== 'directory') {
      onSelectView('directory');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavDirectory = () => {
    onSelectView('directory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-teal-100/90 bg-white/95 backdrop-blur-md">
      {/* Subtle brand color ribbon */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-teal-600 via-emerald-500 to-sky-500"
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={handleNavDirectory}
          className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-sm shadow-teal-900/15">
            <Cross className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            MediPlus
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex lg:gap-8"
        >
          <button
            type="button"
            onClick={() => scrollToSection('pharmacy-care')}
            className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
          >
            Pharmacy Care
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('mcp-services')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded ${
              activeView === 'directory'
                ? 'border-b-2 border-teal-600 font-semibold text-teal-800'
                : 'border-b-2 border-transparent hover:text-teal-800'
            }`}
          >
            MCP Services
          </button>
          <button
            type="button"
            onClick={() => onSelectView('chat')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded ${
              activeView === 'chat'
                ? 'border-b-2 border-teal-600 font-semibold text-teal-800'
                : 'border-b-2 border-transparent hover:text-teal-800'
            }`}
          >
            AI Agent
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('integration-flow')}
            className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
          >
            How It Works
          </button>
        </nav>

        {/* Zone 3: Live webhook connection status + Settings action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-teal-200/80 bg-teal-50/50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0"
            title={connectionInfo.detail}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${getStatusDotClass(
                connectionInfo.status
              )}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{connectionInfo.label}</span>
            <span className="hidden sm:inline text-teal-200" aria-hidden="true">
              |
            </span>
            <Settings2 className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Compact mobile view switcher */}
      <div className="flex items-center gap-1.5 border-t border-teal-100/80 bg-teal-50/40 px-3 py-1.5 md:hidden">
        <button
          type="button"
          onClick={handleNavDirectory}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeView === 'directory'
              ? 'bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-xs'
              : 'text-slate-700 hover:bg-white'
          }`}
        >
          Services & Directory
        </button>
        <button
          type="button"
          onClick={() => onSelectView('chat')}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeView === 'chat'
              ? 'bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-xs'
              : 'text-slate-700 hover:bg-white'
          }`}
        >
          MediPlus AI Agent
        </button>
      </div>
    </header>
  );
}
