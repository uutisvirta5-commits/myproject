import type { CatalogTool, CategoryId } from './types.ts';
import { FINANCIAL_TOOLS } from './tools/financial.ts';
import { HEALTH_TOOLS } from './tools/health.ts';
import { MATH_TOOLS } from './tools/math.ts';
import { EVERYDAY_TOOLS } from './tools/everyday.ts';

export const ALL_TOOLS: CatalogTool[] = [
  ...FINANCIAL_TOOLS,
  ...HEALTH_TOOLS,
  ...MATH_TOOLS,
  ...EVERYDAY_TOOLS,
];

export const CATEGORY_IDS: CategoryId[] = ['financial', 'health', 'math', 'everyday'];

export function getToolBySlug(category: string, slug: string): CatalogTool | undefined {
  return ALL_TOOLS.find((t) => t.category === category && t.slug === slug);
}

export function getToolById(id: string): CatalogTool | undefined {
  return ALL_TOOLS.find((t) => t.id === id);
}

export function getToolsByCategory(category: CategoryId): CatalogTool[] {
  return ALL_TOOLS.filter((t) => t.category === category);
}
