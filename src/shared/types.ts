export type Lang = 'en' | 'fr' | 'es' | 'de' | 'ar';

export type CategoryId = 'financial' | 'health' | 'math' | 'everyday';

export type TrustPageId = 'about' | 'privacy' | 'terms' | 'contact';

export type LocalizedText = {
  en: string;
  fr: string;
  es: string;
  de: string;
  ar: string;
};

export type InputFieldSpec =
  | {
      key: string;
      type: 'number';
      label: string;
      defaultValue: string;
      prefix?: string;
      suffix?: string;
      min?: number;
      max?: number;
      step?: number;
      hint?: string;
    }
  | {
      key: string;
      type: 'select';
      label: string;
      defaultValue: string;
      options: { value: string; label: string }[];
    };

export interface ToolFaq {
  q: string;
  a: string;
}

export interface CatalogTool {
  id: string;
  slug: string;
  category: CategoryId;
  custom?: boolean;
  featured?: boolean;
  name: LocalizedText;
  description: LocalizedText;
  keywords: string[];
  formula?: string;
  formulaNote?: string;
  inputs?: InputFieldSpec[];
  faqs?: ToolFaq[];
}

export interface BreakdownSegment {
  label: string;
  value: number;
  color: string;
}

export interface OutputRow {
  label: string;
  value: string;
  accent?: boolean;
  muted?: boolean;
}

export interface FormulaResult {
  primaryLabel: string;
  primaryValue: string;
  primaryNote?: string;
  error?: string;
  rows: OutputRow[];
  split?: BreakdownSegment[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: Lang;
}
