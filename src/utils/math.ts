export type AngleMode = 'DEG' | 'RAD';

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: string }
  | { type: 'func'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'postfix'; value: string };

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sqrt',
  'ln',
  'log',
  'abs',
]);

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) {
    throw new Error('Factorial requires a non-negative integer');
  }
  if (n > 170) {
    return Infinity;
  }
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

function tokenize(raw: string): Token[] {
  const s = raw
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt');

  const rawTokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        if (s[i] === '.') {
          dotCount++;
          if (dotCount > 1) throw new Error('Invalid number');
        }
        numStr += s[i];
        i++;
      }
      if (numStr === '.') throw new Error('Invalid number');
      rawTokens.push({ type: 'number', value: parseFloat(numStr) });
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let word = '';
      while (i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))) {
        word += s[i].toLowerCase();
        i++;
      }
      if (word === 'pi') {
        rawTokens.push({ type: 'number', value: Math.PI });
      } else if (word === 'e') {
        rawTokens.push({ type: 'number', value: Math.E });
      } else if (FUNCTIONS.has(word)) {
        rawTokens.push({ type: 'func', value: word });
      } else {
        throw new Error(`Unknown identifier: ${word}`);
      }
      continue;
    }

    if (ch === '(') {
      rawTokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      rawTokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      rawTokens.push({ type: 'postfix', value: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      rawTokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected symbol: ${ch}`);
  }

  // Insert implicit multiplication (e.g., 2pi, 2(3+4), (2)(3), 5sin(30))
  const tokens: Token[] = [];
  for (let idx = 0; idx < rawTokens.length; idx++) {
    const curr = rawTokens[idx];
    const prev = tokens[tokens.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'number' || prev.type === 'rparen' || prev.type === 'postfix';
      const currStartsValue =
        curr.type === 'number' || curr.type === 'lparen' || curr.type === 'func';
      if (prevEndsValue && currStartsValue) {
        tokens.push({ type: 'op', value: '*' });
      }
    }
    tokens.push(curr);
  }

  return tokens;
}

export function evaluateExpression(expression: string, angleMode: AngleMode = 'DEG'): number {
  if (!expression.trim()) {
    throw new Error('Empty expression');
  }

  const tokens = tokenize(expression);
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  const toRad = (val: number) => (angleMode === 'DEG' ? (val * Math.PI) / 180 : val);
  const fromRad = (val: number) => (angleMode === 'DEG' ? (val * 180) / Math.PI : val);

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[*/]$/)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parseUnary();
      if (op === '/') {
        if (right === 0) throw new Error('Cannot divide by zero');
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'op' && t.value === '+') {
      consume();
      return parseUnary();
    }
    if (t?.type === 'op' && t.value === '-') {
      consume();
      return -parseUnary();
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    const t = peek();
    if (t?.type === 'op' && t.value === '^') {
      consume();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'postfix') {
      const post = (consume() as { type: 'postfix'; value: string }).value;
      if (post === '%') {
        val = val / 100;
      } else if (post === '!') {
        val = factorial(val);
      }
    }
    return val;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Incomplete expression');

    if (t.type === 'number') {
      consume();
      return t.value;
    }

    if (t.type === 'func') {
      consume();
      let arg: number;
      if (peek()?.type === 'lparen') {
        consume();
        arg = parseExpression();
        if (peek()?.type !== 'rparen') {
          throw new Error('Missing closing parenthesis');
        }
        consume();
      } else {
        arg = parseUnary();
      }

      switch (t.value) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan': {
          const r = toRad(arg);
          if (Math.abs(Math.cos(r)) < 1e-12) throw new Error('Undefined value');
          return Math.tan(r);
        }
        case 'asin':
          if (arg < -1 || arg > 1) throw new Error('Out of domain');
          return fromRad(Math.asin(arg));
        case 'acos':
          if (arg < -1 || arg > 1) throw new Error('Out of domain');
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          if (arg < 0) throw new Error('Negative root');
          return Math.sqrt(arg);
        case 'ln':
          if (arg <= 0) throw new Error('Log requires positive number');
          return Math.log(arg);
        case 'log':
          if (arg <= 0) throw new Error('Log requires positive number');
          return Math.log10(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          throw new Error('Unknown function');
      }
    }

    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new Error('Missing closing parenthesis');
      }
      consume();
      return val;
    }

    throw new Error('Unexpected token');
  }

  const result = parseExpression();
  if (pos !== tokens.length) {
    throw new Error('Invalid syntax');
  }
  if (!Number.isFinite(result)) {
    throw new Error('Result out of range');
  }
  // Clean floating point noise like sin(30) = 0.49999999999999994
  return Math.abs(result) < 1e-14 ? 0 : parseFloat(result.toPrecision(12));
}

export function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  if (num === 0) return '0';
  const abs = Math.abs(num);
  if (abs >= 1e12 || abs < 1e-7) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return num.toLocaleString('en-US', {
    maximumFractionDigits: 8,
  });
}

export function formatCurrency(num: number, decimals = 0): string {
  if (!Number.isFinite(num)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatNumber(num: number, maxDecimals = 2): string {
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
  });
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}
