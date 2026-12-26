export function formatSI(value: number, unit: string): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs === 0) return '0 ' + unit;
  if (abs >= 1e9) return (value / 1e9).toFixed(3).replace(/\.?0+$/, '') + ' G' + unit;
  if (abs >= 1e6) return (value / 1e6).toFixed(3).replace(/\.?0+$/, '') + ' M' + unit;
  if (abs >= 1e3) return (value / 1e3).toFixed(3).replace(/\.?0+$/, '') + ' k' + unit;
  if (abs >= 1) return value.toFixed(3).replace(/\.?0+$/, '') + ' ' + unit;
  if (abs >= 1e-3) return (value * 1e3).toFixed(3).replace(/\.?0+$/, '') + ' m' + unit;
  if (abs >= 1e-6) return (value * 1e6).toFixed(3).replace(/\.?0+$/, '') + ' µ' + unit;
  if (abs >= 1e-9) return (value * 1e9).toFixed(3).replace(/\.?0+$/, '') + ' n' + unit;
  return value.toExponential(2) + ' ' + unit;
}

export interface OhmSolved {
  V: number;
  I: number;
  R: number;
  P: number;
}

export function solveOhm(
  pair: 'VI' | 'VR' | 'VP' | 'IR' | 'IP' | 'RP',
  a: number,
  b: number
): OhmSolved | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return null;
  if (pair === 'VI') return { V: a, I: b, R: a / b, P: a * b };
  if (pair === 'VR') return { V: a, R: b, I: a / b, P: (a * a) / b };
  if (pair === 'VP') return { V: a, P: b, I: b / a, R: (a * a) / b };
  if (pair === 'IR') return { I: a, R: b, V: a * b, P: a * a * b };
  if (pair === 'IP') return { I: a, P: b, V: b / a, R: b / (a * a) };
  const I = Math.sqrt(b / a);
  return { R: a, P: b, I, V: I * a };
}

export function groupBinary(bin: string, groupSize = 4): string {
  const paddedLen = Math.ceil(bin.length / groupSize) * groupSize;
  const padded = bin.padStart(paddedLen, '0');
  const groups: string[] = [];
  for (let i = 0; i < padded.length; i += groupSize) {
    groups.push(padded.slice(i, i + groupSize));
  }
  return groups.join(' ');
}

export function toTwosComplement(n: number, bits: 8 | 16): {
  valid: boolean;
  min: number;
  max: number;
  unsigned: number;
  binary: string;
  hex: string;
  steps: string[];
} {
  const min = -(1 << (bits - 1));
  const max = (1 << (bits - 1)) - 1;
  if (!Number.isInteger(n) || n < min || n > max) {
    return { valid: false, min, max, unsigned: 0, binary: '', hex: '', steps: [] };
  }
  const mask = (1 << bits) - 1;
  const unsigned = n & mask;
  const binary = unsigned.toString(2).padStart(bits, '0');
  const hex = '0x' + unsigned.toString(16).toUpperCase().padStart(bits / 4, '0');

  if (n >= 0) {
    return {
      valid: true,
      min,
      max,
      unsigned,
      binary,
      hex,
      steps: ['Número no negativo: binario directo en ' + bits + ' bits → ' + groupBinary(binary)],
    };
  }

  const mag = Math.abs(n).toString(2).padStart(bits, '0');
  const inv = mag
    .split('')
    .map((ch) => (ch === '0' ? '1' : '0'))
    .join('');

  return {
    valid: true,
    min,
    max,
    unsigned,
    binary,
    hex,
    steps: [
      '1. Magnitud |' + n + '| en ' + bits + ' bits: ' + groupBinary(mag),
      '2. Invertir bits (C1):        ' + groupBinary(inv),
      '3. Sumar 1 (C2):              ' + groupBinary(binary),
    ],
  };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below.
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
