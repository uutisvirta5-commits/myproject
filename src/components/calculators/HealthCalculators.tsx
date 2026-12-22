import { useMemo, useState } from 'react';
import {
  NumberField,
  ResultRow,
  SegmentedToggle,
  SelectField,
  TwoColCalculatorLayout,
} from '../FormFields';
import { formatNumber } from '../../utils/math';

export function BMICalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('9');
  const [weightLb, setWeightLb] = useState('160');

  const data = useMemo(() => {
    let meters = 1.75;
    let kg = 72;
    if (unit === 'metric') {
      meters = Math.max(0.5, (parseFloat(heightCm) || 0) / 100);
      kg = Math.max(1, parseFloat(weightKg) || 0);
    } else {
      const inches = (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0);
      meters = Math.max(0.5, inches * 0.0254);
      kg = Math.max(1, (parseFloat(weightLb) || 0) * 0.453592);
    }

    const bmi = kg / (meters * meters);
    let category = 'Healthy weight';
    let note = 'Within the balanced reference range.';
    if (bmi < 18.5) {
      category = 'Underweight';
      note = 'Below the standard healthy range of 18.5 to 24.9.';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      note = 'Slightly above the standard healthy range of 18.5 to 24.9.';
    } else if (bmi >= 30) {
      category = 'Obesity';
      note = 'Well above the standard healthy range. Consider speaking with a clinician.';
    }

    const minKg = 18.5 * meters * meters;
    const maxKg = 24.9 * meters * meters;
    const rangeLabel =
      unit === 'metric'
        ? `${formatNumber(minKg, 1)} – ${formatNumber(maxKg, 1)} kg`
        : `${formatNumber(minKg / 0.453592, 0)} – ${formatNumber(maxKg / 0.453592, 0)} lb`;

    // Position on 15 to 40 scale
    const markerPct = Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100));

    return { bmi, category, note, rangeLabel, markerPct };
  }, [unit, heightCm, weightKg, heightFt, heightIn, weightLb]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Units"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'metric', label: 'Metric (cm / kg)' },
              { value: 'imperial', label: 'Imperial (ft / lb)' },
            ]}
          />
          {unit === 'metric' ? (
            <>
              <NumberField id="bmi-h" label="Height" value={heightCm} onChange={setHeightCm} suffix="cm" />
              <NumberField id="bmi-w" label="Weight" value={weightKg} onChange={setWeightKg} suffix="kg" />
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <NumberField id="bmi-ft" label="Height (feet)" value={heightFt} onChange={setHeightFt} suffix="ft" />
                <NumberField id="bmi-in" label="Inches" value={heightIn} onChange={setHeightIn} suffix="in" />
              </div>
              <NumberField id="bmi-lb" label="Weight" value={weightLb} onChange={setWeightLb} suffix="lb" />
            </>
          )}
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Your Body Mass Index</p>
          <div className="flex items-baseline gap-3 mt-1">
            <span className="font-mono text-4xl sm:text-[42px] font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(data.bmi, 1)}
            </span>
            <span className="text-base font-medium text-accent">{data.category}</span>
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">{data.note}</p>

          <div className="mt-7 mb-6">
            <div className="relative h-3 rounded-full overflow-hidden flex">
              <div className="bg-[#C6D1E0] h-full" style={{ width: '14%' }} />
              <div className="bg-[#2F8570] h-full" style={{ width: '25.6%' }} />
              <div className="bg-[#D4A36A] h-full" style={{ width: '20.4%' }} />
              <div className="bg-[#C97B74] h-full" style={{ width: '40%' }} />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-5 bg-surface border-2 border-ink rounded-sm shadow-sm transition-all duration-200"
                style={{ left: `${data.markerPct}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-ink-soft font-mono tabular-nums">
              <span>15</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40</span>
            </div>
          </div>

          <ResultRow label="Healthy weight range" value={data.rangeLabel} accent />
          <ResultRow label="Reference category" value={data.category} />
        </>
      }
    />
  );
}

function calcMifflinBmr(sex: 'male' | 'female', weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function CalorieCalculator() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('30');
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');
  const [activity, setActivity] = useState('1.375');

  const data = useMemo(() => {
    const bmr = calcMifflinBmr(
      sex,
      Math.max(1, parseFloat(weightKg) || 0),
      Math.max(50, parseFloat(heightCm) || 0),
      Math.max(10, parseFloat(age) || 0)
    );
    const mult = parseFloat(activity) || 1.2;
    const maintenance = bmr * mult;
    return {
      bmr,
      maintenance,
      mildLoss: Math.max(1200, maintenance - 250),
      loss: Math.max(1200, maintenance - 500),
      gain: maintenance + 350,
    };
  }, [sex, age, heightCm, weightKg, activity]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Biological sex"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
          <div className="grid grid-cols-3 gap-3">
            <NumberField id="cal-age" label="Age" value={age} onChange={setAge} suffix="yr" />
            <NumberField id="cal-h" label="Height" value={heightCm} onChange={setHeightCm} suffix="cm" />
            <NumberField id="cal-w" label="Weight" value={weightKg} onChange={setWeightKg} suffix="kg" />
          </div>
          <SelectField
            id="cal-act"
            label="Activity level"
            value={activity}
            onChange={setActivity}
            options={[
              { value: '1.2', label: 'Sedentary (little or no exercise)' },
              { value: '1.375', label: 'Light (exercise 1–3 days/week)' },
              { value: '1.55', label: 'Moderate (exercise 3–5 days/week)' },
              { value: '1.725', label: 'Active (hard exercise 6–7 days/week)' },
              { value: '1.9', label: 'Very active (physical job or twice daily)' },
            ]}
          />
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Daily maintenance calories</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatNumber(data.maintenance, 0)}{' '}
            <span className="text-lg font-normal text-ink-muted">kcal</span>
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Calculated with the Mifflin-St Jeor equation
          </p>

          <div className="mt-6">
            <ResultRow label="Gentle weight loss (−0.25 kg/week)" value={`${formatNumber(data.mildLoss, 0)} kcal/day`} />
            <ResultRow label="Steady weight loss (−0.5 kg/week)" value={`${formatNumber(data.loss, 0)} kcal/day`} accent />
            <ResultRow label="Weight gain (+0.35 kg/week)" value={`${formatNumber(data.gain, 0)} kcal/day`} />
            <ResultRow label="Basal metabolic rate (at rest)" value={`${formatNumber(data.bmr, 0)} kcal/day`} muted />
          </div>
        </>
      }
    />
  );
}

export function BMRCalculator() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('30');
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');

  const data = useMemo(() => {
    const bmr = calcMifflinBmr(
      sex,
      Math.max(1, parseFloat(weightKg) || 0),
      Math.max(50, parseFloat(heightCm) || 0),
      Math.max(10, parseFloat(age) || 0)
    );
    return {
      bmr,
      sedentary: bmr * 1.2,
      light: bmr * 1.375,
      moderate: bmr * 1.55,
      active: bmr * 1.725,
    };
  }, [sex, age, heightCm, weightKg]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Biological sex"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
          <NumberField id="bmr-age" label="Age" value={age} onChange={setAge} suffix="years" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="bmr-h" label="Height" value={heightCm} onChange={setHeightCm} suffix="cm" />
            <NumberField id="bmr-w" label="Weight" value={weightKg} onChange={setWeightKg} suffix="kg" />
          </div>
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Basal Metabolic Rate</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {formatNumber(data.bmr, 0)}{' '}
            <span className="text-lg font-normal text-ink-muted">kcal / day</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            The baseline energy your body uses at complete rest.
          </p>
          <div className="mt-6">
            <ResultRow label="Sedentary daily needs" value={`${formatNumber(data.sedentary, 0)} kcal`} />
            <ResultRow label="Light exercise (1–3 days/wk)" value={`${formatNumber(data.light, 0)} kcal`} />
            <ResultRow label="Moderate exercise (3–5 days/wk)" value={`${formatNumber(data.moderate, 0)} kcal`} accent />
            <ResultRow label="Daily intense exercise" value={`${formatNumber(data.active, 0)} kcal`} />
          </div>
        </>
      }
    />
  );
}

export function BodyFatCalculator() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState('72');
  const [heightCm, setHeightCm] = useState('175');
  const [neckCm, setNeckCm] = useState('38');
  const [waistCm, setWaistCm] = useState('82');
  const [hipCm, setHipCm] = useState('96');

  const data = useMemo(() => {
    const h = Math.max(100, parseFloat(heightCm) || 175);
    const w = Math.max(20, parseFloat(weightKg) || 72);
    const neck = Math.max(20, parseFloat(neckCm) || 38);
    const waist = Math.max(40, parseFloat(waistCm) || 82);
    const hip = Math.max(50, parseFloat(hipCm) || 96);

    let bf = 0;
    if (sex === 'male') {
      const diff = Math.max(1, waist - neck);
      bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(h)) - 450;
    } else {
      const diff = Math.max(1, waist + hip - neck);
      bf = 495 / (1.29579 - 0.35004 * Math.log10(diff) + 0.221 * Math.log10(h)) - 450;
    }
    bf = Math.max(2, Math.min(60, bf));

    const fatMass = (w * bf) / 100;
    const leanMass = w - fatMass;

    let category = 'Fitness';
    if (sex === 'male') {
      if (bf < 6) category = 'Essential fat';
      else if (bf < 14) category = 'Athletic';
      else if (bf < 18) category = 'Fitness';
      else if (bf < 25) category = 'Average';
      else category = 'High';
    } else {
      if (bf < 14) category = 'Essential fat';
      else if (bf < 21) category = 'Athletic';
      else if (bf < 25) category = 'Fitness';
      else if (bf < 32) category = 'Average';
      else category = 'High';
    }

    return { bf, fatMass, leanMass, category };
  }, [sex, weightKg, heightCm, neckCm, waistCm, hipCm]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <SegmentedToggle
            label="Biological sex"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="bf-h" label="Height" value={heightCm} onChange={setHeightCm} suffix="cm" />
            <NumberField id="bf-w" label="Weight" value={weightKg} onChange={setWeightKg} suffix="kg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="bf-neck" label="Neck" value={neckCm} onChange={setNeckCm} suffix="cm" />
            <NumberField id="bf-waist" label="Waist" value={waistCm} onChange={setWaistCm} suffix="cm" />
          </div>
          {sex === 'female' && (
            <NumberField id="bf-hip" label="Hip circumference" value={hipCm} onChange={setHipCm} suffix="cm" />
          )}
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted">Estimated body fat</p>
          <div className="flex items-baseline gap-3 mt-1">
            <span className="font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {formatNumber(data.bf, 1)}%
            </span>
            <span className="text-base font-medium text-accent">{data.category}</span>
          </div>
          <p className="mt-1 text-xs text-ink-soft">U.S. Navy tape-measure estimation method</p>

          <div className="mt-6">
            <ResultRow label="Fat mass" value={`${formatNumber(data.fatMass, 1)} kg`} />
            <ResultRow label="Lean body mass" value={`${formatNumber(data.leanMass, 1)} kg`} accent />
            <ResultRow label="Reference group" value={data.category} />
          </div>
        </>
      }
    />
  );
}
