import { useEffect, useMemo, useState } from 'react';
import { CatalogTool, Lang } from '../../shared/types';
import { UI } from '../../shared/i18n';
import { tr } from '../../shared/translations';
import { runFormula } from '../../utils/formulaEngine';
import { NumberField, ResultRow, SelectField, TwoColCalculatorLayout } from '../FormFields';

interface FormulaCalculatorProps {
  tool: CatalogTool;
  lang: Lang;
}

export function FormulaCalculator({ tool, lang }: FormulaCalculatorProps) {
  const strings = UI[lang];
  const initialValues = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of tool.inputs ?? []) {
      map[f.key] = f.defaultValue;
    }
    return map;
  }, [tool]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const result = useMemo(() => runFormula(tool.id, values), [tool.id, values]);
  const totalSplit = (result.split ?? []).reduce((s, item) => s + Math.max(0, item.value), 0) || 1;

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <h2 className="text-sm font-semibold text-ink">{strings.inputsHeading}</h2>
          <div className="space-y-4">
            {(tool.inputs ?? []).map((field) => {
              if (field.type === 'select') {
                return (
                  <SelectField
                    key={field.key}
                    id={`${tool.id}-${field.key}`}
                    label={tr(field.label, lang)}
                    value={values[field.key] ?? field.defaultValue}
                    onChange={(val) => setValues((prev) => ({ ...prev, [field.key]: val }))}
                    options={field.options.map((opt) => ({ value: opt.value, label: tr(opt.label, lang) }))}
                  />
                );
              }
              return (
                <NumberField
                  key={field.key}
                  id={`${tool.id}-${field.key}`}
                  label={tr(field.label, lang)}
                  value={values[field.key] ?? field.defaultValue}
                  onChange={(val) => setValues((prev) => ({ ...prev, [field.key]: val }))}
                  prefix={field.prefix}
                  suffix={field.suffix}
                  min={field.min !== undefined ? String(field.min) : undefined}
                  max={field.max !== undefined ? String(field.max) : undefined}
                  step={field.step !== undefined ? String(field.step) : 'any'}
                  hint={field.hint ? tr(field.hint, lang) : undefined}
                />
              );
            })}
          </div>
        </>
      }
      results={
        result.error ? (
          <p className="text-sm text-[#B45309] font-medium py-8">{tr(result.error, lang)}</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">{tr(result.primaryLabel, lang)}</p>
            <p className="mt-1 font-mono text-3xl sm:text-[40px] font-semibold tracking-tight text-ink tabular-nums break-words">
              {result.primaryValue}
            </p>
            {result.primaryNote && (
              <p className="mt-1.5 text-sm text-ink-muted">{tr(result.primaryNote, lang)}</p>
            )}

            {result.split && result.split.length > 0 && (
              <div className="space-y-3 mt-6">
                <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden flex gap-0.5">
                  {result.split.map((s) => {
                    const pct = (Math.max(0, s.value) / totalSplit) * 100;
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={s.label}
                        style={{ width: `${pct}%`, backgroundColor: s.color }}
                        className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-200"
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-muted">
                  {result.split.map((s) => (
                    <span key={s.label} className="inline-flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span>
                        {tr(s.label, lang)} · {Math.round((Math.max(0, s.value) / totalSplit) * 100)}%
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.rows.length > 0 && (
              <div className="mt-6">
                {result.rows.map((row) => (
                  <ResultRow
                    key={row.label}
                    label={tr(row.label, lang)}
                    value={row.value}
                    accent={row.accent}
                    muted={row.muted}
                  />
                ))}
              </div>
            )}
          </>
        )
      }
    />
  );
}
