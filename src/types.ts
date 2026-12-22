export type CategoryId = 'financial' | 'health' | 'math' | 'everyday';

export type CalculatorId =
  | 'mortgage'
  | 'loan'
  | 'auto-loan'
  | 'compound-interest'
  | 'salary'
  | 'bmi'
  | 'calorie'
  | 'bmr'
  | 'body-fat'
  | 'scientific'
  | 'percentage'
  | 'fraction'
  | 'statistics'
  | 'age'
  | 'date-diff'
  | 'unit-converter';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CalculatorMeta {
  id: CalculatorId;
  category: CategoryId;
  name: string;
  description: string;
  keywords: string[];
  featured?: boolean;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}
