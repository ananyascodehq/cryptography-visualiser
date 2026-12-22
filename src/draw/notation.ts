// Turns the plain notation used in lesson text into real notation: MathML for prose, raised and lowered tspans for pictures.
// Formulas in captions are marked ‹like this›. In exam notes they are found by `split`.
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺',
  SUPED = '0123456789−+';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const close = (s: string, i: number) => {
  let n = 0;
  for (; i < s.length; i++) {
    if ('([{'.includes(s[i])) n++;
    if (')]}'.includes(s[i]) && !--n) return i;
  }
  return -1;
};

/** One spelling for every formula: K1 → K_1, PUb → PU_b, x² → x^{2}, 2^(n/2) → 2^{n/2}, || → ∥. */
export function norm(s: string): string {
  s = s
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => `^{${[...m].map((c) => SUPED[SUP.indexOf(c)]).join('')}}`)
    .replace(/\|\|/g, '∥')
    .replace(/(?<=\w)'(?=[ )\],]|$)/g, '′')
    .replace(/\^φ\(n\)/g, '^{φ(n)}');
  for (let i = 0; i < s.length; i++)
    if ('^_'.includes(s[i]) && s[i + 1] === '(') {
      const j = close(s, i + 1);
      s = s.slice(0, i + 1) + '{' + s.slice(i + 2, j) + '}' + s.slice(j + 1);
    }
  return s
    .replace(/(?<![A-Za-z_-])(PU|PR|ID|AD|TS|Lifetime)(auth|tgs|[a-ev]|[ABCV]|\d)(?![A-Za-z\d])/g, '$1_{$2}')
    .replace(/(?<![A-Za-z_-])K(c,tgs|c,v|tgs|[abcsv])(?![A-Za-z\d])/g, 'K_{$1}')
    .replace(/(?<![A-Za-z_-])(CV|[KNCLRSTXYOEQUuwσΣ]|M|P(?!(?:4|8|10)(?!\d))|V(?![45]))(\d+)(?!\w)/g, '$1_{$2}')
    .replace(/(?<![A-Za-z_-])(k?[XYP]|n)([AB])(?![A-Za-z\d])/g, '$1_$2')
    .replace(/(?<![A-Za-z_])([xy])([PQR])(?![A-Za-z\d])/g, '$1_$2')
    .replace(/(?<![A-Za-z_-])(k?P|C)([mn])(?![A-Za-z\d])/g, '$1_$2')
    .replace(/(?<![A-Za-z_-])(Z)([p6])(?![A-Za-z\d])/g, '$1_$2')
    .replace(/(?<=[A-Z])\[(\w+)\]/g, '_{$1}')
    .replace(/([\^_])([A-Za-z]_(?:\{\w+\}|\w))/g, '$1{$2}');
}

const NAMES =
  /^(mod|gcd|ln|log|min|div|det|adj|sin|PU|PR|ID|AD|TS|IP|SW|DS|OI|PI|ED|PIMD|OIMD|POMD|EM|CV|GF|Ch|Maj|ROTR|SHR|PRF|MAC|HMAC|[A-Z]{3,}|[A-Za-z]{4,}|pre|auth|tgs|bc|sig|pad|x[A-F\d]+)$/;
type Bit = { t: 'n' | 'i' | 'w' | 'o' | 'h'; s: string } | { t: '^' | '_' };
const lex = (s: string): Bit[] =>
  [...s.matchAll(/\{[0-9a-f]{2}\}|[a-f]\d(?!\w)|\d+(?:\.\d+)?[a-f]*|[A-Za-z]+|<<<|\S/g)].flatMap((m, k, all): Bit[] => {
    const v = m[0],
      before = all[k - 1]?.[0];
    if (/^\{[0-9a-f]{2}\}$/.test(v) && before !== '^' && before !== '_') return [{ t: 'h', s: v }];
    if (/^\{..\}$/.test(v)) return [{ t: 'o', s: '{' }, ...lex(v.slice(1, -1)), { t: 'o', s: '}' }];
    if (v === '^' || v === '_') return [{ t: v }];
    if (/^[a-f]?\d/.test(v)) return [{ t: 'n', s: v }];
    if (/^[A-Za-z]{2,}$/.test(v)) return NAMES.test(v) ? [{ t: 'w', s: v }] : [...v].map((s): Bit => ({ t: 'i', s }));
    return [/[A-Za-zα-ωφΣ]/.test(v) ? { t: 'i', s: v } : { t: 'o', s: v }];
  });

