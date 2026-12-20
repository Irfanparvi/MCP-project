import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Database,
  Globe,
  Mail,
  Pill,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { MCP_SERVICES, SERVICE_CATEGORIES } from '../data/mcpServices';
import type {
  McpIconKey,
  ServiceAccent,
  ServiceCategory,
} from '../types/pharmacy';

interface McpServicesSectionProps {
  onTryInChat: (samplePrompt: string, serviceName: string) => void;
}

const ACCENT_STYLES: Record<
  ServiceAccent,
  {
    iconBox: string;
    iconColor: string;
    hoverBorder: string;
    topBar: string;
    button: string;
    categoryText: string;
  }
> = {
  teal: {
    iconBox: 'bg-teal-50 ring-1 ring-teal-200/70 group-hover:bg-teal-100/80',
    iconColor: 'text-teal-700',
    hoverBorder: 'hover:border-teal-300',
    topBar: 'bg-teal-500',
    button:
      'border-teal-200 bg-teal-50/70 text-teal-800 hover:border-teal-700 hover:bg-teal-700 hover:text-white',
    categoryText: 'text-teal-700',
  },
  sky: {
    iconBox: 'bg-sky-50 ring-1 ring-sky-200/70 group-hover:bg-sky-100/80',
    iconColor: 'text-sky-700',
    hoverBorder: 'hover:border-sky-300',
    topBar: 'bg-sky-500',
    button:
      'border-sky-200 bg-sky-50/70 text-sky-800 hover:border-sky-600 hover:bg-sky-600 hover:text-white',
    categoryText: 'text-sky-700',
  },
  emerald: {
    iconBox:
      'bg-emerald-50 ring-1 ring-emerald-200/70 group-hover:bg-emerald-100/80',
    iconColor: 'text-emerald-700',
    hoverBorder: 'hover:border-emerald-300',
    topBar: 'bg-emerald-500',
    button:
      'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white',
    categoryText: 'text-emerald-700',
  },
  amber: {
    iconBox: 'bg-amber-50 ring-1 ring-amber-200/70 group-hover:bg-amber-100/80',
    iconColor: 'text-amber-700',
    hoverBorder: 'hover:border-amber-300',
    topBar: 'bg-amber-500',
    button:
      'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-600 hover:bg-amber-600 hover:text-white',
    categoryText: 'text-amber-700',
  },
  green: {
    iconBox: 'bg-green-50 ring-1 ring-green-200/70 group-hover:bg-green-100/80',
    iconColor: 'text-green-700',
    hoverBorder: 'hover:border-green-300',
    topBar: 'bg-green-500',
    button:
      'border-green-200 bg-green-50/70 text-green-800 hover:border-green-600 hover:bg-green-600 hover:text-white',
    categoryText: 'text-green-700',
  },
  indigo: {
    iconBox:
      'bg-indigo-50 ring-1 ring-indigo-200/70 group-hover:bg-indigo-100/80',
    iconColor: 'text-indigo-700',
    hoverBorder: 'hover:border-indigo-300',
    topBar: 'bg-indigo-500',
    button:
      'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white',
    categoryText: 'text-indigo-700',
  },
  cyan: {
    iconBox: 'bg-cyan-50 ring-1 ring-cyan-200/70 group-hover:bg-cyan-100/80',
    iconColor: 'text-cyan-700',
    hoverBorder: 'hover:border-cyan-300',
    topBar: 'bg-cyan-500',
    button:
      'border-cyan-200 bg-cyan-50/70 text-cyan-800 hover:border-cyan-600 hover:bg-cyan-600 hover:text-white',
    categoryText: 'text-cyan-700',
  },
  violet: {
    iconBox:
      'bg-violet-50 ring-1 ring-violet-200/70 group-hover:bg-violet-100/80',
    iconColor: 'text-violet-700',
    hoverBorder: 'hover:border-violet-300',
    topBar: 'bg-violet-500',
    button:
      'border-violet-200 bg-violet-50/70 text-violet-800 hover:border-violet-600 hover:bg-violet-600 hover:text-white',
    categoryText: 'text-violet-700',
  },
};

