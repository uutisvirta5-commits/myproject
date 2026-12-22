import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  NumberField,
  ResultRow,
  SegmentedToggle,
  SelectField,
  TwoColCalculatorLayout,
} from '../FormFields';
import { formatNumber } from '../../utils/math';

function toInputDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState('1996-05-14');
  const [asOfDate, setAsOfDate] = useState(() => toInputDate(new Date()));

  const data = useMemo(() => {
    const start = new Date(`${birthDate}T00:00:00`);
    const end = new Date(`${asOfDate}T00:00:00`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return { error: 'Please select a birth date earlier than the target date.' };
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months--;
      const prevMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    const nextBday = new Date(end.getFullYear(), start.getMonth(), start.getDate());
    if (nextBday < end) {
      nextBday.setFullYear(end.getFullYear() + 1);
    }
    const daysToNext = Math.ceil((nextBday.getTime() - end.getTime()) / (1000 * 60 * 60 * 24));
    const weekday = start.toLocaleDateString('en-US', { weekday: 'long' });

    return { error: null, years, months, days, totalDays, totalWeeks, totalMonths, daysToNext, weekday };
  }, [birthDate, asOfDate]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <label htmlFor="age-birth" className="block text-sm font-medium text-ink">
              Date of birth
            </label>
            <input
              id="age-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="age-asof" className="block text-sm font-medium text-ink">
              Calculate age on
            </label>
            <input
              id="age-asof"
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </div>
        </>
      }
      results={
        data.error ? (
          <p className="text-sm text-[#B45309] font-medium py-8">{data.error}</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">Exact age</p>
            <p className="mt-1 font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {data.years} yrs · {data.months} mo · {data.days} d
            </p>
            <p className="mt-1 text-sm text-ink-muted">Born on a {data.weekday}</p>

            <div className="mt-6">
              <ResultRow
                label="Next birthday"
                value={data.daysToNext === 0 ? 'Today' : `In ${data.daysToNext} days`}
                accent
              />
              <ResultRow label="Total months lived" value={formatNumber(data.totalMonths!, 0)} />
              <ResultRow label="Total weeks lived" value={formatNumber(data.totalWeeks!, 0)} />
              <ResultRow label="Total days lived" value={formatNumber(data.totalDays!, 0)} />
            </div>
          </>
        )
      }
    />
  );
}

export function DateDiffCalculator() {
  const [startDate, setStartDate] = useState(() => toInputDate(new Date()));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return toInputDate(d);
  });

  const data = useMemo(() => {
    const a = new Date(`${startDate}T00:00:00`);
    const b = new Date(`${endDate}T00:00:00`);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return null;
    const early = a <= b ? a : b;
    const late = a <= b ? b : a;
    const totalDays = Math.round((late.getTime() - early.getTime()) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    let weekdays = 0;
    const cur = new Date(early);
    while (cur < late) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) weekdays++;
      cur.setDate(cur.getDate() + 1);
    }

    return { totalDays, weeks, remDays, weekdays, approxMonths: totalDays / 30.4375 };
  }, [startDate, endDate]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <label htmlFor="dd-start" className="block text-sm font-medium text-ink">
              Start date
            </label>
            <input
              id="dd-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="dd-end" className="block text-sm font-medium text-ink">
              End date
            </label>
            <input
              id="dd-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </div>
        </>
      }
      results={
        !data ? (
          <p className="text-sm text-ink-soft py-8">Select two valid dates.</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">Calendar span</p>
            <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(data.totalDays, 0)}{' '}
              <span className="text-lg font-normal text-ink-muted">days</span>
            </p>
            <div className="mt-6">
              <ResultRow label="Weeks and days" value={`${data.weeks} weeks, ${data.remDays} days`} accent />
              <ResultRow label="Weekdays (Mon–Fri)" value={`${formatNumber(data.weekdays, 0)} days`} />
              <ResultRow label="Approximate months" value={`${formatNumber(data.approxMonths, 1)} months`} />
              <ResultRow label="Total hours" value={`${formatNumber(data.totalDays * 24, 0)} hrs`} />
            </div>
          </>
        )
      }
    />
  );
}

type UnitGroup = 'length' | 'weight' | 'temperature' | 'volume';

