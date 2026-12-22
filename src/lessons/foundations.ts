import type { Lesson } from '../lesson.ts';
import { beat, packet, step, strip, type Cast, type Part } from '../engines.ts';
import { AMBER, BLUE, CORAL, INK, NAVY, TEAL, WHITE, arrow, block, clamp, ease, fit, flat, slab, tag, type Mat, type Spot } from '../props.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const bits = (v: number, n = 8) => v.toString(2).padStart(n, '0').split('');
const hx = (v: number) => v.toString(16).padStart(2, '0');
const G: Mat = ['#B7C7DB', '#DCE6F1', '#EEF3F9'];

/* ---------- bits ---------- */
const bx = (i: number) => (i - 3.5) * 68 + (i > 3 ? 8 : -8);
const BASE = () => slab(-320, -130, 640, 260), BCAM = fit(-320, -130, 640, 260, 60);
const switches = (v: number, t: number) => bits(v).map((b, i) => block([bx(i), 0], b, b === '1' ? AMBER : G, { w: 54, h: b === '1' ? 14 + 14 * ease(t, 0.2 + i * 0.1, 0.5) : 14, size: 30, data: `data-set="v=${v ^ (128 >> i)}"` })).join('');
export const BITS: Lesson = {
  id: 'bits', title: 'Bits, bytes and hex', start: { v: '83' },
  steps: [
    step('Place values', (s) => `A byte is 8 bits with weights ‹2^7› down to ‹2^0›. Click a bit to flip it: ${bits(Number(s.v)).map((b, i) => (b === '1' ? 128 >> i : 0)).filter(Boolean).join(' + ') || '0'} = ${s.v}.`, ['Place values: 128, 64, 32, 16, 8, 4, 2, 1.', 'The biggest byte is 1111 1111 = 255.'], 2.6, (t, s) => ({ cam: BCAM, art: range(8).map((i) => (t > 0.5 + i * 0.15 ? flat(bx(i), 48, 0, 24, String(128 >> i), bits(Number(s.v))[i] === '1' ? INK : '#9DB2D0') : '')).join('') + switches(Number(s.v), 9) + (t > 2 ? tag([0, 100, 0], `= ${s.v}`, { size: 26 }) : '') }), BASE),
    step('Hex notation', (s) => `Each half of the byte (a nibble) is one hex digit, so this byte is 0x${hx(Number(s.v))}. Every key, block and hash in this course is written in hex.`, ['One hex digit = 4 bits. Two hex digits = 1 byte.', 'a = 10, b = 11, c = 12, d = 13, e = 14, f = 15.', '128 bits = 16 bytes = 32 hex digits.'], 2.4, (t, s) => { const v = Number(s.v), u = ease(t, 0.8, 0.9); return { cam: BCAM, art: range(8).map((i) => flat(bx(i), 48, 0, 22, String([8, 4, 2, 1][i % 4]), '#7C8FAE')).join('') + switches(v, 9) + [v >> 4, v & 15].map((d, k) => (u ? block([k ? 110 : -110, 96, (1 - u) * 90], d.toString(16), TEAL, { w: 70, h: 26, d: 54 }) : '')).join('') }; }, BASE),
    step('A 16-byte block', 'Block ciphers work on fixed-size blocks. AES takes 16 bytes (128 bits) at a time, and DES takes 8 bytes (64 bits).', ['DES block: 64 bits. AES block: 128 bits.', 'Text becomes bytes first. In ASCII, A is 41 in hex and a is 61.'], 3, (t) => ({ cam: BCAM, art: [...'Meet me at noon!'].map((c, i) => { const u = ease(t, 0.2 + i * 0.1, 0.5), x = ((i % 8) - 3.5) * 62, y = i > 7 ? 50 : -30; return u ? block([x, y, (1 - u) * 80], t > 2.2 ? hx(c.charCodeAt(0)) : c === ' ' ? '_' : c, t > 2.2 ? AMBER : WHITE, { w: 52 }) : ''; }).join('') }), BASE),
  ],
};

