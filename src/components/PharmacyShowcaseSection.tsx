import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  Leaf,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react';
import { PHARMACY_HIGHLIGHTS } from '../data/mcpServices';

const WELLNESS_BANNER_IMAGE =
  '/src/assets/images/herbal_wellness_apothecary_1797761426778.jpg';

interface PharmacyShowcaseSectionProps {
  onTryInChat: (prompt: string, label: string) => void;
}

function HighlightCardImage({
  src,
  alt,
  index,
}: {
  src: string;
  alt: string;
  index: number;
}) {
  const [failed, setFailed] = useState(false);

  const fallbackIcons = [
    <ShieldCheck key="s" className="h-8 w-8 text-teal-700" />,
    <HeartPulse key="h" className="h-8 w-8 text-emerald-700" />,
    <PackageCheck key="p" className="h-8 w-8 text-sky-700" />,
  ];

  const fallbackGradients = [
    'from-teal-50 via-white to-emerald-50',
    'from-emerald-50 via-white to-cyan-50',
    'from-sky-50 via-white to-teal-50',
  ];

  if (failed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${
          fallbackGradients[index % fallbackGradients.length]
        }`}
      >
        {fallbackIcons[index % fallbackIcons.length]}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
}

const CARD_ACCENTS = [
  {
    eyebrow: 'text-teal-700',
    button:
      'text-teal-700 hover:text-teal-900 group-hover:underline underline-offset-4',
    border: 'hover:border-teal-300',
  },
  {
    eyebrow: 'text-emerald-700',
    button:
      'text-emerald-700 hover:text-emerald-900 group-hover:underline underline-offset-4',
    border: 'hover:border-emerald-300',
  },
  {
    eyebrow: 'text-sky-700',
    button:
      'text-sky-700 hover:text-sky-900 group-hover:underline underline-offset-4',
    border: 'hover:border-sky-300',
  },
];

export function PharmacyShowcaseSection({
  onTryInChat,
}: PharmacyShowcaseSectionProps) {
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  return (
    <section
      id="pharmacy-care"
      aria-labelledby="pharmacy-care-heading"
      className="scroll-mt-20 border-t border-slate-200/80 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-700">
              Everyday Pharmacy Experience
            </p>
            <h2
              id="pharmacy-care-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl text-balance"
            >
              Designed for faster, calmer patient care
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600">
            From stock verification to refill reminders and digital receipts,
            every routine pharmacy task works together in one place.
          </p>
        </div>

        {/* 3-Card Photo Showcase */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
          {PHARMACY_HIGHLIGHTS.map((item, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            return (
              <article
                key={item.id}
                className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-900/5 ${accent.border}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <HighlightCardImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    index={idx}
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className={`text-xs font-semibold ${accent.eyebrow}`}>
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onTryInChat(item.prompt, item.title)}
                    className={`mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded ${accent.button}`}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Rich Emerald & Marble Feature Banner */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-sky-50/60">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
              <p className="text-sm font-semibold text-teal-800">
                Wellness & Store Policies
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
                Clear guidance on supplements, storage, and returns
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                Ask MediPlus AI Agent about daily vitamin pairings, cold-chain
                storage guidelines, prescription eligibility, or our return
                policy—sourced directly from your RAG Knowledge Base and trusted
                medical references.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onTryInChat(
                      'Explain MediPlus storage guidelines and return policy for syrups and refrigerated medicines.',
                      'RAG Knowledge Base'
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-900/15 transition-all hover:from-teal-800 hover:to-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  Ask About Policies
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onTryInChat(
                      'Search Wikipedia for Vitamin D3 benefits, natural sources, and standard daily wellness guidance.',
                      'Wikipedia Search'
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white/90 px-5 py-2.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap"
                >
                  Explore Vitamin Reference
                </button>
              </div>
            </div>

            <div className="relative min-h-[240px] sm:min-h-[300px] lg:col-span-6">
              {bannerImgFailed ? (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-100 p-8">
                  <Leaf className="h-16 w-16 text-teal-700/70" aria-hidden="true" />
                </div>
              ) : (
                <img
                  src={WELLNESS_BANNER_IMAGE}
                  alt="Minimalist frosted vitamin dropper bottles, white ceramic mortar and pestle, and eucalyptus leaves on marble"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
