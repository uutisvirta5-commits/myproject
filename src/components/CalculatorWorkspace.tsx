import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CatalogTool, CategoryId, Lang } from '../shared/types';
import { ALL_TOOLS } from '../shared/catalog';
import { CATEGORY_LABELS, UI, tText } from '../shared/i18n';
import { tr } from '../shared/translations';
import { ScientificCalculator } from './ScientificCalculator';
import { AdSlot } from './AdSlot';
import {
  AutoLoanCalculator,
  CompoundInterestCalculator,
  LoanCalculator,
  MortgageCalculator,
  SalaryCalculator,
} from './calculators/FinancialCalculators';
import {
  BMICalculator,
  BMRCalculator,
  BodyFatCalculator,
  CalorieCalculator,
} from './calculators/HealthCalculators';
import {
  FractionCalculator,
  PercentageCalculator,
  StatisticsCalculator,
} from './calculators/MathCalculators';
import {
  AgeCalculator,
  DateDiffCalculator,
  UnitConverter,
} from './calculators/EverydayCalculators';
import {
  IpSubnetCalculator,
  PasswordGenerator,
} from './calculators/ExtraFlagshipCalculators';
import { FormulaCalculator } from './calculators/FormulaCalculator';

interface CalculatorWorkspaceProps {
  tool: CatalogTool;
  lang: Lang;
  onBackHome: (category?: CategoryId | 'all') => void;
  onSelectTool: (tool: CatalogTool) => void;
}

function renderCustomCalculator(id: string) {
  switch (id) {
    case 'mortgage':
      return <MortgageCalculator />;
    case 'loan':
      return <LoanCalculator />;
    case 'auto-loan':
      return <AutoLoanCalculator />;
    case 'compound-interest':
      return <CompoundInterestCalculator />;
    case 'salary':
      return <SalaryCalculator />;
    case 'bmi':
      return <BMICalculator />;
    case 'calorie':
      return <CalorieCalculator />;
    case 'bmr':
      return <BMRCalculator />;
    case 'body-fat':
      return <BodyFatCalculator />;
    case 'scientific':
      return <ScientificCalculator />;
    case 'percentage':
      return <PercentageCalculator />;
    case 'fraction':
      return <FractionCalculator />;
    case 'statistics':
      return <StatisticsCalculator />;
    case 'age':
      return <AgeCalculator />;
    case 'date-diff':
      return <DateDiffCalculator />;
    case 'unit-converter':
      return <UnitConverter />;
    case 'password-generator':
      return <PasswordGenerator />;
    case 'ip-subnet':
      return <IpSubnetCalculator />;
    default:
      return null;
  }
}

export function CalculatorWorkspace({
  tool,
  lang,
  onBackHome,
  onSelectTool,
}: CalculatorWorkspaceProps) {
  const strings = UI[lang];
  const catLabel = tText(CATEGORY_LABELS[tool.category].label, lang);
  const catShort = tText(CATEGORY_LABELS[tool.category].shortLabel, lang);
  const toolName = tText(tool.name, lang);
  const toolDesc = tText(tool.description, lang);

  const related = ALL_TOOLS.filter(
    (c) => c.category === tool.category && c.id !== tool.id
  ).slice(0, 6);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-soft mb-6">
        <button
          type="button"
          onClick={() => onBackHome('all')}
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {strings.allTools}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onBackHome(tool.category)}
          className="text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          {catLabel}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{toolName}</span>
      </nav>

      {/* Title & SEO Description */}
      <div className="max-w-2xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink [text-wrap:balance]">
          {toolName}
        </h1>
        <p className="mt-2.5 text-base text-ink-muted leading-relaxed">
          {toolDesc}
        </p>
      </div>

      {/* Calculator UI */}
      {tool.custom ? (
        renderCustomCalculator(tool.id)
      ) : (
        <FormulaCalculator tool={tool} lang={lang} />
      )}

      {/* Google AdSense: Below Calculator */}
      <AdSlot placement="tool-top" lang={lang} className="mt-10" />

      {/* Formula Guide & SEO FAQ */}
      {(tool.formula || (tool.faqs && tool.faqs.length > 0)) && (
        <section className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {tool.formula && (
            <div className="lg:col-span-6 bg-surface border border-border rounded-2xl p-6 space-y-2.5">
              <h2 className="text-base font-semibold text-ink">
                {strings.formulaHeading}
              </h2>
              <p className="font-mono text-sm text-accent bg-accent-soft px-4 py-3 rounded-xl overflow-x-auto" dir="ltr">
                {tool.formula}
              </p>
              {tool.formulaNote && (
                <p className="text-sm text-ink-muted leading-relaxed">{tr(tool.formulaNote, lang)}</p>
              )}
            </div>
          )}
          {tool.faqs && tool.faqs.length > 0 && (
            <div className={`${tool.formula ? 'lg:col-span-6' : 'lg:col-span-12'} bg-surface border border-border rounded-2xl p-6 space-y-4`}>
              <h2 className="text-base font-semibold text-ink">
                {strings.faqHeading}
              </h2>
              <div className="divide-y divide-border">
                {tool.faqs.map((faq) => (
                  <div key={faq.q} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <h3 className="text-sm font-medium text-ink">{tr(faq.q, lang)}</h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{tr(faq.a, lang)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Google AdSense: Above Related Tools */}
      <AdSlot placement="tool-bottom" lang={lang} className="mt-10" />

      {/* Related tools */}
      {related.length > 0 && (
        <section className="mt-14 pt-10 border-t border-border">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="text-base font-semibold text-ink">
              {strings.moreIn(catLabel)}
            </h2>
            <button
              type="button"
              onClick={() => onBackHome(tool.category)}
              className="text-xs font-medium text-accent hover:text-accent-hover transition-colors cursor-pointer"
            >
              {strings.viewAllIn(catShort)}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTool(item)}
                className="group text-start bg-surface border border-border hover:border-accent-border rounded-2xl p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                    {tText(item.name, lang)}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                    {tText(item.description, lang)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft group-hover:text-accent transition-colors">
                  {strings.openBtn}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
