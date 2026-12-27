import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { Lang } from '../shared/types';
import { LANGUAGES } from '../shared/i18n';

interface LanguageSwitcherProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export function LanguageSwitcher({ lang, onChangeLang }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [hasClicked, setHasClicked] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, LANGUAGES.findIndex((l) => l.code === lang))
  );
  const [pulseKey, setPulseKey] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const idx = LANGUAGES.findIndex((l) => l.code === lang);
    if (idx >= 0) setActiveIndex(idx);
  }, [lang]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % LANGUAGES.length;
          itemRefs.current[next]?.focus();
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + LANGUAGES.length) % LANGUAGES.length;
          itemRefs.current[next]?.focus();
          return next;
        });
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: Lang) => {
    setOpen(false);
    if (code !== lang) {
      setPulseKey((k) => k + 1);
      onChangeLang(code);
    }
    buttonRef.current?.focus();
  };

  const showAttract = !hasClicked && !open;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setHasClicked(true);
          setOpen((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            setHasClicked(true);
            setOpen(true);
            const idx = LANGUAGES.findIndex((l) => l.code === lang);
            setActiveIndex(idx >= 0 ? idx : 0);
            requestAnimationFrame(() => itemRefs.current[idx >= 0 ? idx : 0]?.focus());
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.nativeName}`}
        className={`relative group inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-xl border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.96] ${
          open
            ? 'bg-accent-soft border-accent-border text-accent shadow-[0_0_0_3px_rgba(37,99,166,0.12)]'
            : showAttract
            ? 'bg-accent-soft/80 border-accent-border text-accent hover:bg-accent-soft lang-attract-btn'
            : 'bg-canvas border-border text-ink hover:border-border-strong hover:bg-surface hover:shadow-[0_2px_8px_rgba(25,35,52,0.06)]'
        }`}
      >
        {showAttract && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -end-0.5 flex h-2.5 w-2.5 pointer-events-none"
          >
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-70" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent ring-2 ring-surface" />
          </span>
        )}
        <Globe
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open
              ? 'text-accent rotate-180 scale-110'
              : showAttract
              ? 'text-accent lang-attract-globe'
              : 'text-ink-muted group-hover:text-accent group-hover:rotate-[28deg]'
          }`}
        />
        <span
          key={`${current.code}-${pulseKey}`}
          className="inline-block min-w-[1.5rem] text-center tracking-wide lang-label-swap"
        >
          {current.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-180 text-accent' : 'text-ink-soft group-hover:text-ink'
          }`}
        />
      </button>

      {/* Smoothly animated dropdown menu */}
      <div
        role="listbox"
        aria-label="Language"
        aria-hidden={!open}
        className={`absolute end-0 mt-2 w-48 p-1.5 bg-surface/98 backdrop-blur-xl border border-border rounded-2xl shadow-[0_18px_40px_-14px_rgba(25,35,52,0.22),0_4px_12px_-4px_rgba(25,35,52,0.08)] origin-top-right rtl:origin-top-left z-50 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? 'opacity-100 scale-100 translate-y-0 visible pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-2 invisible pointer-events-none'
        }`}
      >
        {LANGUAGES.map((item, idx) => {
          const isSelected = item.code === lang;
          return (
            <button
              key={item.code}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={isSelected}
              tabIndex={open ? 0 : -1}
              onClick={() => handleSelect(item.code)}
              onMouseEnter={() => setActiveIndex(idx)}
              style={{
                transitionDelay: open ? `${idx * 35}ms` : '0ms',
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-start transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
              } ${
                isSelected
                  ? 'bg-accent-soft text-accent font-semibold'
                  : activeIndex === idx
                  ? 'bg-subtle text-ink'
                  : 'text-ink-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`font-mono text-[10px] font-semibold tracking-wider w-7 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    isSelected
                      ? 'bg-accent text-white'
                      : 'bg-canvas border border-border text-ink-muted'
                  }`}
                >
                  {item.label}
                </span>
                <span className="text-[13px] truncate" dir={item.dir}>
                  {item.nativeName}
                </span>
              </span>
              <span
                className={`inline-flex items-center justify-center w-4 h-4 shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                }`}
              >
                <Check className="w-3.5 h-3.5 text-accent stroke-[2.5]" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
