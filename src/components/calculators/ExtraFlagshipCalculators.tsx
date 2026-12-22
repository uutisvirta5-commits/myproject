import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { NumberField, ResultRow, TwoColCalculatorLayout } from '../FormFields';

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}';

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    const pool =
      LOWER + (useUpper ? UPPER : '') + (useDigits ? DIGITS : '') + (useSymbols ? SYMBOLS : '');
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += pool[arr[i] % pool.length];
    }
    setPassword(out);
    setCopied(false);
  }, [length, useUpper, useDigits, useSymbols]);

  useEffect(() => {
    generate();
  }, [generate]);

  const poolSize =
    LOWER.length + (useUpper ? UPPER.length : 0) + (useDigits ? DIGITS.length : 0) + (useSymbols ? SYMBOLS.length : 0);
  const entropy = Math.round(length * Math.log2(poolSize));
  const strength =
    entropy >= 80 ? { label: 'Very strong', color: '#2F8570', pct: 100 } :
    entropy >= 60 ? { label: 'Strong', color: '#2563A6', pct: 75 } :
    entropy >= 40 ? { label: 'Moderate', color: '#D4A36A', pct: 50 } :
    { label: 'Weak', color: '#C97B74', pct: 25 };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <label htmlFor="pw-len" className="font-medium text-ink">Password length</label>
              <span className="font-mono font-semibold text-accent tabular-nums">{length}</span>
            </div>
            <input
              id="pw-len"
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value, 10))}
              className="w-full accent-[#2563A6] cursor-pointer"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="w-4 h-4 accent-[#2563A6]" />
              Uppercase letters (A–Z)
            </label>
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} className="w-4 h-4 accent-[#2563A6]" />
              Numbers (0–9)
            </label>
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} className="w-4 h-4 accent-[#2563A6]" />
              Symbols (!@#$%^&amp;*)
            </label>
          </div>
        </>
      }
      results={
        <>
          <p className="text-sm text-ink-muted mb-2">Generated password</p>
          <div className="bg-canvas border border-border rounded-xl p-4 font-mono text-lg sm:text-xl text-ink break-all select-all">
            {password}
          </div>

          <div className="flex flex-wrap gap-3 mt-4">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-xl transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy password'}
            </button>
            <button
              type="button"
              onClick={generate}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-subtle hover:bg-border rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Regenerate
            </button>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs text-ink-muted">
              <span>Strength: <strong className="text-ink">{strength.label}</strong></span>
              <span className="font-mono tabular-nums">{entropy} bits entropy</span>
            </div>
            <div className="h-2 rounded-full bg-subtle overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${strength.pct}%`, backgroundColor: strength.color }}
              />
            </div>
          </div>
        </>
      }
    />
  );
}

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const oct = parseInt(p, 10);
    if (oct < 0 || oct > 255) return null;
    num = (num << 8) | oct;
  }
  return num >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

export function IpSubnetCalculator() {
  const [ip, setIp] = useState('192.168.1.42');
  const [cidr, setCidr] = useState('24');

  const data = useMemo(() => {
    const ipInt = ipToInt(ip);
    const prefix = Math.max(0, Math.min(32, parseInt(cidr, 10)));
    if (ipInt === null || Number.isNaN(prefix)) {
      return { error: 'Enter a valid IPv4 address (e.g. 192.168.1.42) and CIDR prefix (0–32).' };
    }
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const first = prefix >= 31 ? network : network + 1;
    const last = prefix >= 31 ? broadcast : broadcast - 1;
    const wildcard = (~mask) >>> 0;

    return {
      error: null as null,
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      mask: intToIp(mask),
      wildcard: intToIp(wildcard),
      first: intToIp(first),
      last: intToIp(last),
      total,
      usable,
      prefix,
    };
  }, [ip, cidr]);

  return (
    <TwoColCalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <label htmlFor="sub-ip" className="block text-sm font-medium text-ink">IPv4 Address</label>
            <input
              id="sub-ip"
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              placeholder="192.168.1.42"
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl font-mono text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </div>
          <NumberField id="sub-cidr" label="CIDR prefix length (/)" value={cidr} onChange={setCidr} min="0" max="32" step="1" prefix="/" />
        </>
      }
      results={
        data.error !== null ? (
          <p className="text-sm text-[#B45309] font-medium py-8">{data.error}</p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">Network address</p>
            <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {data.network}/{data.prefix}
            </p>
            <div className="mt-6">
              <ResultRow label="Subnet mask" value={data.mask} />
              <ResultRow label="Wildcard mask" value={data.wildcard} />
              <ResultRow label="Broadcast address" value={data.broadcast} />
              <ResultRow label="Usable host range" value={`${data.first} – ${data.last}`} accent />
              <ResultRow label="Usable hosts" value={data.usable.toLocaleString('en-US')} />
              <ResultRow label="Total addresses" value={data.total.toLocaleString('en-US')} muted />
            </div>
          </>
        )
      }
    />
  );
}
