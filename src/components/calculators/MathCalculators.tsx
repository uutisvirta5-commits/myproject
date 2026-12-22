import { useMemo, useState } from 'react';
import {
  NumberField,
  ResultRow,
  SegmentedToggle,
  TwoColCalculatorLayout,
} from '../FormFields';
import { formatNumber, gcd } from '../../utils/math';

export function PercentageCalculator() {
  const [pct1, setPct1] = useState('15');
  const [ofVal1, setOfVal1] = useState('240');

  const [partVal, setPartVal] = useState('45');
  const [wholeVal, setWholeVal] = useState('180');

  const [fromVal, setFromVal] = useState('120');
  const [toVal, setToVal] = useState('150');

  const res1 = ((parseFloat(pct1) || 0) / 100) * (parseFloat(ofVal1) || 0);
  const res2 = (parseFloat(wholeVal) || 0) !== 0 ? ((parseFloat(partVal) || 0) / (parseFloat(wholeVal) || 1)) * 100 : 0;
  const fromN = parseFloat(fromVal) || 0;
  const toN = parseFloat(toVal) || 0;
  const res3 = fromN !== 0 ? ((toN - fromN) / Math.abs(fromN)) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        <div className="md:col-span-4">
          <NumberField id="pc-1" label="What is (%)" value={pct1} onChange={setPct1} suffix="%" />
        </div>
        <div className="md:col-span-4">
          <NumberField id="pc-2" label="of value" value={ofVal1} onChange={setOfVal1} />
        </div>
        <div className="md:col-span-4 md:text-right pb-2">
          <span className="block text-xs text-ink-soft mb-1">Result</span>
          <span className="font-mono text-2xl font-semibold text-accent tabular-nums">
            {formatNumber(res1, 4)}
          </span>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        <div className="md:col-span-4">
          <NumberField id="pc-3" label="Value" value={partVal} onChange={setPartVal} />
        </div>
        <div className="md:col-span-4">
          <NumberField id="pc-4" label="is what % of" value={wholeVal} onChange={setWholeVal} />
        </div>
        <div className="md:col-span-4 md:text-right pb-2">
          <span className="block text-xs text-ink-soft mb-1">Percentage</span>
          <span className="font-mono text-2xl font-semibold text-accent tabular-nums">
            {formatNumber(res2, 2)}%
          </span>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        <div className="md:col-span-4">
          <NumberField id="pc-5" label="Change from" value={fromVal} onChange={setFromVal} />
        </div>
        <div className="md:col-span-4">
          <NumberField id="pc-6" label="to" value={toVal} onChange={setToVal} />
        </div>
        <div className="md:col-span-4 md:text-right pb-2">
          <span className="block text-xs text-ink-soft mb-1">
            {res3 >= 0 ? 'Increase' : 'Decrease'}
          </span>
          <span className="font-mono text-2xl font-semibold text-accent tabular-nums">
            {res3 >= 0 ? '+' : ''}
            {formatNumber(res3, 2)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function FractionCalculator() {
  const [n1, setN1] = useState('3');
  const [d1, setD1] = useState('4');
  const [n2, setN2] = useState('2');
  const [d2, setD2] = useState('5');
  const [op, setOp] = useState<'+' | '-' | '*' | '/'>('+');

  const data = useMemo(() => {
    const a = parseInt(n1, 10) || 0;
    const b = parseInt(d1, 10) || 1;
    const c = parseInt(n2, 10) || 0;
    const d = parseInt(d2, 10) || 1;

    if (b === 0 || d === 0) return { error: 'Denominator cannot be zero.' };
    if (op === '/' && c === 0) return { error: 'Cannot divide by zero.' };

    let num = 0;
    let den = 1;
    if (op === '+') {
      num = a * d + c * b;
      den = b * d;
    } else if (op === '-') {
      num = a * d - c * b;
      den = b * d;
    } else if (op === '*') {
      num = a * c;
      den = b * d;
    } else {
      num = a * d;
      den = b * c;
    }

    if (den < 0) {
      num = -num;
      den = -den;
    }

    const g = gcd(num, den);
    const sNum = num / g;
    const sDen = den / g;
    const decimal = sNum / sDen;
    const whole = Math.trunc(sNum / sDen);
    const rem = Math.abs(sNum % sDen);

    return { error: null as null, sNum, sDen, decimal, whole, rem };
  }, [n1, d1, n2, d2, op]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Operation"
            value={op}
            onChange={setOp}
            options={[
              { value: '+', label: 'Add (+)' },
              { value: '-', label: 'Subtract (−)' },
              { value: '*', label: 'Multiply (×)' },
              { value: '/', label: 'Divide (÷)' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="fr-n1" label="First numerator" value={n1} onChange={setN1} step="1" />
            <NumberField id="fr-d1" label="First denominator" value={d1} onChange={setD1} step="1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="fr-n2" label="Second numerator" value={n2} onChange={setN2} step="1" />
            <NumberField id="fr-d2" label="Second denominator" value={d2} onChange={setD2} step="1" />
          </div>
        </>
      }
      results={
        data.error !== null ? (
          <p className="text-sm text-[#B45309] font-medium py-8">{data.error}</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">Simplified result</p>
            <div className="mt-4 mb-6 inline-flex flex-col items-center font-mono text-ink tabular-nums">
              <span className="text-3xl font-semibold px-4 pb-1 border-b-2 border-ink">
                {data.sNum}
              </span>
              <span className="text-3xl font-semibold px-4 pt-1">{data.sDen}</span>
            </div>
            <div>
              <ResultRow label="Decimal equivalent" value={formatNumber(data.decimal, 6)} accent />
              {data.sDen !== 1 && Math.abs(data.sNum) > data.sDen && (
                <ResultRow label="Mixed number" value={`${data.whole}  ${data.rem}/${data.sDen}`} />
              )}
            </div>
          </>
        )
      }
    />
  );
}

export function StatisticsCalculator() {
  const [raw, setRaw] = useState('12, 15, 18, 22, 24, 29, 31, 35');
  const [mode, setMode] = useState<'sample' | 'population'>('sample');

  const data = useMemo(() => {
    const nums = raw
      .split(/[\s,;]+/)
      .map((s) => parseFloat(s))
      .filter((n) => Number.isFinite(n));

    if (nums.length === 0) return null;

    const sorted = [...nums].sort((a, b) => a - b);
    const count = nums.length;
    const sum = nums.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;
    const mid = Math.floor(count / 2);
    const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const min = sorted[0];
    const max = sorted[count - 1];
    const sqDiffs = nums.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
    const divisor = mode === 'sample' ? Math.max(1, count - 1) : count;
    const variance = count === 1 && mode === 'sample' ? 0 : sqDiffs / divisor;
    const sd = Math.sqrt(variance);

    return { count, sum, mean, median, min, max, range: max - min, variance, sd };
  }, [raw, mode]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <label htmlFor="st-raw" className="block text-sm font-medium text-ink">
              Data values
            </label>
            <textarea
              id="st-raw"
              rows={5}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder="Enter numbers separated by commas, spaces, or new lines"
              className="w-full p-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink tabular-nums focus:border-accent focus:bg-surface focus:outline-none transition-colors resize-y"
            />
            <p className="text-xs text-ink-soft">Separate numbers with commas, spaces, or line breaks.</p>
          </div>
          <SegmentedToggle
            label="Calculation type"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'sample', label: 'Sample (n − 1)' },
              { value: 'population', label: 'Population (N)' },
            ]}
          />
        </>
      }
      results={
        !data ? (
          <p className="text-sm text-ink-soft py-8">Enter at least one number to see statistics.</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">
              Standard deviation ({mode === 'sample' ? 'sample' : 'population'})
            </p>
            <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(data.sd, 4)}
            </p>
            <div className="mt-6">
              <ResultRow label="Count (n)" value={String(data.count)} />
              <ResultRow label="Mean (average)" value={formatNumber(data.mean, 4)} accent />
              <ResultRow label="Median" value={formatNumber(data.median, 4)} />
              <ResultRow label="Variance" value={formatNumber(data.variance, 4)} />
              <ResultRow label="Sum" value={formatNumber(data.sum, 4)} />
              <ResultRow label="Min / Max (range)" value={`${formatNumber(data.min, 2)} – ${formatNumber(data.max, 2)} (${formatNumber(data.range, 2)})`} />
            </div>
          </>
        )
      }
    />
  );
}
