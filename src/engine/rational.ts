export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export class Rational {
  n: number;
  d: number;

  constructor(numerator: number, denominator = 1) {
    let n = Number(numerator);
    let d = Number(denominator);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) {
      throw new Error(`Invalid rational ${numerator}/${denominator}`);
    }
    if (!Number.isInteger(n) || !Number.isInteger(d)) {
      const scaled = Rational.fromDecimal(n / d);
      n = scaled.n;
      d = scaled.d;
    }
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d);
    this.n = n / g;
    this.d = d / g;
  }

  static fromDecimal(value: number): Rational {
    if (!Number.isFinite(value)) throw new Error('Invalid decimal');
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    const text = abs.toFixed(10).replace(/0+$/, '').replace(/\.$/, '');
    if (!text.includes('.')) return new Rational(sign * Number(text), 1);
    const [whole, frac] = text.split('.');
    const den = 10 ** frac.length;
    const num = Number(whole) * den + Number(frac);
    return new Rational(sign * num, den);
  }

  static parse(input: unknown): Rational | null {
    if (input instanceof Rational) return input;
    if (typeof input === 'number') {
      if (Number.isInteger(input)) return new Rational(input, 1);
      return Rational.fromDecimal(input);
    }
    if (input == null) return null;
    let s = String(input).trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/,/g, '').replace(/\$/g, '').replace(/−/g, '-');
    s = s.replace(/\s+/g, ' ');

    let percent = false;
    if (s.endsWith('%')) {
      percent = true;
      s = s.slice(0, -1).trim();
    }

    const mixed = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) {
      const whole = Number(mixed[1]);
      const num = Number(mixed[2]);
      const den = Number(mixed[3]);
      const sign = whole < 0 ? -1 : 1;
      const value = new Rational(sign * (Math.abs(whole) * den + num), den);
      return percent ? value.div(new Rational(100)) : value;
    }

    const frac = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
    if (frac) {
      const value = new Rational(Number(frac[1]), Number(frac[2]));
      return percent ? value.div(new Rational(100)) : value;
    }

    if (/^-?\d+(\.\d+)?$/.test(s)) {
      const value = s.includes('.') ? Rational.fromDecimal(Number(s)) : new Rational(Number(s), 1);
      return percent ? value.div(new Rational(100)) : value;
    }

    return null;
  }

  add(other: Rational | number): Rational {
    const b = other instanceof Rational ? other : new Rational(other);
    return new Rational(this.n * b.d + b.n * this.d, this.d * b.d);
  }

  sub(other: Rational | number): Rational {
    const b = other instanceof Rational ? other : new Rational(other);
    return new Rational(this.n * b.d - b.n * this.d, this.d * b.d);
  }

  mul(other: Rational | number): Rational {
    const b = other instanceof Rational ? other : new Rational(other);
    return new Rational(this.n * b.n, this.d * b.d);
  }

  div(other: Rational | number): Rational {
    const b = other instanceof Rational ? other : new Rational(other);
    return new Rational(this.n * b.d, this.d * b.n);
  }

  abs(): Rational {
    return new Rational(Math.abs(this.n), this.d);
  }

  equals(other: unknown): boolean {
    const b = other instanceof Rational ? other : Rational.parse(other);
    return Boolean(b) && this.n === b!.n && this.d === b!.d;
  }

  cmp(other: Rational | number): number {
    const b = other instanceof Rational ? other : new Rational(other);
    return this.n * b.d - b.n * this.d;
  }

  toNumber(): number {
    return this.n / this.d;
  }

  toFractionString(): string {
    if (this.d === 1) return String(this.n);
    return `${this.n}/${this.d}`;
  }

  toMixedString(): string {
    if (this.d === 1) return String(this.n);
    const sign = this.n < 0 ? '-' : '';
    const absN = Math.abs(this.n);
    const whole = Math.floor(absN / this.d);
    const rem = absN % this.d;
    if (whole === 0) return `${sign}${rem}/${this.d}`;
    if (rem === 0) return `${sign}${whole}`;
    return `${sign}${whole} ${rem}/${this.d}`;
  }

  toString(): string {
    return this.toFractionString();
  }
}