const LINEAR_UNITS: Record<
  Exclude<UnitGroup, 'temperature'>,
  { label: string; toBase: Record<string, number>; labels: Record<string, string> }
> = {
  length: {
    label: 'Length',
    toBase: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    labels: {
      m: 'Meters (m)',
      km: 'Kilometers (km)',
      cm: 'Centimeters (cm)',
      mm: 'Millimeters (mm)',
      mi: 'Miles (mi)',
      yd: 'Yards (yd)',
      ft: 'Feet (ft)',
      in: 'Inches (in)',
    },
  },
  weight: {
    label: 'Weight',
    toBase: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523 },
    labels: {
      kg: 'Kilograms (kg)',
      g: 'Grams (g)',
      mg: 'Milligrams (mg)',
      lb: 'Pounds (lb)',
      oz: 'Ounces (oz)',
    },
  },
  volume: {
    label: 'Volume',
    toBase: { l: 1, ml: 0.001, gal: 3.785411784, cup: 0.236588236, floz: 0.0295735296 },
    labels: {
      l: 'Liters (L)',
      ml: 'Milliliters (mL)',
      gal: 'US Gallons (gal)',
      cup: 'US Cups',
      floz: 'Fluid Ounces (fl oz)',
    },
  },
};

const TEMP_LABELS: Record<string, string> = {
  c: 'Celsius (°C)',
  f: 'Fahrenheit (°F)',
  k: 'Kelvin (K)',
};

function convertTemp(val: number, from: string, to: string): number {
  let c = val;
  if (from === 'f') c = ((val - 32) * 5) / 9;
  if (from === 'k') c = val - 273.15;

  if (to === 'f') return (c * 9) / 5 + 32;
  if (to === 'k') return c + 273.15;
  return c;
}

export function UnitConverter() {
  const [group, setGroup] = useState<UnitGroup>('length');
  const [value, setValue] = useState('10');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  const unitOptions = useMemo(() => {
    const labels = group === 'temperature' ? TEMP_LABELS : LINEAR_UNITS[group].labels;
    return Object.entries(labels).map(([k, v]) => ({ value: k, label: v }));
  }, [group]);

  const handleGroupChange = (next: UnitGroup) => {
    setGroup(next);
    if (next === 'length') {
      setFromUnit('km');
      setToUnit('mi');
    } else if (next === 'weight') {
      setFromUnit('kg');
      setToUnit('lb');
    } else if (next === 'temperature') {
      setFromUnit('c');
      setToUnit('f');
    } else {
      setFromUnit('l');
      setToUnit('gal');
    }
  };

  const result = useMemo(() => {
    const num = parseFloat(value);
    if (!Number.isFinite(num)) return 0;
    if (group === 'temperature') return convertTemp(num, fromUnit, toUnit);
    const table = LINEAR_UNITS[group].toBase;
    const base = num * (table[fromUnit] ?? 1);
    return base / (table[toUnit] ?? 1);
  }, [group, value, fromUnit, toUnit]);

  const labels = group === 'temperature' ? TEMP_LABELS : LINEAR_UNITS[group].labels;

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Category"
            value={group}
            onChange={handleGroupChange}
            options={[
              { value: 'length', label: 'Length' },
              { value: 'weight', label: 'Weight' },
              { value: 'temperature', label: 'Temp' },
              { value: 'volume', label: 'Volume' },
            ]}
          />
          <NumberField id="uc-val" label="Value to convert" value={value} onChange={setValue} />
          <SelectField id="uc-from" label="From" value={fromUnit} onChange={setFromUnit} options={unitOptions} />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
              className="inline-flex items-center gap-2 text-xs font-medium text-accent hover:text-accent-hover transition-colors py-1 px-2 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Swap units
            </button>
          </div>
          <SelectField id="uc-to" label="To" value={toUnit} onChange={setToUnit} options={unitOptions} />
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Converted value</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums break-all">
            {formatNumber(result, 4)}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{labels[toUnit]}</p>
          <div className="mt-6">
            <ResultRow
              label="Formula summary"
              value={`${formatNumber(parseFloat(value) || 0, 2)} ${fromUnit} = ${formatNumber(result, 4)} ${toUnit}`}
              accent
            />
          </div>
        </>
      }
    />
  );
}