function renderServiceIcon(icon: McpIconKey, colorClass: string) {
  const iconClass = `h-5 w-5 ${colorClass}`;
  switch (icon) {
    case 'pill':
      return <Pill className={iconClass} aria-hidden="true" />;
    case 'database':
      return <Database className={iconClass} aria-hidden="true" />;
    case 'mail':
      return <Mail className={iconClass} aria-hidden="true" />;
    case 'calendar':
      return <CalendarClock className={iconClass} aria-hidden="true" />;
    case 'table':
      return <Table2 className={iconClass} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={iconClass} aria-hidden="true" />;
    case 'globe':
      return <Globe className={iconClass} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={iconClass} aria-hidden="true" />;
  }
}

export function McpServicesSection({ onTryInChat }: McpServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>('all');
  const [query, setQuery] = useState('');

  const filteredServices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return MCP_SERVICES.filter((service) => {
      const matchesCategory =
        selectedCategory === 'all' || service.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      return (
        service.name.toLowerCase().includes(normalized) ||
        service.description.toLowerCase().includes(normalized) ||
        service.capabilities.toLowerCase().includes(normalized) ||
        service.categoryLabel.toLowerCase().includes(normalized)
      );
    });
  }, [selectedCategory, query]);

  return (
    <section
      id="mcp-services"
      aria-labelledby="mcp-services-heading"
      className="services-atmosphere scroll-mt-20 border-t border-slate-200/70 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-5 border-b border-teal-200/60 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-teal-700">
              n8n MCP Server Directory
            </p>
            <h2
              id="mcp-services-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl text-balance"
            >
              Connected MCP Services
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Eight specialized pharmacy, workspace, and medical reference tools
              routed through your n8n MCP server. Select any tool to insert a
              ready-to-send prompt into MediPlus AI Agent.
            </p>
          </div>

          <div className="shrink-0 text-sm text-slate-600 tabular-nums">
            Showing{' '}
            <span className="font-bold text-teal-800">
              {filteredServices.length}
            </span>{' '}
            of{' '}
            <span className="font-bold text-slate-900">
              {MCP_SERVICES.length}
            </span>{' '}
            active tools
          </div>
        </div>

        {/* Filter bar & Search */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter MCP services by category"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-white/90 p-1 shadow-xs"
          >
            {SERVICE_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isSelected
                      ? 'bg-gradient-to-r from-teal-700 to-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-teal-50 hover:text-teal-900'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 lg:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-600/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search connected tools..."
              aria-label="Search connected MCP tools"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Cards grid */}
        {filteredServices.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
            <p className="text-base font-semibold text-slate-900">
              No MCP services match “{query}”
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Try a different keyword or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="mt-5 inline-flex items-center rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredServices.map((service) => {
              const style = ACCENT_STYLES[service.accent];
              return (
                <article
                  key={service.id}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 ${style.hoverBorder}`}
                >
                  {/* Subtle top accent stripe */}
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${style.topBar} opacity-80 transition-opacity group-hover:opacity-100`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start justify-between gap-3 pt-1">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${style.iconBox}`}
                    >
                      {renderServiceIcon(service.icon, style.iconColor)}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Active
                    </span>
                  </div>

                  <div className="mt-4 flex-1">
                    <p className={`text-xs font-semibold ${style.categoryText}`}>
                      {service.categoryLabel}
                    </p>
                    <h3 className="mt-1 text-base font-bold leading-snug text-slate-900">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-xs leading-relaxed text-slate-500">
                      {service.capabilities}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onTryInChat(service.samplePrompt, service.name)
                      }
                      className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 whitespace-nowrap ${style.button}`}
                    >
                      <span>Try in Chat</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