/** MathML for one formula, cut after operators so that long ones can wrap. `tail` is punctuation that must stay on its line. */
export function mathml(src: string, tail = ''): string {
  const q = lex(norm(src));
  let i = 0;
  const group = (): string => {
    // what follows ^ or _ : {…} or one item
    const b = q[i];
    if (!b) return '';
    if (b.t === 'o' && b.s === '{') {
      i++;
      let out = '';
      while (q[i] && !(q[i].t === 'o' && (q[i] as { s: string }).s === '}')) out += item();
      i++;
      return `<mrow>${out}</mrow>`;
    }
    return atom();
  };
  const atom = (): string => {
    const b = q[i++];
    if (!b || b.t === '^' || b.t === '_') return '';
    const s = esc((b as { s: string }).s);
    if (s === '√') return `<msqrt>${item()}</msqrt>`;
    if (b.t === 'n') return `<mn>${s}</mn>`;
    if (b.t === 'i') return `<mi>${s}</mi>`;
    if (b.t === 'h') return `<mtext>${s}</mtext>`;
    const next = q[i] as { s?: string } | undefined,
      prev = q[i - 2] as { s?: string } | undefined;
    if (b.t === 'w')
      return /^(mod|div)$/.test(s)
        ? `<mo form="infix" lspace="${prev?.s === '(' ? 0 : '.28em'}" rspace=".28em">${s}</mo>`
        : `<mi>${s}</mi>${/^(ln|log|det)$/.test(s) && next?.s !== '(' ? '<mspace width=".17em"></mspace>' : ''}`;
    if ('()[]{}|'.includes(s))
      return `<mo stretchy="false" form="${'([{'.includes(s) ? 'prefix' : 'postfix'}" lspace="${s === '(' && next?.s === 'mod' ? '.4em' : 0}" rspace="0">${s}</mo>`;
    if (s === ',') return '<mo separator="true">,</mo>';
    const p = q[i - 2] as { t: string; s?: string } | undefined,
      unary = '−±≤'.includes(s) && (!p || (p.t === 'o' && !')]}!'.includes(p.s!)));
    return unary
      ? `<mo form="prefix" lspace="0" rspace="0">${s}</mo>`
      : /^[/!.;:?′]$/.test(s)
        ? `<mo lspace="0" rspace="0">${s}</mo>`
        : `<mo form="infix">${s}</mo>`;
  };
  const item = (): string => {
    const base = atom();
    let sub = '',
      sup = '';
    while (q[i] && (q[i].t === '^' || q[i].t === '_')) {
      const k = q[i++].t;
      if (k === '^') sup = group();
      else sub = group();
    }
    return sub && sup
      ? `<msubsup>${base}${sub}${sup}</msubsup>`
      : sub
        ? `<msub>${base}${sub}</msub>`
        : sup
          ? `<msup>${base}${sup}</msup>`
          : base;
  };
  const long = src.length > 24;
  let out = '',
    part = '';
  while (i < q.length) {
    const b = q[i] as { t: string; s?: string };
    part += item();
    if (long && b.t === 'o' && /^[=≡≠≈+⊕∥·×,]$/.test(b.s!)) {
      out += `<math>${part}</math><wbr>`;
      part = '';
    }
  }
  return `${out}<math>${part}${tail && `<mtext class="tail">${esc(tail)}</mtext>`}</math>`;
}

