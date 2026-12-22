import { useMemo, useState } from 'react';
import {
  NumberField,
  ResultRow,
  SegmentedToggle,
  SelectField,
  TwoColCalculatorLayout,
} from '../FormFields';
import { formatCurrency, formatNumber } from '../../utils/math';

function SplitBar({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1;
  return (
    <div className="space-y-3 mt-6">
      <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden flex gap-0.5">
        {segments.map((s) => {
          const pct = (Math.max(0, s.value) / total) * 100;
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
        {segments.map((s) => {
          const pct = Math.round((Math.max(0, s.value) / total) * 100);
          return (
            <span key={s.label} className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span>
                {s.label} · {pct}%
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState('350000');
  const [downPayment, setDownPayment] = useState('70000');
  const [rate, setRate] = useState('6.25');
  const [termYears, setTermYears] = useState('30');
  const [propertyTax, setPropertyTax] = useState('3600');
  const [insurance, setInsurance] = useState('1400');

  const data = useMemo(() => {
    const price = Math.max(0, parseFloat(homePrice) || 0);
    const down = Math.min(price, Math.max(0, parseFloat(downPayment) || 0));
    const principal = price - down;
    const annualRate = Math.max(0, parseFloat(rate) || 0);
    const years = Math.max(1, Math.min(50, parseInt(termYears, 10) || 30));
    const months = years * 12;
    const monthlyRate = annualRate / 100 / 12;

    const monthlyPI =
      monthlyRate === 0
        ? principal / months
        : (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
          (Math.pow(1 + monthlyRate, months) - 1);

    const monthlyTax = Math.max(0, parseFloat(propertyTax) || 0) / 12;
    const monthlyIns = Math.max(0, parseFloat(insurance) || 0) / 12;
    const totalMonthly = monthlyPI + monthlyTax + monthlyIns;
    const totalInterest = Math.max(0, monthlyPI * months - principal);

    // Build yearly amortization schedule (first 10 years + final summary)
    const schedule: { year: number; principal: number; interest: number; balance: number }[] = [];
    let balance = principal;
    for (let y = 1; y <= years; y++) {
      let yPrincipal = 0;
      let yInterest = 0;
      for (let m = 0; m < 12; m++) {
        if (balance <= 0) break;
        const intPay = balance * monthlyRate;
        const prinPay = Math.min(balance, monthlyPI - intPay);
        yInterest += intPay;
        yPrincipal += prinPay;
        balance = Math.max(0, balance - prinPay);
      }
      schedule.push({ year: y, principal: yPrincipal, interest: yInterest, balance });
    }

    return {
      principal,
      downPct: price > 0 ? (down / price) * 100 : 0,
      monthlyPI,
      monthlyTax,
      monthlyIns,
      totalMonthly,
      totalInterest,
      totalCost: principal + totalInterest,
      schedule,
    };
  }, [homePrice, downPayment, rate, termYears, propertyTax, insurance]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <NumberField id="mg-price" label="Home price" value={homePrice} onChange={setHomePrice} prefix="$" />
          <NumberField
            id="mg-down"
            label="Down payment"
            value={downPayment}
            onChange={setDownPayment}
            prefix="$"
            hint={`${formatNumber(data.downPct, 1)}%`}
          />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="mg-rate" label="Interest rate" value={rate} onChange={setRate} suffix="%" step="0.05" />
            <SelectField
              id="mg-term"
              label="Loan term"
              value={termYears}
              onChange={setTermYears}
              options={[
                { value: '10', label: '10 years' },
                { value: '15', label: '15 years' },
                { value: '20', label: '20 years' },
                { value: '30', label: '30 years' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
            <NumberField id="mg-tax" label="Property tax / yr" value={propertyTax} onChange={setPropertyTax} prefix="$" />
            <NumberField id="mg-ins" label="Insurance / yr" value={insurance} onChange={setInsurance} prefix="$" />
          </div>
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Estimated monthly payment</p>
          <p className="mt-1 font-mono text-4xl sm:text-[42px] font-semibold tracking-tight text-ink tabular-nums">
            {formatCurrency(data.totalMonthly)}
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Includes principal, interest, taxes, and insurance
          </p>

          <SplitBar
            segments={[
              { label: 'Principal & Interest', value: data.monthlyPI, color: '#2563A6' },
              { label: 'Property Tax', value: data.monthlyTax, color: '#6E9AC8' },
              { label: 'Insurance', value: data.monthlyIns, color: '#C2D4E8' },
            ]}
          />

          <div className="mt-6">
            <ResultRow label="Loan amount" value={formatCurrency(data.principal)} />
            <ResultRow label="Principal & interest / mo" value={formatCurrency(data.monthlyPI)} accent />
            <ResultRow label="Total interest paid" value={formatCurrency(data.totalInterest)} />
            <ResultRow label="Total of loan payments" value={formatCurrency(data.totalCost)} />
          </div>
        </>
      }
      bottom={
        <div>
          <h3 className="text-base font-semibold text-ink mb-1">Yearly amortization preview</h3>
          <p className="text-sm text-ink-muted mb-5">
            How each year splits between reducing your balance and paying interest.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-ink-soft">
                  <th className="py-2.5 font-medium">Year</th>
                  <th className="py-2.5 font-medium text-right">Principal paid</th>
                  <th className="py-2.5 font-medium text-right">Interest paid</th>
                  <th className="py-2.5 font-medium text-right">Ending balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono tabular-nums">
                {data.schedule.slice(0, 10).map((row) => (
                  <tr key={row.year} className="hover:bg-canvas/70 transition-colors">
                    <td className="py-2.5 text-ink-muted font-sans">Year {row.year}</td>
                    <td className="py-2.5 text-right text-ink">{formatCurrency(row.principal)}</td>
                    <td className="py-2.5 text-right text-ink-muted">{formatCurrency(row.interest)}</td>
                    <td className="py-2.5 text-right text-ink font-medium">{formatCurrency(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
    />
  );
}

export function LoanCalculator() {
  const [amount, setAmount] = useState('25000');
  const [rate, setRate] = useState('7.5');
  const [months, setMonths] = useState('60');

  const data = useMemo(() => {
    const p = Math.max(0, parseFloat(amount) || 0);
    const r = Math.max(0, parseFloat(rate) || 0) / 100 / 12;
    const n = Math.max(1, Math.min(600, parseInt(months, 10) || 1));
    const monthly = r === 0 ? p / n : (p * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const total = monthly * n;
    return {
      principal: p,
      monthly,
      total,
      interest: Math.max(0, total - p),
    };
  }, [amount, rate, months]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <NumberField id="ln-amount" label="Loan amount" value={amount} onChange={setAmount} prefix="$" />
          <NumberField id="ln-rate" label="Annual interest rate" value={rate} onChange={setRate} suffix="%" step="0.1" />
          <NumberField
            id="ln-months"
            label="Term length"
            value={months}
            onChange={setMonths}
            suffix="months"
            hint={`${formatNumber((parseInt(months, 10) || 0) / 12, 1)} yrs`}
          />
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Monthly payment</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatCurrency(data.monthly, 2)}
          </p>

          <SplitBar
            segments={[
              { label: 'Principal', value: data.principal, color: '#2563A6' },
              { label: 'Total Interest', value: data.interest, color: '#9DB8D6' },
            ]}
          />

          <div className="mt-6">
            <ResultRow label="Principal borrowed" value={formatCurrency(data.principal)} />
            <ResultRow label="Total interest" value={formatCurrency(data.interest)} accent />
            <ResultRow label="Total repaid" value={formatCurrency(data.total)} />
          </div>
        </>
      }
    />
  );
}

export function AutoLoanCalculator() {
  const [price, setPrice] = useState('32000');
  const [down, setDown] = useState('5000');
  const [tradeIn, setTradeIn] = useState('3000');
  const [taxRate, setTaxRate] = useState('6');
  const [rate, setRate] = useState('5.9');
  const [months, setMonths] = useState('60');

  const data = useMemo(() => {
    const p = Math.max(0, parseFloat(price) || 0);
    const d = Math.max(0, parseFloat(down) || 0);
    const t = Math.max(0, parseFloat(tradeIn) || 0);
    const taxPct = Math.max(0, parseFloat(taxRate) || 0) / 100;
    const taxable = Math.max(0, p - t);
    const salesTax = taxable * taxPct;
    const loan = Math.max(0, p - d - t + salesTax);
    const r = Math.max(0, parseFloat(rate) || 0) / 100 / 12;
    const n = Math.max(1, parseInt(months, 10) || 60);
    const monthly = r === 0 ? loan / n : (loan * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const totalInterest = Math.max(0, monthly * n - loan);
    return { salesTax, loan, monthly, totalInterest, totalCost: p + salesTax + totalInterest };
  }, [price, down, tradeIn, taxRate, rate, months]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <NumberField id="au-price" label="Vehicle price" value={price} onChange={setPrice} prefix="$" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="au-down" label="Down payment" value={down} onChange={setDown} prefix="$" />
            <NumberField id="au-trade" label="Trade-in value" value={tradeIn} onChange={setTradeIn} prefix="$" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="au-rate" label="APR" value={rate} onChange={setRate} suffix="%" step="0.1" />
            <NumberField id="au-tax" label="Sales tax" value={taxRate} onChange={setTaxRate} suffix="%" step="0.1" />
          </div>
          <SelectField
            id="au-term"
            label="Loan term"
            value={months}
            onChange={setMonths}
            options={[
              { value: '36', label: '36 months (3 years)' },
              { value: '48', label: '48 months (4 years)' },
              { value: '60', label: '60 months (5 years)' },
              { value: '72', label: '72 months (6 years)' },
            ]}
          />
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Estimated monthly payment</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatCurrency(data.monthly, 2)}
          </p>

          <SplitBar
            segments={[
              { label: 'Financed Amount', value: data.loan, color: '#2563A6' },
              { label: 'Total Interest', value: data.totalInterest, color: '#9DB8D6' },
            ]}
          />

          <div className="mt-6">
            <ResultRow label="Sales tax" value={formatCurrency(data.salesTax)} />
            <ResultRow label="Total loan amount" value={formatCurrency(data.loan)} />
            <ResultRow label="Total interest" value={formatCurrency(data.totalInterest)} accent />
            <ResultRow label="Total cost of ownership" value={formatCurrency(data.totalCost)} />
          </div>
        </>
      }
    />
  );
}

export function CompoundInterestCalculator() {
  const [initial, setInitial] = useState('10000');
  const [monthly, setMonthly] = useState('400');
  const [rate, setRate] = useState('7');
  const [years, setYears] = useState('15');
  const [compound, setCompound] = useState('12');

  const data = useMemo(() => {
    const p = Math.max(0, parseFloat(initial) || 0);
    const pmt = Math.max(0, parseFloat(monthly) || 0);
    const r = Math.max(0, parseFloat(rate) || 0) / 100;
    const yrs = Math.max(1, Math.min(60, parseInt(years, 10) || 1));
    const n = parseInt(compound, 10) || 12;

    const points: { year: number; contributed: number; interest: number; total: number }[] = [];
    let balance = p;
    let contributed = p;
    const stepsPerYear = Math.max(n, 12);
    const dtRate = r / stepsPerYear;
    const contribPerStep = (pmt * 12) / stepsPerYear;

    for (let y = 1; y <= yrs; y++) {
      for (let s = 0; s < stepsPerYear; s++) {
        balance = balance * (1 + dtRate) + contribPerStep;
        contributed += contribPerStep;
      }
      points.push({
        year: y,
        contributed,
        interest: Math.max(0, balance - contributed),
        total: balance,
      });
    }

    const last = points[points.length - 1] ?? { total: p, contributed: p, interest: 0 };
    return {
      finalBalance: last.total,
      totalContributions: last.contributed,
      totalInterest: last.interest,
      points,
    };
  }, [initial, monthly, rate, years, compound]);

  const maxTotal = Math.max(1, ...data.points.map((pt) => pt.total));

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <NumberField id="ci-init" label="Starting amount" value={initial} onChange={setInitial} prefix="$" />
          <NumberField id="ci-monthly" label="Monthly contribution" value={monthly} onChange={setMonthly} prefix="$" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="ci-rate" label="Annual return" value={rate} onChange={setRate} suffix="%" step="0.1" />
            <NumberField id="ci-years" label="Time horizon" value={years} onChange={setYears} suffix="yrs" />
          </div>
          <SelectField
            id="ci-freq"
            label="Compounding frequency"
            value={compound}
            onChange={setCompound}
            options={[
              { value: '12', label: 'Monthly' },
              { value: '4', label: 'Quarterly' },
              { value: '1', label: 'Annually' },
            ]}
          />
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Projected future value</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatCurrency(data.finalBalance)}
          </p>

          <SplitBar
            segments={[
              { label: 'Your Contributions', value: data.totalContributions, color: '#9DB8D6' },
              { label: 'Interest Earned', value: data.totalInterest, color: '#2563A6' },
            ]}
          />

          <div className="mt-6">
            <ResultRow label="Total contributed" value={formatCurrency(data.totalContributions)} />
            <ResultRow label="Total interest earned" value={formatCurrency(data.totalInterest)} accent />
            <ResultRow
              label="Growth multiple"
              value={`${formatNumber(
                data.totalContributions > 0 ? data.finalBalance / data.totalContributions : 1,
                2
              )}×`}
            />
          </div>
        </>
      }
      bottom={
        <div>
          <h3 className="text-base font-semibold text-ink mb-1">Growth over time</h3>
          <p className="text-sm text-ink-muted mb-6">
            Contributions in soft slate, compounded interest in calm teal.
          </p>
          <div className="h-48 flex items-end gap-1.5 sm:gap-2">
            {data.points.map((pt) => {
              const contribH = (pt.contributed / maxTotal) * 100;
              const intH = (pt.interest / maxTotal) * 100;
              return (
                <div
                  key={pt.year}
                  className="flex-1 h-full flex flex-col justify-end group relative"
                  title={`Year ${pt.year}: ${formatCurrency(pt.total)}`}
                >
                  <div
                    className="w-full bg-accent rounded-t-xs transition-all duration-200 group-hover:bg-accent-hover"
                    style={{ height: `${Math.max(1, intH)}%` }}
                  />
                  <div
                    className="w-full bg-[#C2D4E8] transition-all duration-200"
                    style={{ height: `${Math.max(1, contribH)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-3 text-xs text-ink-soft font-mono tabular-nums">
            <span>Year 1</span>
            <span>Year {Math.ceil(data.points.length / 2)}</span>
            <span>Year {data.points.length}</span>
          </div>
        </div>
      }
    />
  );
}

export function SalaryCalculator() {
  const [amount, setAmount] = useState('65000');
  const [period, setPeriod] = useState<'year' | 'month' | 'hour'>('year');
  const [hoursPerWeek, setHoursPerWeek] = useState('40');
  const [taxRate, setTaxRate] = useState('20');

  const data = useMemo(() => {
    const val = Math.max(0, parseFloat(amount) || 0);
    const hrs = Math.max(1, parseFloat(hoursPerWeek) || 40);
    const tax = Math.max(0, Math.min(80, parseFloat(taxRate) || 0)) / 100;

    let annualGross = val;
    if (period === 'month') annualGross = val * 12;
    if (period === 'hour') annualGross = val * hrs * 52;

    const annualTax = annualGross * tax;
    const annualNet = annualGross - annualTax;

    return {
      annualGross,
      annualNet,
      monthlyNet: annualNet / 12,
      biweeklyNet: annualNet / 26,
      weeklyNet: annualNet / 52,
      hourlyNet: annualNet / (hrs * 52),
      annualTax,
    };
  }, [amount, period, hoursPerWeek, taxRate]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Pay period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'year', label: 'Yearly' },
              { value: 'month', label: 'Monthly' },
              { value: 'hour', label: 'Hourly' },
            ]}
          />
          <NumberField id="sal-amt" label="Gross amount" value={amount} onChange={setAmount} prefix="$" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="sal-hrs" label="Hours / week" value={hoursPerWeek} onChange={setHoursPerWeek} />
            <NumberField id="sal-tax" label="Estimated tax" value={taxRate} onChange={setTaxRate} suffix="%" />
          </div>
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Estimated monthly take-home</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatCurrency(data.monthlyNet)}
          </p>

          <SplitBar
            segments={[
              { label: 'Take-home pay', value: data.annualNet, color: '#2563A6' },
              { label: 'Estimated tax', value: data.annualTax, color: '#C2D4E8' },
            ]}
          />

          <div className="mt-6">
            <ResultRow label="Annual gross" value={formatCurrency(data.annualGross)} />
            <ResultRow label="Annual take-home" value={formatCurrency(data.annualNet)} accent />
            <ResultRow label="Bi-weekly take-home" value={formatCurrency(data.biweeklyNet)} />
            <ResultRow label="Weekly take-home" value={formatCurrency(data.weeklyNet)} />
            <ResultRow label="Hourly take-home" value={formatCurrency(data.hourlyNet, 2)} />
          </div>
        </>
      }
    />
  );
}