/* ---------- xor ---------- */
const XM = 0b01001000, XK = 0b01101011;
const rows3 = (a: number, b: number, t: number, names: [string, string, string], mats: [Mat, Mat, Mat]) => {
  const k = Math.floor(clamp((t - 0.8) / 2.4) * 8 + 0.001), y = [-80, -10, 80];
  return strip(bits(a), 20, y[0], mats[0], { w: 46 }) + strip(bits(b), 20, y[1], mats[1], { w: 46 }) + strip(bits(a ^ b), 20, y[2], mats[2], { w: 46, show: (i) => i < k, glow: (i) => (i === k - 1 && k < 8 ? 1 : 0) }) + names.map((n, i) => tag([-255, y[i], 10], n, { size: 17 })).join('');
};
const XB = () => slab(-320, -140, 640, 280), XC = fit(-320, -140, 640, 280, 40);
export const XOR: Lesson = {
  id: 'xor', title: 'XOR',
  steps: [
    step('XOR truth table', 'XOR is addition mod 2: the output is 1 exactly when the inputs differ. It is linear and it is its own inverse.', ['0 ⊕ 0 = 0, 0 ⊕ 1 = 1, 1 ⊕ 0 = 1, 1 ⊕ 1 = 0.', 'It is also adding without carrying (addition mod 2).'], 3, (t) => ({ cam: XC, art: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => { const x = (i - 1.5) * 140, u = ease(t, 0.3 + i * 0.5, 0.6), gap = 34; return block([x - gap, -40], String(a), a ? AMBER : G, { w: 52 }) + block([x + gap, -40], String(b), b ? AMBER : G, { w: 52 }) + (u ? block([x, 50, (1 - u) * 70], String(a ^ b), a ^ b ? TEAL : G, { w: 60 }) : ''); }).join('') }), XB),
    step('Encrypt with XOR', 'Combine plaintext and key bit by bit: ‹C = M ⊕ K›. If K is random and used once, C on its own says nothing about M.', ['C = M ⊕ K.', '01001000 ⊕ 01101011 = 00100011. In hex: 48 ⊕ 6b = 23.'], 3.6, (t) => ({ cam: XC, art: rows3(XM, XK, t, ['Message', 'Key', 'C'], [WHITE, AMBER, CORAL]) }), XB),
    step('Decrypt with XOR', 'Apply the same key again: ‹C ⊕ K = M ⊕ K ⊕ K = M›. One circuit does both encryption and decryption.', ['C ⊕ K = M ⊕ K ⊕ K = M ⊕ 0 = M.', 'This is why XOR is in almost every cipher: the same step locks and unlocks.', 'Anything XOR itself is 0. Anything XOR 0 is unchanged.'], 3.6, (t) => ({ cam: XC, art: rows3(XM ^ XK, XK, t, ['C', 'Key', 'Message'], [CORAL, AMBER, WHITE]) }), XB),
    step('Key reuse breaks it', 'Encrypt two messages under one key and XOR the ciphertexts: ‹C_1 ⊕ C_2 = M_1 ⊕ M_2›. The key cancels, and the messages leak. This is the two-time pad attack.', ['C1 ⊕ C2 = M1 ⊕ M2. The key is gone.', 'This is why a one-time pad or stream cipher key must never repeat.'], 3.6, (t) => ({ cam: XC, art: rows3(XM ^ XK, 0b01000010 ^ XK, t, ['C1', 'C2', 'M1 ⊕ M2'], [CORAL, CORAL, TEAL]) }), XB),
  ],
};

