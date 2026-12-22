import { CategoryMeta, CalculatorMeta } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'financial',
    label: 'Financial',
    shortLabel: 'Financial',
    description: 'Home loans, interest growth, car payments, and take-home pay.',
  },
  {
    id: 'health',
    label: 'Health & Fitness',
    shortLabel: 'Health',
    description: 'Body mass index, daily calorie needs, metabolism, and body composition.',
  },
  {
    id: 'math',
    label: 'Math',
    shortLabel: 'Math',
    description: 'Scientific arithmetic, percentages, fractions, and summary statistics.',
  },
  {
    id: 'everyday',
    label: 'Everyday',
    shortLabel: 'Everyday',
    description: 'Exact age, date spans, and clear unit conversions.',
  },
];

export const CALCULATORS: CalculatorMeta[] = [
  {
    id: 'mortgage',
    category: 'financial',
    name: 'Mortgage Calculator',
    description: 'Estimate monthly payments with taxes, insurance, and a yearly schedule.',
    keywords: ['home', 'house', 'payment', 'amortization', 'property', 'interest', 'loan'],
    featured: true,
  },
  {
    id: 'compound-interest',
    category: 'financial',
    name: 'Compound Interest',
    description: 'See how savings grow over time with regular monthly contributions.',
    keywords: ['investment', 'savings', 'growth', 'apy', 'return', 'future value'],
    featured: true,
  },
  {
    id: 'loan',
    category: 'financial',
    name: 'Loan Calculator',
    description: 'Break down any personal or business loan into clear monthly installments.',
    keywords: ['emi', 'borrow', 'repayment', 'principal', 'debt', 'monthly'],
  },
  {
    id: 'auto-loan',
    category: 'financial',
    name: 'Auto Loan Calculator',
    description: 'Compare car payments including down payment, trade-in, and sales tax.',
    keywords: ['car', 'vehicle', 'payment', 'financing', 'dealer', 'trade-in'],
  },
  {
    id: 'salary',
    category: 'financial',
    name: 'Salary & Take-Home',
    description: 'Convert between annual, monthly, weekly, and hourly pay with tax estimate.',
    keywords: ['paycheck', 'wage', 'income', 'hourly', 'net', 'gross', 'tax'],
  },
  {
    id: 'bmi',
    category: 'health',
    name: 'BMI Calculator',
    description: 'Check your body mass index and healthy weight range in metric or imperial.',
    keywords: ['weight', 'height', 'body mass', 'index', 'healthy', 'obesity'],
    featured: true,
  },
  {
    id: 'calorie',
    category: 'health',
    name: 'Calorie Calculator',
    description: 'Find your daily energy needs to maintain, lose, or gradually gain weight.',
    keywords: ['tdee', 'diet', 'nutrition', 'deficit', 'food', 'kcal', 'maintenance'],
    featured: true,
  },
  {
    id: 'bmr',
    category: 'health',
    name: 'BMR Calculator',
    description: 'Estimate the calories your body burns at complete rest each day.',
    keywords: ['basal', 'metabolic', 'rate', 'metabolism', 'resting', 'energy'],
  },
  {
    id: 'body-fat',
    category: 'health',
    name: 'Body Fat Calculator',
    description: 'Estimate body fat percentage using simple tape measurements.',
    keywords: ['composition', 'waist', 'neck', 'hip', 'lean mass', 'navy'],
  },
  {
    id: 'scientific',
    category: 'math',
    name: 'Scientific Calculator',
    description: 'Full expression keypad with trig, logs, powers, roots, and saved history.',
    keywords: ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'power', 'algebra', 'basic'],
    featured: true,
  },
  {
    id: 'percentage',
    category: 'math',
    name: 'Percentage Calculator',
    description: 'Solve percent-of, ratio percentage, and percentage change instantly.',
    keywords: ['percent', 'discount', 'increase', 'decrease', 'ratio', 'margin'],
    featured: true,
  },
  {
    id: 'fraction',
    category: 'math',
    name: 'Fraction Calculator',
    description: 'Add, subtract, multiply, or divide fractions with simplified steps.',
    keywords: ['numerator', 'denominator', 'simplify', 'decimal', 'mixed'],
  },
  {
    id: 'statistics',
    category: 'math',
    name: 'Standard Deviation',
    description: 'Calculate mean, median, variance, range, and deviation for any data list.',
    keywords: ['mean', 'average', 'median', 'variance', 'data', 'stats', 'spread'],
  },
  {
    id: 'age',
    category: 'everyday',
    name: 'Age Calculator',
    description: 'Find your exact age in years, months, and days plus your next birthday.',
    keywords: ['birthday', 'dob', 'birth', 'years', 'days old', 'countdown'],
    featured: true,
  },
  {
    id: 'date-diff',
    category: 'everyday',
    name: 'Date Difference',
    description: 'Count calendar days, weeks, months, and weekdays between any two dates.',
    keywords: ['days between', 'duration', 'calendar', 'business days', 'span'],
  },
  {
    id: 'unit-converter',
    category: 'everyday',
    name: 'Unit Converter',
    description: 'Convert length, weight, temperature, volume, speed, and area effortlessly.',
    keywords: ['meters', 'feet', 'kg', 'lbs', 'celsius', 'fahrenheit', 'miles', 'km'],
    featured: true,
  },
];

export function getCategoryMeta(id: string): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function getCalculatorMeta(id: string): CalculatorMeta | undefined {
  return CALCULATORS.find((c) => c.id === id);
}
