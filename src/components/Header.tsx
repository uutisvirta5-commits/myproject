import { Globe } from 'lucide-react';
import { CategoryId, Lang } from '../shared/types';
import { CATEGORY_LABELS, LANGUAGES, UI, tText } from '../shared/i18n';
import { Logo } from './Logo';

interface HeaderProps {
  lang: Lang;
  activeCategory: CategoryId | 'all';
  onGoHome: (category?: CategoryId | 'all') => void;
  onOpenScientific: () => void;
  onChangeLang: (lang: Lang) => void;
}

const CAT_ORDER: CategoryId[] = ['financial', 'health', 'math', 'everyday'];

export function Header({
  lang,
  activeCategory,
  onGoHome,
  onOpenScientific,
  onChangeLang,
}: HeaderProps) {
  const strings = UI[lang];

  return (
    <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Logo */}
        <button
          type="button"
          onClick={() => onGoHome('all')}
          aria-label="calculator home"
          className="hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Logo />
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Categories">
          <button
            type="button"
            onClick={() => onGoHome('all')}
            className={`text-sm py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeCategory === 'all'
                ? 'text-ink font-medium border-accent'
                : 'text-ink-muted hover:text-ink border-transparent'
            }`}
          >
            {strings.allTools}
          </button>
          {CAT_ORDER.map((id) => {
            const active = activeCategory === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onGoHome(id)}
                className={`text-sm py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-ink font-medium border-accent'
                    : 'text-ink-muted hover:text-ink border-transparent'
                }`}
              >
                {tText(CATEGORY_LABELS[id].shortLabel, lang)}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language selector + Primary Scientific button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <label className="relative inline-flex items-center text-ink-muted hover:text-ink">
            <Globe className="w-3.5 h-3.5 absolute start-2.5 pointer-events-none" />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as Lang)}
              className="ps-7 pe-2 py-2 text-xs font-medium bg-canvas border border-border rounded-lg text-ink focus:border-accent focus:outline-none cursor-pointer appearance-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={onOpenScientific}
            className="px-3.5 sm:px-4 py-2 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {strings.scientific}
          </button>
        </div>
      </div>
    </header>
  );
}
