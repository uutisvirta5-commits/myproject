import React from 'react';

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  prefix?: string;
  suffix?: string;
  step?: string;
  min?: string;
  max?: string;
  hint?: string;
  id?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 'any',
  min,
  max,
  hint,
  id,
}: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </div>
      <div className="relative flex items-center bg-canvas border border-border rounded-xl focus-within:border-accent focus-within:bg-surface transition-colors">
        {prefix && (
          <span className="pl-3.5 text-sm text-ink-muted select-none shrink-0">{prefix}</span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          step={step}
          min={min}
          max={max}
          className={`w-full py-2.5 bg-transparent text-ink font-mono text-[15px] tabular-nums focus:outline-none ${
            prefix ? 'pl-2' : 'pl-3.5'
          } ${suffix ? 'pr-2' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pr-3.5 text-sm text-ink-muted select-none shrink-0">{suffix}</span>
        )}
      </div>
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  id?: string;
}

export function SelectField({ label, value, onChange, options, id }: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl text-ink text-sm focus:border-accent focus:bg-surface focus:outline-none transition-colors cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface SegmentedToggleProps<T extends string> {
  label?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}

export function SegmentedToggle<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedToggleProps<T>) {
  return (
    <div className="space-y-1.5">
      {label && <span className="block text-sm font-medium text-ink">{label}</span>}
      <div className="inline-flex w-full p-1 bg-subtle rounded-xl gap-1">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ResultRowProps {
  label: string;
  value: string;
  accent?: boolean;
  muted?: boolean;
}

export function ResultRow({ label, value, accent, muted }: ResultRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-b-0">
      <span className={`text-sm ${muted ? 'text-ink-soft' : 'text-ink-muted'}`}>{label}</span>
      <span
        className={`font-mono text-sm tabular-nums ${
          accent ? 'text-accent font-semibold' : 'text-ink font-medium'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

interface TwoColCalculatorLayoutProps {
  inputs: React.ReactNode;
  results: React.ReactNode;
  bottom?: React.ReactNode;
}

export function TwoColCalculatorLayout({
  inputs,
  results,
  bottom,
}: TwoColCalculatorLayoutProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-surface border border-border rounded-2xl p-6 space-y-5">
          {inputs}
        </div>
        <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6 sm:p-7">
          {results}
        </div>
      </div>
      {bottom && (
        <div className="bg-surface border border-border rounded-2xl p-6 sm:p-7">{bottom}</div>
      )}
    </div>
  );
}