const OP = /^(?:[=≡≠≈<>≤≥×·⊕∥+−*/∧∨]|\(?mod|<<<)$/,
  STRONG = /[\^=≡⊕∥√φσΣαλ]|\w_[\w{]|[A-Za-z)]\(.*[,)]/;
/** Exam notes are plain text. Finds the formulas in one: runs of operators and their operands. */
export function split(text: string): { math: boolean; s: string }[] {
  if (text.includes('‹'))
    return text
      .split(/‹|›/)
      .map((s, i) => ({ math: i % 2 === 1, s }))
      .filter((p) => p.s);
  const w = norm(text).split(' '),
    depth: number[] = [];
  let n = 0;
  for (const x of w) {
    depth.push(n);
    for (const c of x) n += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0;
  }
  const bare = (x: string) => x.replace(/[.,:;?]+$/, ''),
    op = (k: number) => k >= 0 && k < w.length && OP.test(w[k]);
  const is = w.map((x, k) => {
    const v = bare(x);
    if (/^[a-z]{3,}_|^[A-Za-z]+-[A-Za-z]|["“]/.test(v) || (/^[({[]*([a-z]{3,}|[A-Z][a-z]{2,})$/.test(v) && !/pad$|mod$/.test(v)))
      return false;
    if (OP.test(x)) return true;
    const ended = /[.:;]$/.test(w[k - 1] ?? '');
    return (
      /[\^≡⊕∥√φσΣαλ¬]|^…$|^\{[a-z]$|\w_[\w{]/.test(v) ||
      /^\(?−?[\d.,()/×]+[a-f]*\)?[!,]*$/.test(v) ||
      /^−?\(?[b-zB-HJ-Z]\)?$/.test(v) ||
      /^[([{]*(gcd|[A-Za-z]|GF|HMAC|MAC|Maj|Ch|PRF|det)\(/.test(v) ||
      (/^[([{−\dA-Za-z′,)\]}/!·]{1,6}$/.test(v) &&
        ((!ended && op(k - 1)) ||
          (!/[.:;,]$/.test(x) && op(k + 1)) ||
          (depth[k] > 0 && k > 0 && /[=,(]$/.test(w[k - 1]) && !/^[a-z]{3,}/.test(v))))
    );
  });
  const out: { math: boolean; s: string }[] = [],
    push = (math: boolean, s: string) => {
      const l = out.at(-1);
      if (l && l.math === math) l.s += s;
      else if (s) out.push({ math, s });
    };
  for (let k = 0; k < w.length;) {
    let e = k;
    while (e < w.length && is[e]) {
      e++;
      if (/[.:;]$/.test(w[e - 1])) break;
    }
    let a = k,
      b = e;
    while (a < b && (op(a) || (/^[\d,.]+$/.test(w[a]) && !op(a + 1)))) a++;
    while (b > a && (op(b - 1) || (/^[\d,.]+$/.test(bare(w[b - 1])) && !op(b - 2) && depth[b - 1] === 0))) b--;
    const raw = w.slice(a, b).join(' '),
      run = bare(raw);
    if (b > a && (STRONG.test(run) || (/ [×+−≤<>] /.test(run) && /\d|\b[a-z]\b/.test(run)) || /^[b-z]$/.test(run))) {
      push(
        false,
        w
          .slice(k, a)
          .map((x) => x + ' ')
          .join(''),
      );
      push(true, run);
      push(false, raw.slice(run.length) + (b < w.length ? ' ' : ''));
      k = b;
    } else {
      const to = Math.max(e, k + 1);
      push(false, w.slice(k, to).join(' ') + (to < w.length ? ' ' : ''));
      k = to;
    }
  }
  return out;
}

/** The same text with no notation, for labels and widths. */
export const plain = (s: string) => s.replace(/[‹›]/g, '');
/** Labels in pictures: raised and lowered characters as tspans, plus the width in characters. */
export function label(s: string, size: number): { html: string; wide: number } {
  const v = norm(s);
  if (/^[_^]|_$|[a-z]{3}_/.test(s) || !/[\w)][\^_]./.test(v)) return { html: esc(s), wide: [...s].length };
  let html = '',
    wide = 0,
    off = 0;
  for (const m of v.matchAll(/([\^_])(?:\{([^}]*)\}|(−?\d+|\w))|[^\^_]+|./g)) {
    const text = m[1] ? (m[2] ?? m[3]) : m[0],
      to = m[1] === '^' ? -size * 0.36 : m[1] ? size * 0.2 : 0;
    html += `<tspan${to === off ? '' : ` dy="${(to - off).toFixed(1)}"`}${m[1] ? ` font-size="${(size * 0.7).toFixed(1)}"` : ''}>${esc(text)}</tspan>`;
    wide += [...text].length * (m[1] ? 0.7 : 1);
    off = to;
  }
  return { html, wide };
}
