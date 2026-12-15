export interface Fraction {
  num: number;
  den: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function gcdMany(nums: number[]): number {
  const nonZero = nums.map((n) => Math.abs(Math.round(n))).filter((n) => n > 0);
  if (nonZero.length === 0) return 1;
  return nonZero.reduce((acc, v) => gcd(acc, v), nonZero[0]);
}

/**
 * Converts a finite decimal (including integers or .5 halves) into an exact reduced Fraction.
 */
export function toFraction(value: number): Fraction {
  if (!Number.isFinite(value)) return { num: 0, den: 1 };
  const roundedInt = Math.round(value);
  if (Math.abs(value - roundedInt) < 1e-9) {
    return { num: roundedInt, den: 1 };
  }
  // Scale by 10000 for decimals or halves/quarters
  const scale = 10000;
  const num = Math.round(value * scale);
  const g = gcd(num, scale);
  const rNum = num / g;
  const rDen = scale / g;
  return rDen < 0 ? { num: -rNum, den: -rDen } : { num: rNum, den: rDen };
}

export function simplifyFraction(num: number, den: number): Fraction {
  if (den === 0) return { num: 0, den: 1 };
  // Handle half-integers (e.g. from midpoint E) by scaling by 2 if needed
  let n = num;
  let d = den;
  if (Math.abs(n - Math.round(n)) > 1e-9 || Math.abs(d - Math.round(d)) > 1e-9) {
    n = Math.round(n * 1000);
    d = Math.round(d * 1000);
  } else {
    n = Math.round(n);
    d = Math.round(d);
  }
  if (d < 0) {
    n = -n;
    d = -d;
  }
  if (n === 0) return { num: 0, den: 1 };
  const g = gcd(n, d);
  return { num: n / g, den: d / g };
}

export function formatFraction(num: number, den = 1): string {
  const f = simplifyFraction(num, den);
  if (f.den === 1) return `${f.num}`;
  return `${f.num}/${f.den}`;
}

export function formatNumber(n: number, decimals = 2): string {
  if (Math.abs(n - Math.round(n)) < 1e-9) {
    return `${Math.round(n)}`;
  }
  const fixed = n.toFixed(decimals);
  return fixed.replace(/\.?0+$/, '');
}

/**
 * Simplifies sqrt(n) for non-negative integer n into a*sqrt(b).
 */
export function simplifySqrt(n: number): { outside: number; inside: number; text: string; value: number } {
  const rounded = Math.round(n);
  if (rounded <= 0) {
    return { outside: 0, inside: 0, text: '0', value: 0 };
  }
  let outside = 1;
  let inside = rounded;
  for (let p = 2; p * p <= inside; p++) {
    while (inside % (p * p) === 0) {
      outside *= p;
      inside /= p * p;
    }
  }
  let text = '';
  if (inside === 1) {
    text = `${outside}`;
  } else if (outside === 1) {
    text = `√${inside}`;
  } else {
    text = `${outside}√${inside}`;
  }
  return { outside, inside, text, value: Math.sqrt(rounded) };
}

/**
 * Formats "(x - a)" cleanly: e.g. "(x - 3)", "(x + 2)", "x" if omitZero=true
 */
export function formatShift(varName: string, val: number, omitZero = false): string {
  if (Math.abs(val) < 1e-9) {
    return omitZero ? varName : `(${varName} - 0)`;
  }
  const vStr = formatFraction(toFraction(val).num, toFraction(val).den);
  if (val > 0) return `(${varName} - ${vStr})`;
  const absVal = Math.abs(val);
  const absFrac = toFraction(absVal);
  const absStr = formatFraction(absFrac.num, absFrac.den);
  return `(${varName} + ${absStr})`;
}

/**
 * Formats linear expression Ax + By + C = 0 (or Ax + By + Cz + D = 0) with clean integer coefficients.
 */
export function normalizeLinearCoeffs(coeffs: number[]): number[] {
  // Multiply by 2 if any half-integer exists, or 100 if decimal
  let scale = 1;
  for (const c of coeffs) {
    if (Math.abs(c - Math.round(c)) > 1e-9) {
      if (Math.abs(c * 2 - Math.round(c * 2)) < 1e-9) {
        scale = Math.max(scale, 2);
      } else {
        scale = 100;
      }
    }
  }
  const scaled = coeffs.map((c) => Math.round(c * scale));
  const g = gcdMany(scaled);
  let normalized = scaled.map((c) => (c === 0 ? 0 : c / g));
  // Make the first non-zero coefficient positive
  const firstNonZero = normalized.find((c) => c !== 0);
  if (firstNonZero !== undefined && firstNonZero < 0) {
    normalized = normalized.map((c) => (c === 0 ? 0 : -c));
  }
  return normalized;
}

export function formatLinearEquation(
  terms: { coef: number; label: string }[],
  constant: number
): string {
  const parts: string[] = [];
  for (const { coef, label } of terms) {
    if (coef === 0) continue;
    const isFirst = parts.length === 0;
    const absC = Math.abs(coef);
    const coefStr = absC === 1 ? '' : `${formatNumber(absC)}`;
    if (isFirst) {
      parts.push(coef < 0 ? `-${coefStr}${label}` : `${coefStr}${label}`);
    } else {
      parts.push(coef < 0 ? `- ${coefStr}${label}` : `+ ${coefStr}${label}`);
    }
  }
  if (constant !== 0) {
    const absConst = formatNumber(Math.abs(constant));
    if (parts.length === 0) {
      parts.push(constant < 0 ? `-${absConst}` : `${absConst}`);
    } else {
      parts.push(constant < 0 ? `- ${absConst}` : `+ ${absConst}`);
    }
  }
  if (parts.length === 0) return '0 = 0';
  return `${parts.join(' ')} = 0`;
}

export function formatSlopeIntercept(k: Fraction, b: Fraction): string {
  let kPart = '';
  if (k.num === 0) {
    kPart = '';
  } else if (k.num === 1 && k.den === 1) {
    kPart = 'x';
  } else if (k.num === -1 && k.den === 1) {
    kPart = '-x';
  } else {
    kPart = `${formatFraction(k.num, k.den)}x`;
  }

  if (k.num === 0) {
    return `y = ${formatFraction(b.num, b.den)}`;
  }
  if (b.num === 0) {
    return `y = ${kPart}`;
  }
  const absB = formatFraction(Math.abs(b.num), b.den);
  return b.num > 0 ? `y = ${kPart} + ${absB}` : `y = ${kPart} - ${absB}`;
}

export function formatParensNumber(n: number): string {
  const f = toFraction(n);
  const str = formatFraction(f.num, f.den);
  return n < 0 ? `(${str})` : str;
}