/* ---------- primes ---------- */
const SC = 40, sx = (k: number): Spot => [((k - 1) % 10 - 4.5) * SC, (Math.floor((k - 1) / 10) - 4.5) * SC];
const PB = () => slab(-240, -240, 480, 480), PC = fit(-240, -240, 480, 480, 20);
const least = (k: number) => { for (let p = 2; p * p <= k; p++) if (k % p === 0) return p; return k; };
export const PRIMES: Lesson = {
  id: 'primes', title: 'Primes and factorisation',
  steps: [
    step('Sieve of Eratosthenes', 'Strike out the multiples of 2, 3, 5 and 7. Any composite ‹n ≤ 100› has a prime factor ‹≤ √n = 10›, so the 25 numbers left are the primes.', ['This is the sieve of Eratosthenes.', 'You only need to test divisors up to the square root: 7 is enough for 100.', 'It is far too slow for the huge primes in RSA, which use Miller-Rabin instead.'], 5.4, (t) => ({ cam: PC, art: range(100).map((i) => { const k = i + 1, p = least(k), prime = k > 1 && p === k, idx = [2, 3, 5, 7].indexOf(p), gone = k === 1 || (!prime && t > 0.7 + idx * 1.1 + (k / 100) * 0.9); return block(sx(k), gone ? '' : String(k), gone ? G : prime && t > 4.8 ? TEAL : WHITE, { w: 35, h: gone ? 2 : 12, size: 16 }); }).join('') }), PB),
    step('Unique factorisation', 'Every integer above 1 has exactly one prime factorisation: ‹60 = 2^2 × 3 × 5›. Multiplying is easy. No efficient classical algorithm is known for factoring, and RSA depends on that.', ['This is the fundamental theorem of arithmetic.', '60 = 2² × 3 × 5.', 'Multiplying primes is easy. Finding them again from the answer is hard for big numbers. RSA relies on that.'], 4.4, (t) => {
      const N: [string, number, number, number, Mat][] = [['60', 0, -150, 0.2, WHITE], ['6', -90, -50, 1, WHITE], ['10', 90, -50, 1, WHITE], ['2', -140, 70, 2.2, TEAL], ['3', -40, 70, 2.2, TEAL], ['2', 40, 70, 2.8, TEAL], ['5', 140, 70, 2.8, TEAL]], L = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      return { cam: PC, art: L.map(([a, b]) => arrow([N[a][1], N[a][2]], [lerp2(N[a][1], N[b][1]), lerp2(N[a][2], N[b][2])], ease(t, N[b][3] - 0.4, 0.5), '#8FA6C8', 4)).join('') + N.map(([s, x, y, at, m]) => { const u = ease(t, at, 0.4); return u ? block([x, y], s, m, { w: 54 * u }) : ''; }).join('') };
    }, PB),
    step('Coprime numbers', '8 and 15 have no common prime factor, so ‹gcd(8, 15) = 1›. Coprimality decides which numbers have inverses mod n, and which exponents e are legal in RSA.', ['gcd(8, 15) = 1, so they are relatively prime.', 'Neither number has to be prime itself.', 'RSA needs e relatively prime to φ(n).'], 2.8, (t) => ({ cam: PC, art: ['2', '2', '2'].map((s, i) => block([(i - 1) * 66 - 60, -90, (1 - ease(t, 0.3 + i * 0.2, 0.6)) * 90], s, AMBER, { w: 54 })).join('') + tag([-215, -90, 14], '8') + ['3', '5'].map((s, i) => block([(i - 1) * 66 - 60, 70, (1 - ease(t, 1.1 + i * 0.2, 0.6)) * 90], s, TEAL, { w: 54 })).join('') + tag([-215, 70, 14], '15') }), PB),
  ],
};
const lerp2 = (a: number, b: number) => a + (b - a) * 0.72;

/* ---------- packets ---------- */
const D: Part = ['d', 'Hello', WHITE, 120], TC: Part = ['t', 'TCP', TEAL, 80], IPH: Part = ['i', 'IP', BLUE, 70], EH: Part = ['e', 'Link', NAVY, 74];
const NET: Cast = { A: ['Your laptop', BLUE, -290, -40], R: ['Router', NAVY, -70, -150], Q: ['Router', NAVY, 40, 60], B: ['Web server', TEAL, 230, -40] };
export const PACKET: Lesson = {
  id: 'packet', title: 'How a packet travels',
  steps: [
    packet('Transport header', 'TCP adds a header with port numbers (which application) and sequence numbers (ordering and loss). TLS protects data just above this layer.', ['Transport layer: TCP or UDP. The label is called a header.', 'Port 443 is HTTPS, 80 is HTTP, 25 is e-mail (SMTP).', 'SSL and TLS sit just above TCP.'], [D], [TC, D]),
    packet('Network header', 'IP adds source and destination addresses. IP is best effort: it gives no confidentiality, integrity or proof of origin. IPsec adds those here.', ['Network layer: IP.', 'IP makes no promise about safety, order or delivery.', 'IPsec works at this layer.'], [TC, D], [IPH, TC, D]),
    packet('Link header', 'Ethernet or Wi-Fi adds a frame header for the next hop only. It is stripped and rebuilt at every router, while the IP header travels end to end.', ['Data link layer: Ethernet or Wi-Fi.', 'TCP/IP layers from the top: application, transport, internet, network access.'], [IPH, TC, D], [EH, IPH, TC, D]),
    beat(NET, 'Hop by hop forwarding', 'Each router reads the IP header and forwards the packet. Any router on the path can also read, modify, drop or forge it. That is the threat model for the rest of the course.', ['Packets can take different routes.', 'Eavesdropping, changing and faking packets are all possible. That is why we encrypt.'], { send: [['A', 'R', 'msg:Hello'], ['R', 'Q', 'msg:Hello'], ['Q', 'B', 'msg:Hello']] }),
  ],
};
