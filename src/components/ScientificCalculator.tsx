import { useEffect, useMemo, useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import { HistoryEntry } from '../types';
import { AngleMode, evaluateExpression, formatCalcNumber } from '../utils/math';

interface ScientificCalculatorProps {
  compact?: boolean;
  onExpand?: () => void;
}

const HISTORY_KEY = 'calma_sci_history_v1';

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function ScientificCalculator({ compact = false, onExpand }: ScientificCalculatorProps) {
  const [expression, setExpression] = useState('125 × 8 + √144');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [ans, setAns] = useState<string>('1012');

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const livePreview = useMemo(() => {
    if (!expression.trim()) return '';
    try {
      const value = evaluateExpression(expression, angleMode);
      return formatCalcNumber(value);
    } catch {
      return '';
    }
  }, [expression, angleMode]);

  const append = (token: string, isOperator = false) => {
    setError(null);
    if (justEvaluated) {
      if (isOperator) {
        setExpression((prev) => prev + token);
      } else {
        setExpression(token);
      }
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => (prev === '0' && !isOperator && token !== '.' ? token : prev + token));
  };

  const handleClear = () => {
    setExpression('');
    setError(null);
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    setError(null);
    setJustEvaluated(false);
    setExpression((prev) => prev.slice(0, -1));
  };

  const handleEquals = () => {
    if (!expression.trim()) return;
    try {
      const value = evaluateExpression(expression, angleMode);
      const formatted = formatCalcNumber(value);
      const cleanRaw = String(value);
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        expression,
        result: formatted,
        timestamp: Date.now(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 12));
      setAns(cleanRaw);
      setExpression(cleanRaw);
      setError(null);
      setJustEvaluated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid expression');
    }
  };

  const keyBase =
    'h-11 rounded-xl text-sm font-medium transition-colors duration-150 select-none cursor-pointer flex items-center justify-center active:scale-[0.98]';
  const numKey = `${keyBase} bg-canvas hover:bg-subtle text-ink font-mono text-[15px] tabular-nums`;
  const fnKey = `${keyBase} bg-subtle/70 hover:bg-subtle text-ink-muted hover:text-ink text-xs font-medium`;
  const opKey = `${keyBase} bg-accent-soft hover:bg-[#DFECF9] text-accent font-mono text-base`;
  const eqKey = `${keyBase} bg-accent hover:bg-accent-hover text-white font-mono text-base`;

  const displayPanel = (
    <div className="bg-canvas rounded-xl px-4 py-4 mb-4 border border-border">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="inline-flex p-0.5 bg-subtle rounded-lg">
          {(['DEG', 'RAD'] as AngleMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAngleMode(mode)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                angleMode === mode ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
        {compact && onExpand ? (
          <button
            type="button"
            onClick={onExpand}
            className="text-xs font-medium text-accent hover:text-accent-hover transition-colors cursor-pointer"
          >
            Open full view
          </button>
        ) : (
          <span className="text-xs text-ink-soft font-mono tabular-nums">Ans {formatCalcNumber(parseFloat(ans) || 0)}</span>
        )}
      </div>

      <input
        type="text"
        aria-label="Calculator expression"
        value={expression}
        onChange={(e) => {
          setExpression(e.target.value);
          setError(null);
          setJustEvaluated(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleEquals();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            handleClear();
          }
        }}
        placeholder="0"
        className="w-full bg-transparent text-right font-mono text-2xl sm:text-[28px] font-medium text-ink tabular-nums placeholder:text-ink-soft focus:outline-none"
      />

      <div className="h-6 mt-1 flex items-center justify-end">
        {error ? (
          <span className="text-xs text-[#B45309] font-medium">{error}</span>
        ) : (
          livePreview &&
          !justEvaluated && (
            <span className="font-mono text-sm text-ink-muted tabular-nums">= {livePreview}</span>
          )
        )}
      </div>
    </div>
  );

  const keypad = (
    <div className="space-y-2">
      {/* Row 1: scientific */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('sin(')} className={fnKey}>sin</button>
        <button type="button" onClick={() => append('cos(')} className={fnKey}>cos</button>
        <button type="button" onClick={() => append('tan(')} className={fnKey}>tan</button>
        <button type="button" onClick={() => append('ln(')} className={fnKey}>ln</button>
        <button type="button" onClick={() => append('log(')} className={fnKey}>log</button>
      </div>

      {/* Row 2: scientific */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('(')} className={fnKey}>(</button>
        <button type="button" onClick={() => append(')')} className={fnKey}>)</button>
        <button type="button" onClick={() => append('√(')} className={fnKey}>√x</button>
        <button type="button" onClick={() => append('^', true)} className={fnKey}>x^y</button>
        <button type="button" onClick={() => append('π')} className={fnKey}>π</button>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('7')} className={numKey}>7</button>
        <button type="button" onClick={() => append('8')} className={numKey}>8</button>
        <button type="button" onClick={() => append('9')} className={numKey}>9</button>
        <button type="button" onClick={handleBackspace} aria-label="Backspace" className={fnKey}>
          <Delete className="w-4 h-4" />
        </button>
        <button type="button" onClick={handleClear} className={`${fnKey} text-[#B45309] hover:text-[#92400E]`}>
          AC
        </button>
      </div>

      {/* Row 4 */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('4')} className={numKey}>4</button>
        <button type="button" onClick={() => append('5')} className={numKey}>5</button>
        <button type="button" onClick={() => append('6')} className={numKey}>6</button>
        <button type="button" onClick={() => append(' × ', true)} className={opKey}>×</button>
        <button type="button" onClick={() => append(' ÷ ', true)} className={opKey}>÷</button>
      </div>

      {/* Row 5 */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('1')} className={numKey}>1</button>
        <button type="button" onClick={() => append('2')} className={numKey}>2</button>
        <button type="button" onClick={() => append('3')} className={numKey}>3</button>
        <button type="button" onClick={() => append(' + ', true)} className={opKey}>+</button>
        <button type="button" onClick={() => append(' − ', true)} className={opKey}>−</button>
      </div>

      {/* Row 6 */}
      <div className="grid grid-cols-5 gap-2">
        <button type="button" onClick={() => append('0')} className={numKey}>0</button>
        <button type="button" onClick={() => append('.')} className={numKey}>.</button>
        <button type="button" onClick={() => append('%', true)} className={fnKey}>%</button>
        <button type="button" onClick={() => append(ans)} className={fnKey}>Ans</button>
        <button type="button" onClick={handleEquals} className={eqKey}>=</button>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        {displayPanel}
        {keypad}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6">
        {displayPanel}
        <div className="grid grid-cols-5 gap-2 mb-2">
          <button type="button" onClick={() => append('asin(')} className={fnKey}>sin⁻¹</button>
          <button type="button" onClick={() => append('acos(')} className={fnKey}>cos⁻¹</button>
          <button type="button" onClick={() => append('atan(')} className={fnKey}>tan⁻¹</button>
          <button type="button" onClick={() => append('e')} className={fnKey}>e</button>
          <button type="button" onClick={() => append('!', true)} className={fnKey}>n!</button>
        </div>
        {keypad}
      </div>

      <div className="lg:col-span-5 bg-surface border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-ink">Recent Calculations</h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-ink-soft py-8 text-center">
            Completed calculations will appear here so you can reuse them anytime.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setExpression(item.expression);
                  setJustEvaluated(false);
                  setError(null);
                }}
                className="w-full text-left py-3 hover:bg-canvas -mx-2 px-2 rounded-lg transition-colors cursor-pointer flex items-baseline justify-between gap-4"
              >
                <span className="text-xs text-ink-muted font-mono truncate">{item.expression}</span>
                <span className="text-sm text-ink font-mono font-medium tabular-nums shrink-0">
                  = {item.result}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
