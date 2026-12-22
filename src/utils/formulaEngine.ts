import { FormulaResult } from '../shared/types';
import { formatCurrency, formatNumber } from './math';

function n(v: Record<string, string>, k: string, fallback = 0): number {
  const num = parseFloat(v[k]);
  return Number.isFinite(num) ? num : fallback;
}

function pmt(principal: number, annualRatePct: number, months: number): number {
  const m = Math.max(1, months);
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal / m;
  return (principal * (r * Math.pow(1 + r, m))) / (Math.pow(1 + r, m) - 1);
}

function fact(k: number): number {
  if (k < 0 || !Number.isInteger(k)) return NaN;
  if (k > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
}

function fmtTime(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m} min`;
}

function fmtClock(totalMin: number): string {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function runFormula(id: string, vals: Record<string, string>): FormulaResult {
  const C1 = '#2563A6';
  const C2 = '#6E9AC8';
  const C3 = '#C2D4E8';

  switch (id) {
    // ── FINANCIAL ──
    case 'simple-interest': {
      const p = Math.max(0, n(vals, 'principal'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const t = Math.max(0, n(vals, 'years'));
      const interest = p * r * t;
      const total = p + interest;
      return {
        primaryLabel: 'Total ending amount',
        primaryValue: formatCurrency(total, 2),
        split: [
          { label: 'Principal', value: p, color: C1 },
          { label: 'Interest earned', value: interest, color: C3 },
        ],
        rows: [
          { label: 'Total interest', value: formatCurrency(interest, 2), accent: true },
          { label: 'Interest per year', value: formatCurrency(t > 0 ? interest / t : 0, 2) },
        ],
      };
    }
    case 'investment': {
      const start = Math.max(0, n(vals, 'start'));
      const annual = Math.max(0, n(vals, 'annual'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const yrs = Math.max(1, n(vals, 'years'));
      const growthStart = start * Math.pow(1 + r, yrs);
      const growthContrib = r === 0 ? annual * yrs : annual * ((Math.pow(1 + r, yrs) - 1) / r);
      const finalVal = growthStart + growthContrib;
      const contributed = start + annual * yrs;
      const earned = Math.max(0, finalVal - contributed);
      return {
        primaryLabel: 'Projected portfolio value',
        primaryValue: formatCurrency(finalVal),
        split: [
          { label: 'Contributions', value: contributed, color: C2 },
          { label: 'Investment gain', value: earned, color: C1 },
        ],
        rows: [
          { label: 'Total contributed', value: formatCurrency(contributed) },
          { label: 'Total earnings', value: formatCurrency(earned), accent: true },
        ],
      };
    }
    case 'roi': {
      const inv = n(vals, 'invested');
      const ret = n(vals, 'returned');
      const yrs = Math.max(0.1, n(vals, 'years', 1));
      if (inv <= 0) return { primaryLabel: 'ROI', primaryValue: '—', error: 'Invested amount must be greater than zero.', rows: [] };
      const profit = ret - inv;
      const roi = (profit / inv) * 100;
      const annualized = ret > 0 ? (Math.pow(ret / inv, 1 / yrs) - 1) * 100 : -100;
      return {
        primaryLabel: 'Return on investment',
        primaryValue: `${roi >= 0 ? '+' : ''}${formatNumber(roi, 2)}%`,
        rows: [
          { label: 'Net profit', value: formatCurrency(profit, 2), accent: true },
          { label: 'Annualized return', value: `${formatNumber(annualized, 2)}% / yr` },
        ],
      };
    }
    case 'inflation': {
      const amt = Math.max(0, n(vals, 'amount'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const yrs = Math.max(0, n(vals, 'years'));
      const futureCost = amt * Math.pow(1 + r, yrs);
      const purchasingPower = amt / Math.pow(1 + r, yrs);
      return {
        primaryLabel: `Equivalent cost in ${yrs} years`,
        primaryValue: formatCurrency(futureCost, 2),
        rows: [
          { label: 'Purchasing power of today’s sum', value: formatCurrency(purchasingPower, 2), accent: true },
          { label: 'Cumulative inflation', value: `${formatNumber((Math.pow(1 + r, yrs) - 1) * 100, 1)}%` },
        ],
      };
    }
    case 'savings-goal': {
      const goal = Math.max(0, n(vals, 'goal'));
      const cur = Math.max(0, n(vals, 'current'));
      const r = Math.max(0, n(vals, 'rate')) / 100 / 12;
      const m = Math.max(1, Math.round(n(vals, 'years', 1) * 12));
      const curFv = cur * Math.pow(1 + r, m);
      const remaining = Math.max(0, goal - curFv);
      const monthlySave = r === 0 ? remaining / m : (remaining * r) / (Math.pow(1 + r, m) - 1);
      return {
        primaryLabel: 'Required monthly saving',
        primaryValue: formatCurrency(monthlySave, 2),
        rows: [
          { label: 'Current savings grown', value: formatCurrency(curFv) },
          { label: 'Total new deposits', value: formatCurrency(monthlySave * m) },
          { label: 'Target goal', value: formatCurrency(goal), accent: true },
        ],
      };
    }
    case 'retirement': {
      const curAge = n(vals, 'currentAge', 30);
      const retAge = n(vals, 'retireAge', 65);
      const yrs = Math.max(1, retAge - curAge);
      const start = Math.max(0, n(vals, 'savings'));
      const mo = Math.max(0, n(vals, 'monthly'));
      const r = Math.max(0, n(vals, 'rate')) / 100 / 12;
      const m = yrs * 12;
      const nest = start * Math.pow(1 + r, m) + (r === 0 ? mo * m : mo * ((Math.pow(1 + r, m) - 1) / r));
      const safeMonthly = (nest * 0.04) / 12;
      const contrib = start + mo * m;
      return {
        primaryLabel: `Projected nest egg at age ${retAge}`,
        primaryValue: formatCurrency(nest),
        split: [
          { label: 'Contributions', value: contrib, color: C2 },
          { label: 'Growth', value: Math.max(0, nest - contrib), color: C1 },
        ],
        rows: [
          { label: 'Est. monthly income (4% rule)', value: formatCurrency(safeMonthly), accent: true },
          { label: 'Years to invest', value: `${yrs} years` },
          { label: 'Total contributed', value: formatCurrency(contrib) },
        ],
      };
    }
    case 'cd-calculator': {
      const dep = Math.max(0, n(vals, 'deposit'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const yrs = Math.max(1, n(vals, 'months')) / 12;
      const maturity = dep * Math.pow(1 + r / 12, yrs * 12);
      const interest = maturity - dep;
      return {
        primaryLabel: 'Balance at maturity',
        primaryValue: formatCurrency(maturity, 2),
        split: [
          { label: 'Deposit', value: dep, color: C1 },
          { label: 'Interest', value: interest, color: C3 },
        ],
        rows: [{ label: 'Total interest earned', value: formatCurrency(interest, 2), accent: true }],
      };
    }
    case 'amortization': {
      const bal = Math.max(0, n(vals, 'loan'));
      const rate = Math.max(0, n(vals, 'rate'));
      const yrs = Math.max(1, n(vals, 'years'));
      const extra = Math.max(0, n(vals, 'extra'));
      const basePmt = pmt(bal, rate, yrs * 12);
      const mr = rate / 100 / 12;
      let rem = bal;
      let monthsWithExtra = 0;
      let totalIntExtra = 0;
      while (rem > 0.01 && monthsWithExtra < 1200) {
        const ip = rem * mr;
        const pay = Math.min(rem + ip, basePmt + extra);
        totalIntExtra += ip;
        rem = rem + ip - pay;
        monthsWithExtra++;
      }
      const totalIntBase = Math.max(0, basePmt * yrs * 12 - bal);
      return {
        primaryLabel: 'Payoff time with extra payment',
        primaryValue: fmtTime(monthsWithExtra * 60).replace('h', ' yrs').replace('m', ' mo'),
        primaryNote: `${monthsWithExtra} monthly payments (vs. ${yrs * 12} originally)`,
        rows: [
          { label: 'Base monthly payment', value: formatCurrency(basePmt, 2) },
          { label: 'Interest saved', value: formatCurrency(Math.max(0, totalIntBase - totalIntExtra)), accent: true },
          { label: 'New total interest', value: formatCurrency(totalIntExtra) },
        ],
      };
    }
    case 'refinance': {
      const bal = Math.max(0, n(vals, 'balance'));
      const oldP = pmt(bal, n(vals, 'oldRate'), n(vals, 'years') * 12);
      const newP = pmt(bal, n(vals, 'newRate'), n(vals, 'years') * 12);
      const fees = Math.max(0, n(vals, 'fees'));
      const monthlySavings = oldP - newP;
      const breakEven = monthlySavings > 0 ? Math.ceil(fees / monthlySavings) : 0;
      return {
        primaryLabel: 'Monthly savings',
        primaryValue: formatCurrency(monthlySavings, 2),
        rows: [
          { label: 'Current monthly payment', value: formatCurrency(oldP, 2) },
          { label: 'New monthly payment', value: formatCurrency(newP, 2), accent: true },
          { label: 'Break-even point', value: monthlySavings > 0 ? `${breakEven} months` : 'Never (higher rate)' },
        ],
      };
    }
    case 'down-payment': {
      const price = Math.max(0, n(vals, 'price'));
      const down = price * (Math.max(0, n(vals, 'pct')) / 100);
      const closing = price * (Math.max(0, n(vals, 'closingPct')) / 100);
      return {
        primaryLabel: 'Total upfront cash needed',
        primaryValue: formatCurrency(down + closing),
        split: [
          { label: 'Down payment', value: down, color: C1 },
          { label: 'Closing costs', value: closing, color: C3 },
        ],
        rows: [
          { label: 'Down payment', value: formatCurrency(down) },
          { label: 'Estimated closing costs', value: formatCurrency(closing) },
          { label: 'Loan amount remaining', value: formatCurrency(Math.max(0, price - down)), accent: true },
        ],
      };
    }
    case 'rent-vs-buy': {
      const rent = Math.max(0, n(vals, 'rent'));
      const price = Math.max(0, n(vals, 'homePrice'));
      const yrs = Math.max(1, n(vals, 'years'));
      const mort = pmt(price * 0.8, n(vals, 'rate'), 30 * 12);
      const maint = (price * 0.015) / 12;
      const totalRent = rent * yrs * 12;
      const totalBuyOutflow = price * 0.2 + (mort + maint) * yrs * 12;
      return {
        primaryLabel: `${yrs}-year rent cost`,
        primaryValue: formatCurrency(totalRent),
        rows: [
          { label: 'Est. monthly owning cost (80% loan + maint.)', value: formatCurrency(mort + maint) },
          { label: `${yrs}-year buying cash outflow (incl. 20% down)`, value: formatCurrency(totalBuyOutflow), accent: true },
          { label: 'Difference', value: formatCurrency(Math.abs(totalBuyOutflow - totalRent)) },
        ],
      };
    }
    case 'debt-payoff': {
      const bal = Math.max(0, n(vals, 'balance'));
      const mr = Math.max(0, n(vals, 'apr')) / 100 / 12;
      const pay = Math.max(0, n(vals, 'payment'));
      if (pay <= bal * mr) {
        return { primaryLabel: 'Payoff time', primaryValue: '—', error: 'Monthly payment must exceed monthly interest charge.', rows: [] };
      }
      let rem = bal;
      let m = 0;
      let totInt = 0;
      while (rem > 0.01 && m < 1200) {
        const ip = rem * mr;
        totInt += ip;
        rem = rem + ip - Math.min(rem + ip, pay);
        m++;
      }
      return {
        primaryLabel: 'Months to debt-free',
        primaryValue: `${m} months`,
        primaryNote: `${formatNumber(m / 12, 1)} years`,
        rows: [
          { label: 'Total interest paid', value: formatCurrency(totInt, 2), accent: true },
          { label: 'Total amount repaid', value: formatCurrency(bal + totInt, 2) },
        ],
      };
    }
    case 'credit-card-payoff': {
      const bal = Math.max(0, n(vals, 'balance'));
      const months = Math.max(1, n(vals, 'months'));
      const monthly = pmt(bal, n(vals, 'apr'), months);
      const totInt = Math.max(0, monthly * months - bal);
      return {
        primaryLabel: 'Required monthly payment',
        primaryValue: formatCurrency(monthly, 2),
        split: [
          { label: 'Balance', value: bal, color: C1 },
          { label: 'Interest', value: totInt, color: C3 },
        ],
        rows: [
          { label: 'Total interest', value: formatCurrency(totInt, 2), accent: true },
          { label: 'Total paid', value: formatCurrency(bal + totInt, 2) },
        ],
      };
    }
    case 'debt-to-income': {
      const inc = n(vals, 'income');
      if (inc <= 0) return { primaryLabel: 'DTI', primaryValue: '—', error: 'Income must be greater than zero.', rows: [] };
      const totalDebt = Math.max(0, n(vals, 'housing')) + Math.max(0, n(vals, 'otherDebt'));
      const dti = (totalDebt / inc) * 100;
      const status = dti <= 36 ? 'Healthy range (≤ 36%)' : dti <= 43 ? 'Moderate (37–43%)' : 'High (> 43%)';
      return {
        primaryLabel: 'Debt-to-income ratio',
        primaryValue: `${formatNumber(dti, 1)}%`,
        primaryNote: status,
        rows: [
          { label: 'Total monthly debt', value: formatCurrency(totalDebt) },
          { label: 'Remaining monthly income', value: formatCurrency(Math.max(0, inc - totalDebt)), accent: true },
        ],
      };
    }
    case 'sales-tax': {
      const p = Math.max(0, n(vals, 'price'));
      const tax = p * (Math.max(0, n(vals, 'taxRate')) / 100);
      return {
        primaryLabel: 'Total price with tax',
        primaryValue: formatCurrency(p + tax, 2),
        rows: [
          { label: 'Pre-tax price', value: formatCurrency(p, 2) },
          { label: 'Sales tax amount', value: formatCurrency(tax, 2), accent: true },
        ],
      };
    }
    case 'vat': {
      const amt = Math.max(0, n(vals, 'amount'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const add = vals.mode !== 'remove';
      const net = add ? amt : amt / (1 + r);
      const vat = add ? amt * r : amt - net;
      const gross = net + vat;
      return {
        primaryLabel: add ? 'Gross amount (incl. VAT)' : 'Net amount (excl. VAT)',
        primaryValue: formatCurrency(add ? gross : net, 2),
        split: [
          { label: 'Net price', value: net, color: C1 },
          { label: 'VAT', value: vat, color: C3 },
        ],
        rows: [
          { label: 'Net (excl. tax)', value: formatCurrency(net, 2) },
          { label: 'VAT amount', value: formatCurrency(vat, 2), accent: true },
          { label: 'Gross (incl. tax)', value: formatCurrency(gross, 2) },
        ],
      };
    }
    case 'discount': {
      const p = Math.max(0, n(vals, 'price'));
      const dPct = Math.max(0, Math.min(100, n(vals, 'discount')));
      const saved = p * (dPct / 100);
      const sub = p - saved;
      const tax = sub * (Math.max(0, n(vals, 'tax')) / 100);
      return {
        primaryLabel: 'Final price',
        primaryValue: formatCurrency(sub + tax, 2),
        rows: [
          { label: 'You save', value: formatCurrency(saved, 2), accent: true },
          { label: 'Price after discount', value: formatCurrency(sub, 2) },
          ...(tax > 0 ? [{ label: 'Added tax', value: formatCurrency(tax, 2) }] : []),
        ],
      };
    }
    case 'margin': {
      const cost = n(vals, 'cost');
      const rev = n(vals, 'revenue');
      if (rev <= 0) return { primaryLabel: 'Margin', primaryValue: '—', error: 'Selling price must be greater than zero.', rows: [] };
      const profit = rev - cost;
      const margin = (profit / rev) * 100;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      return {
        primaryLabel: 'Gross profit margin',
        primaryValue: `${formatNumber(margin, 2)}%`,
        rows: [
          { label: 'Gross profit', value: formatCurrency(profit, 2), accent: true },
          { label: 'Equivalent markup', value: `${formatNumber(markup, 2)}%` },
        ],
      };
    }
    case 'markup': {
      const cost = Math.max(0, n(vals, 'cost'));
      const mk = n(vals, 'markup') / 100;
      const price = cost * (1 + mk);
      const profit = price - cost;
      const margin = price > 0 ? (profit / price) * 100 : 0;
      return {
        primaryLabel: 'Selling price',
        primaryValue: formatCurrency(price, 2),
        rows: [
          { label: 'Profit per unit', value: formatCurrency(profit, 2), accent: true },
          { label: 'Gross margin', value: `${formatNumber(margin, 2)}%` },
        ],
      };
    }
    case 'break-even': {
      const fixed = Math.max(0, n(vals, 'fixed'));
      const price = n(vals, 'price');
      const vCost = n(vals, 'variable');
      const diff = price - vCost;
      if (diff <= 0) return { primaryLabel: 'Break-even', primaryValue: '—', error: 'Price per unit must exceed variable cost.', rows: [] };
      const units = Math.ceil(fixed / diff);
      return {
        primaryLabel: 'Break-even units',
        primaryValue: formatNumber(units, 0),
        rows: [
          { label: 'Break-even revenue', value: formatCurrency(units * price), accent: true },
          { label: 'Contribution margin / unit', value: formatCurrency(diff, 2) },
        ],
      };
    }
    case 'tip': {
      const bill = Math.max(0, n(vals, 'bill'));
      const tip = bill * (Math.max(0, n(vals, 'tipPct')) / 100);
      const total = bill + tip;
      const ppl = Math.max(1, Math.round(n(vals, 'people', 1)));
      return {
        primaryLabel: ppl > 1 ? 'Total per person' : 'Total with tip',
        primaryValue: formatCurrency(total / ppl, 2),
        rows: [
          { label: 'Tip amount', value: formatCurrency(tip, 2), accent: true },
          { label: 'Grand total', value: formatCurrency(total, 2) },
          ...(ppl > 1 ? [{ label: 'Tip per person', value: formatCurrency(tip / ppl, 2) }] : []),
        ],
      };
    }
    case 'commission': {
      const base = Math.max(0, n(vals, 'base'));
      const comm = Math.max(0, n(vals, 'sales')) * (Math.max(0, n(vals, 'rate')) / 100);
      return {
        primaryLabel: 'Total earnings',
        primaryValue: formatCurrency(base + comm, 2),
        split: [
          { label: 'Base salary', value: base, color: C2 },
          { label: 'Commission', value: comm, color: C1 },
        ],
        rows: [{ label: 'Commission earned', value: formatCurrency(comm, 2), accent: true }],
      };
    }
    case 'depreciation': {
      const cost = Math.max(0, n(vals, 'cost'));
      const salv = Math.max(0, n(vals, 'salvage'));
      const life = Math.max(1, n(vals, 'life', 1));
      const annual = (cost - salv) / life;
      return {
        primaryLabel: 'Annual depreciation',
        primaryValue: formatCurrency(annual, 2),
        rows: [
          { label: 'Monthly depreciation', value: formatCurrency(annual / 12, 2), accent: true },
          { label: 'Total depreciable amount', value: formatCurrency(cost - salv, 2) },
        ],
      };
    }
    case 'present-value': {
      const fv = Math.max(0, n(vals, 'fv'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const yrs = Math.max(0, n(vals, 'years'));
      const pv = fv / Math.pow(1 + r, yrs);
      return {
        primaryLabel: 'Present value today',
        primaryValue: formatCurrency(pv, 2),
        rows: [{ label: 'Implied total discount', value: formatCurrency(fv - pv, 2), accent: true }],
      };
    }
    case 'future-value': {
      const pv = Math.max(0, n(vals, 'pv'));
      const r = Math.max(0, n(vals, 'rate')) / 100;
      const yrs = Math.max(0, n(vals, 'years'));
      const fv = pv * Math.pow(1 + r, yrs);
      return {
        primaryLabel: 'Future value',
        primaryValue: formatCurrency(fv, 2),
        rows: [{ label: 'Total interest gained', value: formatCurrency(fv - pv, 2), accent: true }],
      };
    }
    case 'cagr': {
      const s = n(vals, 'start');
      const e = n(vals, 'end');
      const yrs = n(vals, 'years');
      if (s <= 0 || e <= 0 || yrs <= 0) {
        return { primaryLabel: 'CAGR', primaryValue: '—', error: 'All values must be positive numbers.', rows: [] };
      }
      const cagr = (Math.pow(e / s, 1 / yrs) - 1) * 100;
      return {
        primaryLabel: 'Compound annual growth rate',
        primaryValue: `${formatNumber(cagr, 2)}%`,
        rows: [{ label: 'Total cumulative return', value: `${formatNumber(((e - s) / s) * 100, 2)}%`, accent: true }],
      };
    }
    case 'rule-of-72': {
      const r = n(vals, 'rate');
      if (r <= 0) return { primaryLabel: 'Years to double', primaryValue: '—', error: 'Return rate must be positive.', rows: [] };
      return {
        primaryLabel: 'Estimated years to double',
        primaryValue: `${formatNumber(72 / r, 1)} yrs`,
        rows: [{ label: 'Exact formula (ln 2 / ln(1+r))', value: `${formatNumber(Math.log(2) / Math.log(1 + r / 100), 1)} yrs`, accent: true }],
      };
    }
    case 'rental-yield': {
      const price = n(vals, 'price');
      if (price <= 0) return { primaryLabel: 'Yield', primaryValue: '—', error: 'Property price must be positive.', rows: [] };
      const grossAnnual = Math.max(0, n(vals, 'monthlyRent')) * 12;
      const netAnnual = grossAnnual - Math.max(0, n(vals, 'annualCosts'));
      return {
        primaryLabel: 'Net rental yield',
        primaryValue: `${formatNumber((netAnnual / price) * 100, 2)}%`,
        rows: [
          { label: 'Gross rental yield', value: `${formatNumber((grossAnnual / price) * 100, 2)}%` },
          { label: 'Annual net income', value: formatCurrency(netAnnual), accent: true },
        ],
      };
    }
    case 'cap-rate': {
      const val = n(vals, 'value');
      if (val <= 0) return { primaryLabel: 'Cap Rate', primaryValue: '—', error: 'Property value must be positive.', rows: [] };
      const noi = n(vals, 'grossIncome') - n(vals, 'expenses');
      return {
        primaryLabel: 'Capitalization rate',
        primaryValue: `${formatNumber((noi / val) * 100, 2)}%`,
        rows: [{ label: 'Net operating income (NOI)', value: formatCurrency(noi), accent: true }],
      };
    }

    // ── HEALTH & FITNESS ──
    case 'tdee': {
      const bmr = 10 * n(vals, 'weight') + 6.25 * n(vals, 'height') - 5 * n(vals, 'age') + (vals.sex === 'female' ? -161 : 5);
      const tdee = bmr * n(vals, 'activity', 1.55);
      return {
        primaryLabel: 'Total daily energy expenditure',
        primaryValue: `${formatNumber(tdee, 0)} kcal`,
        rows: [
          { label: 'Basal metabolic rate', value: `${formatNumber(bmr, 0)} kcal` },
          { label: 'Cutting (−500 kcal)', value: `${formatNumber(Math.max(1200, tdee - 500), 0)} kcal`, accent: true },
          { label: 'Bulking (+300 kcal)', value: `${formatNumber(tdee + 300, 0)} kcal` },
        ],
      };
    }
    case 'ideal-weight': {
      const hIn = Math.max(48, n(vals, 'height') / 2.54);
      const over = Math.max(0, hIn - 60);
      const male = vals.sex !== 'female';
      const devine = (male ? 50 : 45.5) + 2.3 * over;
      const robinson = (male ? 52 : 49) + (male ? 1.9 : 1.7) * over;
      const miller = (male ? 56.2 : 53.1) + (male ? 1.41 : 1.36) * over;
      const hamwi = (male ? 48 : 45.5) + (male ? 2.7 : 2.2) * over;
      const avg = (devine + robinson + miller + hamwi) / 4;
      return {
        primaryLabel: 'Average ideal weight',
        primaryValue: `${formatNumber(avg, 1)} kg`,
        rows: [
          { label: 'Devine formula', value: `${formatNumber(devine, 1)} kg` },
          { label: 'Robinson formula', value: `${formatNumber(robinson, 1)} kg` },
          { label: 'Miller formula', value: `${formatNumber(miller, 1)} kg` },
          { label: 'Hamwi formula', value: `${formatNumber(hamwi, 1)} kg` },
        ],
      };
    }
    case 'macro': {
      const cal = Math.max(0, n(vals, 'calories'));
      const [pR, cR, fR] = vals.goal === 'high-protein' ? [0.4, 0.35, 0.25] : vals.goal === 'low-carb' ? [0.35, 0.2, 0.45] : [0.3, 0.4, 0.3];
      const pG = (cal * pR) / 4;
      const cG = (cal * cR) / 4;
      const fG = (cal * fR) / 9;
      return {
        primaryLabel: 'Balanced daily macros',
        primaryValue: `${formatNumber(pG, 0)}P · ${formatNumber(cG, 0)}C · ${formatNumber(fG, 0)}F`,
        primaryNote: 'Grams per day',
        split: [
          { label: 'Protein', value: cal * pR, color: C1 },
          { label: 'Carbs', value: cal * cR, color: '#2F8570' },
          { label: 'Fats', value: cal * fR, color: C3 },
        ],
        rows: [
          { label: 'Protein (4 kcal/g)', value: `${formatNumber(pG, 0)} g`, accent: true },
          { label: 'Carbohydrates (4 kcal/g)', value: `${formatNumber(cG, 0)} g` },
          { label: 'Fats (9 kcal/g)', value: `${formatNumber(fG, 0)} g` },
        ],
      };
    }
    case 'protein': {
      const w = Math.max(0, n(vals, 'weight'));
      const g = w * n(vals, 'goal', 1.6);
      return {
        primaryLabel: 'Daily protein target',
        primaryValue: `${formatNumber(g, 0)} g / day`,
        rows: [
          { label: 'Calories from protein', value: `${formatNumber(g * 4, 0)} kcal`, accent: true },
          { label: 'Per meal (across 3 meals)', value: `${formatNumber(g / 3, 0)} g` },
        ],
      };
    }
    case 'carb': {
      const cal = Math.max(0, n(vals, 'calories'));
      const g = (cal * (Math.max(0, n(vals, 'pct')) / 100)) / 4;
      return {
        primaryLabel: 'Daily carbohydrate target',
        primaryValue: `${formatNumber(g, 0)} g / day`,
        rows: [{ label: 'Calories from carbs', value: `${formatNumber(g * 4, 0)} kcal`, accent: true }],
      };
    }
    case 'fat-intake': {
      const cal = Math.max(0, n(vals, 'calories'));
      const g = (cal * (Math.max(0, n(vals, 'pct')) / 100)) / 9;
      return {
        primaryLabel: 'Daily fat target',
        primaryValue: `${formatNumber(g, 0)} g / day`,
        rows: [{ label: 'Calories from fat', value: `${formatNumber(g * 9, 0)} kcal`, accent: true }],
      };
    }
    case 'water-intake': {
      const liters = Math.max(0, n(vals, 'weight')) * 0.033 + (Math.max(0, n(vals, 'exerciseMin')) / 30) * 0.35;
      return {
        primaryLabel: 'Recommended daily water',
        primaryValue: `${formatNumber(liters, 2)} L`,
        rows: [
          { label: 'Glasses (250 ml each)', value: `${Math.round(liters * 4)} glasses`, accent: true },
          { label: 'Fluid ounces (US)', value: `${formatNumber(liters * 33.814, 0)} fl oz` },
        ],
      };
    }
    case 'lean-body-mass': {
      const w = Math.max(1, n(vals, 'weight'));
      const h = Math.max(50, n(vals, 'height'));
      const lbm = vals.sex === 'female' ? 0.252 * w + 0.473 * h - 48.3 : 0.407 * w + 0.267 * h - 19.2;
      const clamped = Math.max(0, Math.min(w, lbm));
      return {
        primaryLabel: 'Estimated lean body mass',
        primaryValue: `${formatNumber(clamped, 1)} kg`,
        rows: [
          { label: 'Share of body weight', value: `${formatNumber((clamped / w) * 100, 1)}%`, accent: true },
          { label: 'Estimated fat mass', value: `${formatNumber(w - clamped, 1)} kg` },
        ],
      };
    }
    case 'waist-to-hip': {
      const hip = n(vals, 'hip');
      if (hip <= 0) return { primaryLabel: 'WHR', primaryValue: '—', error: 'Hip measurement must be positive.', rows: [] };
      const whr = n(vals, 'waist') / hip;
      const limit = vals.sex === 'female' ? 0.85 : 0.9;
      return {
        primaryLabel: 'Waist-to-hip ratio',
        primaryValue: formatNumber(whr, 2),
        primaryNote: whr <= limit ? 'Low health risk range' : 'Elevated health risk range',
        rows: [{ label: 'Reference guideline', value: vals.sex === 'female' ? '≤ 0.85 recommended' : '≤ 0.90 recommended', accent: true }],
      };
    }
    case 'waist-to-height': {
      const h = n(vals, 'height');
      if (h <= 0) return { primaryLabel: 'WHtR', primaryValue: '—', error: 'Height must be positive.', rows: [] };
      const ratio = n(vals, 'waist') / h;
      return {
        primaryLabel: 'Waist-to-height ratio',
        primaryValue: formatNumber(ratio, 2),
        primaryNote: ratio < 0.5 ? 'Healthy range (< 0.50)' : ratio < 0.6 ? 'Increased risk (0.50–0.59)' : 'High risk (≥ 0.60)',
        rows: [{ label: 'Simple rule of thumb', value: 'Keep waist under half your height', accent: true }],
      };
    }
    case 'pace': {
      const d = n(vals, 'distanceKm');
      const m = n(vals, 'minutes');
      if (d <= 0 || m <= 0) return { primaryLabel: 'Pace', primaryValue: '—', error: 'Distance and time must be positive.', rows: [] };
      const paceKm = m / d;
      const paceMi = paceKm * 1.60934;
      return {
        primaryLabel: 'Pace per kilometer',
        primaryValue: `${Math.floor(paceKm)}:${String(Math.round((paceKm % 1) * 60)).padStart(2, '0')} /km`,
        rows: [
          { label: 'Pace per mile', value: `${Math.floor(paceMi)}:${String(Math.round((paceMi % 1) * 60)).padStart(2, '0')} /mi`, accent: true },
          { label: 'Average speed', value: `${formatNumber((d / m) * 60, 2)} km/h` },
        ],
      };
    }
    case 'running-split': {
      const d = n(vals, 'distanceKm');
      const t = n(vals, 'minutes');
      if (d <= 0 || t <= 0) return { primaryLabel: 'Forecast', primaryValue: '—', error: 'Values must be positive.', rows: [] };
      const pred = (targetKm: number) => fmtTime(t * Math.pow(targetKm / d, 1.06));
      return {
        primaryLabel: 'Estimated 10K finish',
        primaryValue: pred(10),
        rows: [
          { label: '5K estimate', value: pred(5) },
          { label: 'Half marathon (21.1 km)', value: pred(21.0975), accent: true },
          { label: 'Marathon (42.2 km)', value: pred(42.195) },
        ],
      };
    }
    case 'one-rep-max': {
      const w = Math.max(0, n(vals, 'weight'));
      const reps = Math.max(1, n(vals, 'reps', 1));
      const orm = reps === 1 ? w : w * (1 + reps / 30);
      return {
        primaryLabel: 'Estimated 1RM',
        primaryValue: `${formatNumber(orm, 1)} kg`,
        rows: [
          { label: '90% (heavy 3–4 reps)', value: `${formatNumber(orm * 0.9, 1)} kg` },
          { label: '80% (strength 6–8 reps)', value: `${formatNumber(orm * 0.8, 1)} kg`, accent: true },
          { label: '70% (hypertrophy 10–12 reps)', value: `${formatNumber(orm * 0.7, 1)} kg` },
        ],
      };
    }
    case 'heart-rate-zones': {
      const maxHr = Math.max(120, 220 - n(vals, 'age', 30));
      const rest = Math.max(35, n(vals, 'resting', 65));
      const hrr = maxHr - rest;
      const z = (pct: number) => Math.round(rest + hrr * pct);
      return {
        primaryLabel: 'Estimated max heart rate',
        primaryValue: `${maxHr} bpm`,
        rows: [
          { label: 'Fat burn (60–70%)', value: `${z(0.6)} – ${z(0.7)} bpm` },
          { label: 'Aerobic cardio (70–80%)', value: `${z(0.7)} – ${z(0.8)} bpm`, accent: true },
          { label: 'Peak threshold (80–90%)', value: `${z(0.8)} – ${z(0.9)} bpm` },
        ],
      };
    }
    case 'army-body-fat': {
      const waistIn = n(vals, 'waist') / 2.54;
      const wtLb = n(vals, 'weight') * 2.20462;
      const bf = vals.sex === 'female' ? -35.6 + 0.715 * wtLb * 0.08 + 1.15 * waistIn : -26.97 + 1.05 * waistIn - 0.12 * wtLb;
      const clamped = Math.max(3, Math.min(55, bf));
      return {
        primaryLabel: 'Estimated body fat %',
        primaryValue: `${formatNumber(clamped, 1)}%`,
        rows: [{ label: 'Note', value: 'Screening estimate — tape check recommended', muted: true }],
      };
    }
    case 'body-surface-area': {
      const h = Math.max(0, n(vals, 'height'));
      const w = Math.max(0, n(vals, 'weight'));
      const bsa = Math.sqrt((h * w) / 3600);
      return {
        primaryLabel: 'Body surface area (BSA)',
        primaryValue: `${formatNumber(bsa, 2)} m²`,
        rows: [{ label: 'Formula used', value: 'Mosteller √(H×W / 3600)', muted: true }],
      };
    }
    case 'ponderal-index': {
      const hm = n(vals, 'height') / 100;
      if (hm <= 0) return { primaryLabel: 'PI', primaryValue: '—', error: 'Height must be positive.', rows: [] };
      const pi = n(vals, 'weight') / Math.pow(hm, 3);
      return {
        primaryLabel: 'Ponderal Index',
        primaryValue: `${formatNumber(pi, 2)} kg/m³`,
        rows: [{ label: 'Typical adult range', value: '11 – 14 kg/m³', accent: true }],
      };
    }
    case 'pregnancy-due-date': {
      const days = Math.max(1, Math.min(294, Math.round(n(vals, 'daysSinceLmp', 98))));
      const wks = Math.floor(days / 7);
      const remD = days % 7;
      const left = Math.max(0, 280 - days);
      const tri = wks < 13 ? '1st Trimester' : wks < 27 ? '2nd Trimester' : '3rd Trimester';
      return {
        primaryLabel: `Week ${wks}, Day ${remD}`,
        primaryValue: tri,
        rows: [
          { label: 'Estimated days remaining', value: `${left} days (${formatNumber(left / 7, 1)} weeks)`, accent: true },
          { label: 'Progress', value: `${formatNumber(Math.min(100, (days / 280) * 100), 1)}%` },
        ],
      };
    }

    // ── MATH ──
    case 'percent-change': {
      const o = n(vals, 'oldVal');
      const nw = n(vals, 'newVal');
      if (o === 0) return { primaryLabel: '% Change', primaryValue: '—', error: 'Initial value cannot be zero.', rows: [] };
      const pct = ((nw - o) / Math.abs(o)) * 100;
      return {
        primaryLabel: pct >= 0 ? 'Percentage increase' : 'Percentage decrease',
        primaryValue: `${pct >= 0 ? '+' : ''}${formatNumber(pct, 2)}%`,
        rows: [{ label: 'Absolute difference', value: formatNumber(nw - o, 4), accent: true }],
      };
    }
    case 'average': {
      const wSum = n(vals, 'w1') + n(vals, 'w2') + n(vals, 'w3');
      if (wSum === 0) return { primaryLabel: 'Weighted mean', primaryValue: '—', error: 'Total weight cannot be zero.', rows: [] };
      const res = (n(vals, 'v1') * n(vals, 'w1') + n(vals, 'v2') * n(vals, 'w2') + n(vals, 'v3') * n(vals, 'w3')) / wSum;
      return {
        primaryLabel: 'Weighted average',
        primaryValue: formatNumber(res, 3),
        rows: [{ label: 'Sum of weights', value: formatNumber(wSum, 2) }],
      };
    }
    case 'quadratic': {
      const a = n(vals, 'a');
      const b = n(vals, 'b');
      const c = n(vals, 'c');
      if (a === 0) return { primaryLabel: 'Roots', primaryValue: '—', error: 'Coefficient a cannot be zero.', rows: [] };
      const disc = b * b - 4 * a * c;
      const vx = -b / (2 * a);
      const vy = a * vx * vx + b * vx + c;
      if (disc > 0) {
        const x1 = (-b + Math.sqrt(disc)) / (2 * a);
        const x2 = (-b - Math.sqrt(disc)) / (2 * a);
        return {
          primaryLabel: 'Two real roots',
          primaryValue: `x = ${formatNumber(x1, 4)}, ${formatNumber(x2, 4)}`,
          rows: [
            { label: 'Discriminant (Δ)', value: formatNumber(disc, 4) },
            { label: 'Vertex (h, k)', value: `(${formatNumber(vx, 3)}, ${formatNumber(vy, 3)})`, accent: true },
          ],
        };
      } else if (disc === 0) {
        return {
          primaryLabel: 'One real root',
          primaryValue: `x = ${formatNumber(vx, 4)}`,
          rows: [{ label: 'Discriminant (Δ)', value: '0' }],
        };
      }
      const imag = Math.sqrt(-disc) / Math.abs(2 * a);
      return {
        primaryLabel: 'Complex roots',
        primaryValue: `${formatNumber(vx, 3)} ± ${formatNumber(imag, 3)}i`,
        rows: [{ label: 'Discriminant (Δ)', value: formatNumber(disc, 4) }],
      };
    }
    case 'exponent': {
      const res = Math.pow(n(vals, 'base'), n(vals, 'exp'));
      if (!Number.isFinite(res)) return { primaryLabel: 'Result', primaryValue: '—', error: 'Result is out of numeric range.', rows: [] };
      return { primaryLabel: 'Result', primaryValue: formatNumber(res, 6), rows: [] };
    }
    case 'logarithm': {
      const x = n(vals, 'value');
      const b = n(vals, 'base', 10);
      if (x <= 0 || b <= 0 || b === 1) return { primaryLabel: 'Log', primaryValue: '—', error: 'Value must be > 0 and base > 0 (not 1).', rows: [] };
      return {
        primaryLabel: `log base ${b} of ${x}`,
        primaryValue: formatNumber(Math.log(x) / Math.log(b), 6),
        rows: [
          { label: 'Natural log ln(x)', value: formatNumber(Math.log(x), 6) },
          { label: 'Base-10 log₁₀(x)', value: formatNumber(Math.log10(x), 6), accent: true },
        ],
      };
    }
    case 'root': {
      const x = n(vals, 'value');
      const d = n(vals, 'degree', 2);
      if (d === 0 || (x < 0 && d % 2 === 0)) return { primaryLabel: 'Root', primaryValue: '—', error: 'Even root of negative number is not real.', rows: [] };
      const res = x < 0 ? -Math.pow(-x, 1 / d) : Math.pow(x, 1 / d);
      return { primaryLabel: `${d}th root of ${x}`, primaryValue: formatNumber(res, 6), rows: [] };
    }
    case 'pythagorean': {
      const a = Math.max(0, n(vals, 'a'));
      const b = Math.max(0, n(vals, 'b'));
      const c = Math.sqrt(a * a + b * b);
      const area = (a * b) / 2;
      const angleA = c > 0 ? (Math.asin(a / c) * 180) / Math.PI : 0;
      return {
        primaryLabel: 'Hypotenuse (c)',
        primaryValue: formatNumber(c, 4),
        rows: [
          { label: 'Area', value: formatNumber(area, 4), accent: true },
          { label: 'Perimeter', value: formatNumber(a + b + c, 4) },
          { label: 'Angles', value: `${formatNumber(angleA, 1)}° · ${formatNumber(90 - angleA, 1)}° · 90°` },
        ],
      };
    }
    case 'triangle-area': {
      const a = n(vals, 'a');
      const b = n(vals, 'b');
      const c = n(vals, 'c');
      if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
        return { primaryLabel: 'Area', primaryValue: '—', error: 'These sides do not form a valid triangle.', rows: [] };
      }
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      return {
        primaryLabel: 'Triangle area',
        primaryValue: formatNumber(area, 4),
        rows: [{ label: 'Perimeter', value: formatNumber(a + b + c, 4), accent: true }],
      };
    }
    case 'circle': {
      const r = Math.max(0, n(vals, 'radius'));
      return {
        primaryLabel: 'Circle area',
        primaryValue: formatNumber(Math.PI * r * r, 4),
        rows: [
          { label: 'Circumference', value: formatNumber(2 * Math.PI * r, 4), accent: true },
          { label: 'Diameter', value: formatNumber(2 * r, 4) },
        ],
      };
    }
    case 'rectangle': {
      const l = Math.max(0, n(vals, 'length'));
      const w = Math.max(0, n(vals, 'width'));
      return {
        primaryLabel: 'Area',
        primaryValue: formatNumber(l * w, 4),
        rows: [
          { label: 'Perimeter', value: formatNumber(2 * (l + w), 4) },
          { label: 'Diagonal', value: formatNumber(Math.sqrt(l * l + w * w), 4), accent: true },
        ],
      };
    }
    case 'trapezoid': {
      const a = Math.max(0, n(vals, 'base1'));
      const b = Math.max(0, n(vals, 'base2'));
      const h = Math.max(0, n(vals, 'height'));
      return {
        primaryLabel: 'Trapezoid area',
        primaryValue: formatNumber(((a + b) / 2) * h, 4),
        rows: [{ label: 'Median base', value: formatNumber((a + b) / 2, 4), accent: true }],
      };
    }
    case 'cylinder': {
      const r = Math.max(0, n(vals, 'radius'));
      const h = Math.max(0, n(vals, 'height'));
      return {
        primaryLabel: 'Volume',
        primaryValue: formatNumber(Math.PI * r * r * h, 4),
        rows: [
          { label: 'Lateral surface area', value: formatNumber(2 * Math.PI * r * h, 4) },
          { label: 'Total surface area', value: formatNumber(2 * Math.PI * r * (r + h), 4), accent: true },
        ],
      };
    }
    case 'sphere': {
      const r = Math.max(0, n(vals, 'radius'));
      return {
        primaryLabel: 'Volume',
        primaryValue: formatNumber((4 / 3) * Math.PI * r * r * r, 4),
        rows: [{ label: 'Surface area', value: formatNumber(4 * Math.PI * r * r, 4), accent: true }],
      };
    }
    case 'cone': {
      const r = Math.max(0, n(vals, 'radius'));
      const h = Math.max(0, n(vals, 'height'));
      const slant = Math.sqrt(r * r + h * h);
      return {
        primaryLabel: 'Volume',
        primaryValue: formatNumber((1 / 3) * Math.PI * r * r * h, 4),
        rows: [
          { label: 'Slant height', value: formatNumber(slant, 4) },
          { label: 'Total surface area', value: formatNumber(Math.PI * r * (r + slant), 4), accent: true },
        ],
      };
    }
    case 'cube': {
      const s = Math.max(0, n(vals, 'side'));
      return {
        primaryLabel: 'Volume',
        primaryValue: formatNumber(s * s * s, 4),
        rows: [
          { label: 'Surface area', value: formatNumber(6 * s * s, 4), accent: true },
          { label: 'Space diagonal', value: formatNumber(s * Math.sqrt(3), 4) },
        ],
      };
    }
    case 'rectangular-prism': {
      const l = Math.max(0, n(vals, 'l'));
      const w = Math.max(0, n(vals, 'w'));
      const h = Math.max(0, n(vals, 'h'));
      return {
        primaryLabel: 'Volume',
        primaryValue: formatNumber(l * w * h, 4),
        rows: [{ label: 'Total surface area', value: formatNumber(2 * (l * w + l * h + w * h), 4), accent: true }],
      };
    }
    case 'slope': {
      const dx = n(vals, 'x2') - n(vals, 'x1');
      const dy = n(vals, 'y2') - n(vals, 'y1');
      if (dx === 0) return { primaryLabel: 'Slope', primaryValue: 'Undefined (vertical)', rows: [] };
      const m = dy / dx;
      const b = n(vals, 'y1') - m * n(vals, 'x1');
      const deg = (Math.atan(m) * 180) / Math.PI;
      return {
        primaryLabel: 'Slope (m)',
        primaryValue: formatNumber(m, 4),
        rows: [
          { label: 'Line equation', value: `y = ${formatNumber(m, 2)}x ${b >= 0 ? '+' : '−'} ${formatNumber(Math.abs(b), 2)}`, accent: true },
          { label: 'Angle', value: `${formatNumber(deg, 2)}°` },
        ],
      };
    }
    case 'distance-2d': {
      const d = Math.hypot(n(vals, 'x2') - n(vals, 'x1'), n(vals, 'y2') - n(vals, 'y1'));
      return { primaryLabel: 'Euclidean distance', primaryValue: formatNumber(d, 4), rows: [] };
    }
    case 'midpoint': {
      const mx = (n(vals, 'x1') + n(vals, 'x2')) / 2;
      const my = (n(vals, 'y1') + n(vals, 'y2')) / 2;
      return { primaryLabel: 'Midpoint (x, y)', primaryValue: `(${formatNumber(mx, 3)}, ${formatNumber(my, 3)})`, rows: [] };
    }
    case 'combinations': {
      const nv = Math.round(n(vals, 'n'));
      const rv = Math.round(n(vals, 'r'));
      if (nv < 0 || rv < 0 || rv > nv) return { primaryLabel: 'nCr', primaryValue: '—', error: 'Require 0 ≤ r ≤ n.', rows: [] };
      const nPr = fact(nv) / fact(nv - rv);
      const nCr = nPr / fact(rv);
      return {
        primaryLabel: 'Combinations (nCr)',
        primaryValue: Number.isFinite(nCr) ? formatNumber(nCr, 0) : 'Out of range',
        rows: [{ label: 'Permutations (nPr)', value: Number.isFinite(nPr) ? formatNumber(nPr, 0) : 'Out of range', accent: true }],
      };
    }
    case 'z-score': {
      const sd = n(vals, 'sd');
      if (sd <= 0) return { primaryLabel: 'Z-Score', primaryValue: '—', error: 'Standard deviation must be positive.', rows: [] };
      const z = (n(vals, 'x') - n(vals, 'mean')) / sd;
      return { primaryLabel: 'Z-Score', primaryValue: formatNumber(z, 4), rows: [] };
    }
    case 'scientific-notation': {
      const v = n(vals, 'value');
      return {
        primaryLabel: 'Scientific notation',
        primaryValue: v.toExponential(4).replace('e+', ' × 10^').replace('e', ' × 10^'),
        rows: [{ label: 'Standard E-notation', value: v.toExponential(4), accent: true }],
      };
    }

    // ── EVERYDAY & OTHER ──
    case 'hours-worked': {
      const netDaily = Math.max(0, n(vals, 'hoursPerDay') - n(vals, 'breakMin') / 60);
      const weeklyHrs = netDaily * Math.max(0, n(vals, 'days'));
      const pay = weeklyHrs * Math.max(0, n(vals, 'hourlyRate'));
      return {
        primaryLabel: 'Weekly hours worked',
        primaryValue: `${formatNumber(weeklyHrs, 2)} hrs`,
        rows: [
          { label: 'Net hours per day', value: `${formatNumber(netDaily, 2)} hrs` },
          { label: 'Estimated weekly pay', value: formatCurrency(pay, 2), accent: true },
        ],
      };
    }
    case 'time-duration': {
      const totalSec = Math.max(0, n(vals, 'hours') * 3600 + n(vals, 'minutes') * 60 + n(vals, 'seconds'));
      return {
        primaryLabel: 'Total minutes',
        primaryValue: `${formatNumber(totalSec / 60, 2)} min`,
        rows: [
          { label: 'Total seconds', value: formatNumber(totalSec, 0) },
          { label: 'Decimal hours', value: `${formatNumber(totalSec / 3600, 4)} hrs`, accent: true },
          { label: 'Days', value: formatNumber(totalSec / 86400, 4) },
        ],
      };
    }
    case 'speed': {
      const hrs = n(vals, 'hours');
      if (hrs <= 0) return { primaryLabel: 'Speed', primaryValue: '—', error: 'Time must be greater than zero.', rows: [] };
      const kmh = n(vals, 'distanceKm') / hrs;
      return {
        primaryLabel: 'Average speed',
        primaryValue: `${formatNumber(kmh, 2)} km/h`,
        rows: [
          { label: 'Miles per hour', value: `${formatNumber(kmh * 0.621371, 2)} mph`, accent: true },
          { label: 'Meters per second', value: `${formatNumber(kmh / 3.6, 2)} m/s` },
        ],
      };
    }
    case 'fuel-cost': {
      const liters = (Math.max(0, n(vals, 'distanceKm')) * Math.max(0, n(vals, 'consumption'))) / 100;
      const cost = liters * Math.max(0, n(vals, 'pricePerLiter'));
      return {
        primaryLabel: 'Estimated fuel cost',
        primaryValue: formatCurrency(cost, 2),
        rows: [{ label: 'Fuel needed', value: `${formatNumber(liters, 2)} L`, accent: true }],
      };
    }
    case 'gas-mileage': {
      const d = n(vals, 'distanceKm');
      const l = n(vals, 'litersUsed');
      if (d <= 0 || l <= 0) return { primaryLabel: 'Fuel economy', primaryValue: '—', error: 'Distance and fuel must be positive.', rows: [] };
      const l100 = (l / d) * 100;
      return {
        primaryLabel: 'Consumption',
        primaryValue: `${formatNumber(l100, 2)} L/100km`,
        rows: [
          { label: 'Kilometers per liter', value: `${formatNumber(d / l, 2)} km/L`, accent: true },
          { label: 'US MPG equivalent', value: `${formatNumber(235.215 / l100, 1)} mpg` },
        ],
      };
    }
    case 'concrete': {
      const m3 = Math.max(0, n(vals, 'length')) * Math.max(0, n(vals, 'width')) * (Math.max(0, n(vals, 'depthCm')) / 100);
      const yd3 = m3 * 1.30795;
      const bags25kg = Math.ceil((m3 * 2400) / 25);
      return {
        primaryLabel: 'Concrete volume',
        primaryValue: `${formatNumber(m3, 2)} m³`,
        rows: [
          { label: 'Cubic yards', value: `${formatNumber(yd3, 2)} yd³` },
          { label: 'Approx. 25 kg premix bags', value: `${bags25kg} bags`, accent: true },
        ],
      };
    }
    case 'square-footage': {
      const sqm = Math.max(0, n(vals, 'length')) * Math.max(0, n(vals, 'width'));
      return {
        primaryLabel: 'Total area',
        primaryValue: `${formatNumber(sqm, 2)} m²`,
        rows: [
          { label: 'Square feet', value: `${formatNumber(sqm * 10.7639, 1)} ft²` },
          { label: 'Estimated cost', value: formatCurrency(sqm * Math.max(0, n(vals, 'pricePerSqm')), 2), accent: true },
        ],
      };
    }
    case 'paint': {
      const cov = Math.max(0.5, n(vals, 'coverage', 10));
      const liters = (Math.max(0, n(vals, 'areaSqm')) * Math.max(1, n(vals, 'coats'))) / cov;
      return {
        primaryLabel: 'Paint required',
        primaryValue: `${formatNumber(liters, 1)} L`,
        rows: [{ label: 'Standard 5L cans (rounded up)', value: `${Math.ceil(liters / 5)} cans`, accent: true }],
      };
    }
    case 'tile': {
      const tileArea = Math.pow(Math.max(1, n(vals, 'tileCm')) / 100, 2);
      const baseCount = Math.max(0, n(vals, 'areaSqm')) / tileArea;
      const total = Math.ceil(baseCount * (1 + Math.max(0, n(vals, 'wastePct')) / 100));
      return {
        primaryLabel: 'Tiles to purchase',
        primaryValue: `${total} tiles`,
        rows: [{ label: 'Exact coverage before waste', value: `${Math.ceil(baseCount)} tiles` }],
      };
    }
    case 'roofing': {
      const footprint = Math.max(0, n(vals, 'length')) * Math.max(0, n(vals, 'width'));
      const rad = (Math.max(0, Math.min(75, n(vals, 'pitchDeg'))) * Math.PI) / 180;
      const roofArea = footprint / Math.cos(rad);
      return {
        primaryLabel: 'Actual roof surface area',
        primaryValue: `${formatNumber(roofArea, 2)} m²`,
        rows: [{ label: 'Footprint area', value: `${formatNumber(footprint, 2)} m²` }],
      };
    }
    case 'mulch': {
      const liters = Math.max(0, n(vals, 'areaSqm')) * (Math.max(0, n(vals, 'depthCm')) / 100) * 1000;
      return {
        primaryLabel: 'Total volume needed',
        primaryValue: `${formatNumber(liters, 0)} L`,
        rows: [
          { label: 'Cubic meters', value: `${formatNumber(liters / 1000, 2)} m³` },
          { label: '50 L bags needed', value: `${Math.ceil(liters / 50)} bags`, accent: true },
        ],
      };
    }
    case 'stair': {
      const rise = Math.max(10, n(vals, 'totalRiseCm'));
      const ideal = Math.max(10, n(vals, 'targetRiserCm', 17.5));
      const steps = Math.max(1, Math.round(rise / ideal));
      const actualRiser = rise / steps;
      const totalRun = (steps - 1) * Math.max(15, n(vals, 'treadCm', 28));
      return {
        primaryLabel: `${steps} steps`,
        primaryValue: `${formatNumber(actualRiser, 1)} cm / step`,
        rows: [{ label: 'Total horizontal run', value: `${formatNumber(totalRun / 100, 2)} m`, accent: true }],
      };
    }
    case 'ohms-law': {
      const i = n(vals, 'current');
      const r = n(vals, 'resistance');
      const v = i * r;
      return {
        primaryLabel: 'Voltage (V)',
        primaryValue: `${formatNumber(v, 2)} V`,
        rows: [{ label: 'Electrical power (P)', value: `${formatNumber(v * i, 2)} W`, accent: true }],
      };
    }
    case 'voltage-drop': {
      const vSrc = n(vals, 'voltage');
      const cur = n(vals, 'current');
      const len = n(vals, 'lengthM');
      const area = Math.max(0.1, n(vals, 'areaMm2', 2.5));
      const drop = (2 * len * cur * 0.01724) / area;
      const pct = vSrc > 0 ? (drop / vSrc) * 100 : 0;
      return {
        primaryLabel: 'Voltage drop',
        primaryValue: `${formatNumber(drop, 2)} V`,
        rows: [
          { label: 'Drop percentage', value: `${formatNumber(pct, 2)}%`, accent: true },
          { label: 'Voltage at load', value: `${formatNumber(Math.max(0, vSrc - drop), 2)} V` },
        ],
      };
    }
    case 'power-watts': {
      const va = n(vals, 'volts') * n(vals, 'amps');
      const pf = Math.max(0.1, Math.min(1, n(vals, 'pf', 0.95)));
      return {
        primaryLabel: 'Real power',
        primaryValue: `${formatNumber(va * pf, 1)} W`,
        rows: [{ label: 'Apparent power', value: `${formatNumber(va, 1)} VA`, accent: true }],
      };
    }
    case 'battery-life': {
      const load = Math.max(1, n(vals, 'loadMa'));
      const hrs = (Math.max(0, n(vals, 'capacityMah')) * (Math.max(10, n(vals, 'efficiency')) / 100)) / load;
      return {
        primaryLabel: 'Estimated runtime',
        primaryValue: `${formatNumber(hrs, 1)} hours`,
        rows: [{ label: 'Formatted duration', value: fmtTime(hrs * 60), accent: true }],
      };
    }
    case 'electricity-cost': {
      const kwhDay = (Math.max(0, n(vals, 'watts')) * Math.max(0, n(vals, 'hoursDay'))) / 1000;
      const dayCost = kwhDay * Math.max(0, n(vals, 'priceKwh'));
      return {
        primaryLabel: 'Monthly cost',
        primaryValue: formatCurrency(dayCost * 30, 2),
        rows: [
          { label: 'Daily cost', value: formatCurrency(dayCost, 2) },
          { label: 'Yearly cost', value: formatCurrency(dayCost * 365, 2), accent: true },
          { label: 'Monthly energy used', value: `${formatNumber(kwhDay * 30, 1)} kWh` },
        ],
      };
    }
    case 'resistor-parallel': {
      const r1 = n(vals, 'r1');
      const r2 = n(vals, 'r2');
      if (r1 <= 0 || r2 <= 0) return { primaryLabel: 'Equivalent R', primaryValue: '—', error: 'Resistances must be positive.', rows: [] };
      return {
        primaryLabel: 'Parallel resistance',
        primaryValue: `${formatNumber((r1 * r2) / (r1 + r2), 2)} Ω`,
        rows: [{ label: 'Series resistance', value: `${formatNumber(r1 + r2, 2)} Ω`, accent: true }],
      };
    }
    case 'heat-index': {
      const tF = (n(vals, 'tempC') * 9) / 5 + 32;
      const rh = Math.max(1, Math.min(100, n(vals, 'humidity')));
      const hiF =
        -42.379 + 2.04901523 * tF + 10.14333127 * rh - 0.22475541 * tF * rh - 0.00683783 * tF * tF - 0.05481717 * rh * rh + 0.00122874 * tF * tF * rh + 0.00085282 * tF * rh * rh - 0.00000199 * tF * tF * rh * rh;
      const hiC = tF >= 80 ? ((hiF - 32) * 5) / 9 : n(vals, 'tempC');
      return {
        primaryLabel: 'Feels like (Heat Index)',
        primaryValue: `${formatNumber(hiC, 1)} °C`,
        rows: [{ label: 'Fahrenheit', value: `${formatNumber((hiC * 9) / 5 + 32, 1)} °F`, accent: true }],
      };
    }
    case 'wind-chill': {
      const t = n(vals, 'tempC');
      const v = Math.max(0, n(vals, 'windKmh'));
      const wc = t <= 10 && v > 4.8 ? 13.12 + 0.6215 * t - 11.37 * Math.pow(v, 0.16) + 0.3965 * t * Math.pow(v, 0.16) : t;
      return {
        primaryLabel: 'Wind chill temperature',
        primaryValue: `${formatNumber(wc, 1)} °C`,
        rows: [{ label: 'Fahrenheit', value: `${formatNumber((wc * 9) / 5 + 32, 1)} °F`, accent: true }],
      };
    }
    case 'dew-point': {
      const t = n(vals, 'tempC');
      const rh = Math.max(1, Math.min(100, n(vals, 'humidity')));
      const alpha = (17.27 * t) / (237.7 + t) + Math.log(rh / 100);
      const dp = (237.7 * alpha) / (17.27 - alpha);
      return {
        primaryLabel: 'Dew point temperature',
        primaryValue: `${formatNumber(dp, 1)} °C`,
        rows: [{ label: 'Spread from air temp', value: `${formatNumber(t - dp, 1)} °C`, accent: true }],
      };
    }
    case 'gpa': {
      const cSum = Math.max(0, n(vals, 'c1')) + Math.max(0, n(vals, 'c2')) + Math.max(0, n(vals, 'c3'));
      if (cSum === 0) return { primaryLabel: 'GPA', primaryValue: '—', error: 'Total credits must be positive.', rows: [] };
      const gpa = (n(vals, 'g1') * n(vals, 'c1') + n(vals, 'g2') * n(vals, 'c2') + n(vals, 'g3') * n(vals, 'c3')) / cSum;
      return {
        primaryLabel: 'Weighted semester GPA',
        primaryValue: formatNumber(gpa, 2),
        rows: [{ label: 'Total credits', value: formatNumber(cSum, 0), accent: true }],
      };
    }
    case 'grade': {
      const total = Math.max(1, n(vals, 'total'));
      const pct = (Math.max(0, n(vals, 'correct')) / total) * 100;
      const letter = pct >= 93 ? 'A' : pct >= 90 ? 'A−' : pct >= 87 ? 'B+' : pct >= 83 ? 'B' : pct >= 80 ? 'B−' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F';
      return {
        primaryLabel: 'Percentage score',
        primaryValue: `${formatNumber(pct, 1)}%`,
        rows: [{ label: 'Letter grade', value: letter, accent: true }],
      };
    }
    case 'final-grade': {
      const w = Math.max(1, Math.min(100, n(vals, 'finalWeight'))) / 100;
      const needed = (n(vals, 'target') - n(vals, 'current') * (1 - w)) / w;
      return {
        primaryLabel: 'Score needed on final exam',
        primaryValue: `${formatNumber(needed, 1)}%`,
        rows: [{ label: 'Outlook', value: needed <= 100 ? 'Achievable target' : 'Above 100% required', accent: true }],
      };
    }
    case 'reading-time': {
      const words = Math.max(0, n(vals, 'words'));
      const wpm = Math.max(50, n(vals, 'wpm', 230));
      return {
        primaryLabel: 'Estimated reading time',
        primaryValue: fmtTime(words / wpm),
        rows: [{ label: 'Speaking time (~135 wpm)', value: fmtTime(words / 135), accent: true }],
      };
    }
    case 'sleep-cycle': {
      const bedMin = n(vals, 'bedHour', 23) * 60 + n(vals, 'bedMin', 0) + 15;
      return {
        primaryLabel: 'Ideal wake-up (5 cycles · 7.5h)',
        primaryValue: fmtClock(bedMin + 450),
        rows: [
          { label: '4 cycles (6 hours)', value: fmtClock(bedMin + 360) },
          { label: '6 cycles (9 hours)', value: fmtClock(bedMin + 540), accent: true },
        ],
      };
    }
    case 'bandwidth': {
      const mbits = Math.max(0, n(vals, 'fileGb')) * 8000;
      const speed = Math.max(0.1, n(vals, 'speedMbps', 100));
      const sec = mbits / speed;
      return {
        primaryLabel: 'Estimated download time',
        primaryValue: fmtTime(sec / 60),
        rows: [{ label: 'Exact seconds', value: `${formatNumber(sec, 1)} sec`, accent: true }],
      };
    }

    default:
      return { primaryLabel: 'Result', primaryValue: '—', rows: [] };
  }
}
