import { useEffect, useRef } from 'react';
import { Lang } from '../shared/types';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export type AdPlacement =
  | 'home-top'
  | 'home-mid'
  | 'tool-top'
  | 'tool-bottom'
  | 'trust-mid';

interface AdSlotProps {
  placement: AdPlacement;
  lang: Lang;
  className?: string;
}

const AD_LABEL: Record<Lang, string> = {
  en: 'Advertisement',
  fr: 'Publicité',
  es: 'Publicidad',
  de: 'Werbung',
  ar: 'إعلان',
};

const ADSENSE_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT || '').trim();

function getSlotId(placement: AdPlacement): string {
  const envMap: Record<AdPlacement, string | undefined> = {
    'home-top': import.meta.env.VITE_ADSENSE_SLOT_HOME_TOP,
    'home-mid': import.meta.env.VITE_ADSENSE_SLOT_HOME_MID,
    'tool-top': import.meta.env.VITE_ADSENSE_SLOT_TOOL_TOP,
    'tool-bottom': import.meta.env.VITE_ADSENSE_SLOT_TOOL_BOTTOM,
    'trust-mid': import.meta.env.VITE_ADSENSE_SLOT_TRUST_MID,
  };
  return (envMap[placement] || import.meta.env.VITE_ADSENSE_SLOT_DEFAULT || '').trim();
}

const PLACEMENT_META: Record<
  AdPlacement,
  { minHeightClass: string; format: 'horizontal' | 'auto'; hint: string }
> = {
  'home-top': {
    minHeightClass: 'min-h-[96px] sm:min-h-[104px]',
    format: 'horizontal',
    hint: '728 × 90 · Responsive',
  },
  'home-mid': {
    minHeightClass: 'min-h-[104px] sm:min-h-[120px]',
    format: 'auto',
    hint: 'Google AdSense · Responsive',
  },
  'tool-top': {
    minHeightClass: 'min-h-[96px] sm:min-h-[104px]',
    format: 'horizontal',
    hint: '728 × 90 · Responsive',
  },
  'tool-bottom': {
    minHeightClass: 'min-h-[104px] sm:min-h-[124px]',
    format: 'auto',
    hint: 'Google AdSense · Responsive',
  },
  'trust-mid': {
    minHeightClass: 'min-h-[96px] sm:min-h-[108px]',
    format: 'horizontal',
    hint: 'Google AdSense · Responsive',
  },
};

function ensureAdSenseScript(clientId: string) {
  if (typeof document === 'undefined') return;
  const existing = document.querySelector('script[data-adsbygoogle-loader="true"]');
  if (existing) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-adsbygoogle-loader', 'true');
  document.head.appendChild(script);
}

export function AdSlot({ placement, lang, className = '' }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const slotId = getSlotId(placement);
  const meta = PLACEMENT_META[placement];
  const isLive = /^ca-pub-\d+$/i.test(ADSENSE_CLIENT) && Boolean(slotId);

  useEffect(() => {
    if (!isLive) return;
    ensureAdSenseScript(ADSENSE_CLIENT);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors in strict mode or blocked ad environments
    }
  }, [isLive, placement, slotId, lang]);

  return (
    <aside
      aria-label={AD_LABEL[lang]}
      data-ad-placement={placement}
      className={`w-full ${className}`}
    >
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft/80 select-none">
          {AD_LABEL[lang]}
        </span>

        {isLive ? (
          <div
            className={`w-full ${meta.minHeightClass} flex items-center justify-center rounded-2xl bg-subtle/50 overflow-hidden`}
          >
            <ins
              ref={insRef}
              className="adsbygoogle block w-full"
              style={{ display: 'block' }}
              data-ad-client={ADSENSE_CLIENT}
              data-ad-slot={slotId}
              data-ad-format={meta.format}
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div
            className={`w-full ${meta.minHeightClass} flex flex-col items-center justify-center gap-1 px-4 rounded-2xl bg-surface/75 border border-dashed border-border-strong/80 text-center`}
          >
            <span className="text-xs font-medium text-ink-muted tracking-tight">
              Google AdSense
            </span>
            <span className="text-[11px] font-mono text-ink-soft" dir="ltr">
              {meta.hint}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
