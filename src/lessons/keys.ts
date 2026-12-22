// Public keys and agreeing on a secret.
import { ground } from '../art.ts';
import { add, points, show, times, type Curve, type Pt } from '../curve.ts';
import type { Lesson, State } from '../lesson.ts';
import { beat, calc, match, pillars, step, type Cast } from '../engines.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE, block, clamp, ease, fit, iso, lerp, slab, tag, type Mat } from '../props.ts';
import { pow } from './rsa.ts';

const AB: Cast = { A: ['Alice', BLUE, -290, -60], B: ['Bob', TEAL, 215, -60] };
const ABE: Cast = { ...AB, E: ['Eve', CORAL, -40, -180] };

export const PUBLIC: Lesson = {
  id: 'public', title: 'Public key principles', start: { pick: '-' },
  steps: [
    beat(AB, 'Limits of symmetric keys', 'n users need ‹n(n − 1)/2› pairwise keys, each shared in advance. And because both sides hold the same key, neither can prove to a third party who wrote a message.', ['Secret key problem 1: key distribution. n people need n(n − 1)/2 keys.', 'Problem 2: no digital signature, because both sides hold the same key.'], { hold: { A: ['shared:Secret'] }, send: [['A', 'B', 'shared:Secret']] }),
    beat(AB, 'Key pairs', 'Each user generates a public key PU and a private key PR. Deriving PR from PU must be computationally infeasible.', ['Idea by Diffie and Hellman, 1976.', 'What one key encrypts, only the other can decrypt.', 'It must be infeasible to work out the private key from the public one.'], { hold: { B: ['private:Private'] }, send: [['B', 'A', 'key:Bob’s public']] }),
    beat(ABE, 'Confidentiality', 'Alice encrypts with Bob’s public key: ‹C = E(PU_b, M)›. Only ‹PR_b› decrypts it. Eve knows ‹PU_b›, and that does not help her.', ['Secrecy: C = E(PUb, M), M = D(PRb, C).', 'Anyone can send, only Bob can read.'], { hold: { A: ['key:Bob’s public'], B: ['private:Private'], E: ['key:Bob’s public'] }, send: [['A', 'B', 'lock:For Bob']] }),
    beat(AB, 'Authentication', 'Alice applies her private key: ‹C = E(PR_a, M)›. Anyone can open it with ‹PU_a›, and only Alice could have made it. This gives no confidentiality.', ['Authentication: C = E(PRa, M), M = D(PUa, C).', 'This is the idea behind digital signatures. It gives no secrecy.'], { hold: { A: ['private:Private'], B: ['key:Alice’s public'] }, send: [['A', 'B', 'doc:Signed by Alice']] }),
    beat(AB, 'Both together', '‹Z = E(PU_b, E(PR_a, M))› gives authentication and confidentiality, at the cost of four public-key operations.', ['Z = E(PUb, E(PRa, M)).', 'It takes four slow operations, so in practice only a small hash and a small key are handled this way.'], { hold: { A: ['private:Alice’s private', 'key:Bob’s public'], B: ['private:Bob’s private', 'key:Alice’s public'] }, send: [['A', 'B', 'lock:Signed, encrypted']] }),
    pillars('Three uses', 'Public-key operations are far slower than AES, so real systems use them for small values only. Click each use.', ['RSA and elliptic curves can do all three. Diffie-Hellman only exchanges keys. DSS only signs.', 'It needs a trapdoor one-way function: easy forwards, hard backwards, easy backwards if you know the secret.', 'Public-key encryption is not inherently more secure than symmetric encryption. Both depend on key length and the work to break them.'], [
      { name: 'Encrypt', text: 'the sender encrypts with the receiver’s public key.', mat: BLUE, tall: 90 }, { name: 'Sign', text: 'the sender signs with their own private key.', mat: CORAL, tall: 90 }, { name: 'Key exchange', text: 'the two sides establish a session key.', mat: AMBER, tall: 90 }]),
  ],
};

const PA: Cast = { ...AB, D: ['Authority', NAVY, -40, -185] };
export const KEYMGMT: Lesson = {
  id: 'keymgmt', title: 'Key management',
  steps: [
    beat(ABE, 'Public announcement', 'Bob publishes his key openly. Nothing ties the key to Bob, so Eve can publish her own key under his name.', ['Way 1: public announcement.', 'Weakness: anyone can forge one.'], { send: [['B', 'A', 'key:Bob’s key'], ['E', 'A', 'red:"I am Bob, use this"']] }),
    beat(PA, 'Public directory', 'A trusted authority keeps a table of names and public keys, with registration in person or over an authenticated channel. The directory becomes a single point of failure.', ['Way 2: publicly available directory of name and public key pairs.', 'Weakness: if someone steals the directory’s private key, they can fake every entry.'], { send: [['B', 'D', 'key:Bob’s key'], ['A', 'D', 'msg:Bob’s key?'], ['D', 'A', 'key:Bob’s key']] }),
    beat(PA, 'Public-key authority', 'The authority signs each reply, and a time stamp proves it is fresh. It is secure, but every new contact needs an online request, so it is a bottleneck.', ['Way 3: public-key authority. Seven messages in total.', '1. A asks, with a time. 2. Authority to A: ‹E(PR_{auth}, [PU_b, request, T_1])›. 3. A to B: ‹E(PU_b, [ID_A, N_1])›.', '4 and 5. B gets A’s key the same way. 6 and 7. Nonces N1 and N2 prove both are present.'], { send: [['A', 'D', 'msg:Bob’s key? 9:00'], ['D', 'A', 'doc:Signed: Bob’s key, 9:00'], ['A', 'B', 'lock:Alice, N1']] }),
    beat(PA, 'Public-key certificates', 'The authority signs a statement that ties an identity to a public key, once. Anyone with ‹PU_{auth}› can verify it offline. X.509 uses this model.', ['Certificate for A: C_A = E(PRauth, [T, IDA, PUa]).', 'Anyone can read and check it. Only the authority can make it. It has an end date.', 'X.509 is the standard format.'], { send: [['B', 'D', 'key:Bob’s key'], ['D', 'B', 'doc:Certificate'], ['B', 'A', 'doc:Certificate']] }),
    beat(ABE, 'Simple secret key distribution', 'Alice sends ‹PU_a›, and Bob replies with a session key encrypted under it. An active attacker can substitute her own public key and read everything.', ['Simple secret key distribution (Merkle).', 'Open to a man-in-the-middle attack.'], { hold: { A: ['private:Private'] }, send: [['A', 'B', 'key:Alice’s public'], ['B', 'A', 'lock:Session key inside']] }),
    beat(AB, 'Distribution with authentication', 'With authentic public keys, nonces ‹N_1› and ‹N_2› prove both parties are live. Alice then sends the session key, signed and encrypted.', ['1. E(PUb, [N1, IDA]). 2. E(PUa, [N1, N2]). 3. E(PUb, N2). 4. E(PUb, E(PRa, Ks)).', 'It gives secrecy and authentication. (Needham and Schroeder.)'], { hold: { A: ['key:Bob’s public'], B: ['key:Alice’s public'] }, send: [['A', 'B', 'lock:Alice, N1'], ['B', 'A', 'lock:N1, N2'], ['A', 'B', 'lock:N2'], ['A', 'B', 'lock:Session key']] }),
  ],
};

/* ---------- Diffie-Hellman ---------- */
export const dh = (s: State) => { const q = 353, g = 3, a = +s.a, b = +s.b, ya = pow(g, a, q), yb = pow(g, b, q); return { q, g, a, b, ya, yb, k: pow(yb, a, q), k2: pow(ya, b, q) }; };
const M = [47, 101];
export const DH: Lesson = {
  id: 'dh', title: 'Diffie-Hellman', start: { a: '97', b: '233' }, inputs: [{ name: 'a', label: 'X_A', options: () => ['97', '12', '45', '150'].map((v) => [v, v]) }, { name: 'b', label: 'X_B', options: () => ['233', '8', '71', '200'].map((v) => [v, v]) }],
  steps: [
    beat(ABE, 'Public parameters', 'Alice and Bob agree openly on a prime ‹q = 353› and a primitive root ‹α = 3›. Eve sees both.', ['q = 353 is a prime. α = 3 is a primitive root of q.', 'Both numbers are public.'], { send: [['A', 'B', 'num:353 and 3'], ['A', 'E', 'num:353 and 3']] }),
    beat(ABE, 'Private values', (s) => `Alice picks a random ‹X_A = ${s.a}› and Bob picks ‹X_B = ${s.b}›. Neither value is ever transmitted.`, ['Private values: XA < q and XB < q.'], { also: (t, s) => [s.a, s.b].map((v, i) => { const [x, y] = ground(i ? 201 : -304, 12), u = ease(t, 0.5 + i * 0.5, 0.6); return u ? block([x, y, (1 - u) * 60], v, CORAL, { w: 64, h: 30, size: 28 }) : ''; }).join('') }),
    calc('Public values', (s) => `‹Y_A = 3^${s.a} mod 353 = ${dh(s).ya}› and ‹Y_B = 3^${s.b} mod 353 = ${dh(s).yb}›. Recovering an exponent from these is the discrete log problem.`, ['YA = α^XA mod q. YB = α^XB mod q.'], (s) => { const d = dh(s); return [['X_A', s.a, 'given'], [`3^${s.a} mod 353`, String(d.ya), 'answer'], ['X_B', s.b, 'given'], [`3^${s.b} mod 353`, String(d.yb), 'answer']]; }),
    beat(ABE, 'Exchange', 'They send ‹Y_A› and ‹Y_B› in the clear. Eve now knows q, ‹α›, ‹Y_A› and ‹Y_B›, but computing the shared key from those is believed to be infeasible.', (s) => [`YA = ${dh(s).ya} and YB = ${dh(s).yb} are public.`, 'Eve would need XA or XB, and that means solving a discrete log.'], { send: [['A', 'B', 'num:Alice’s value'], ['B', 'A', 'num:Bob’s value'], ['A', 'E', 'num:Both values']] }),
    match('The shared key', (s) => `Each side raises the received value to its own exponent. ‹Y_B^{X_A} = Y_A^{X_B} = α^{X_A X_B} mod q›, so both get ‹K = ${dh(s).k}›.`, (s) => { const d = dh(s); return [`Alice: YB^XA = ${d.yb}^${d.a} mod 353 = ${d.k}.`, `Bob: YA^XB = ${d.ya}^${d.b} mod 353 = ${d.k2}.`, 'Why: (α^XB)^XA = α^(XA·XB) = (α^XA)^XB.']; }, (s) => { const d = dh(s); return [[`Alice: ${d.yb}^${d.a}`, String(d.k)], [`Bob: ${d.ya}^${d.b}`, String(d.k2)]]; }),
    beat(ABE, 'Man in the middle', 'The exchange is not authenticated. Eve intercepts both public values and substitutes her own, so she shares one key with Alice and another with Bob.', ['Man-in-the-middle attack. Eve has two keys: K1 with Bob, K2 with Alice.', 'She opens, reads, re-locks and passes on every message.', `Example: Eve picks ${M[0]} and ${M[1]} as her own secrets.`], { send: [['A', 'E', 'num:Alice’s value'], ['E', 'B', 'red:Eve’s value'], ['B', 'E', 'num:Bob’s value'], ['E', 'A', 'red:Eve’s value']] }),
    beat(AB, 'Authenticated Diffie-Hellman', 'Signing the public values defeats the attack, because Eve cannot forge the signatures. TLS 1.3 and IKE both do this.', ['Diffie-Hellman gives no authentication by itself.', 'Cure: digital signatures and public-key certificates.'], { send: [['A', 'B', 'doc:Alice’s value, signed'], ['B', 'A', 'doc:Bob’s value, signed']] }),
  ],
};

/* ---------- elliptic curves ---------- */
const PLOT = () => slab(-260, -210, 520, 420), PC = fit(-260, -210, 520, 420, 20);
const px = (x: number, y: number): [number, number] => [(x - 1.1) * 90, -y * 30];
const half = (s: number) => { const o: number[][] = []; for (let x = -1.3247; x <= 3.4; x += 0.02) o.push(px(x, s * Math.sqrt(Math.max(0, x ** 3 - x + 1)))); return o; };
const ink = (pts: number[][], c: string, w = 3, u = 1) => `<path d="M${pts.slice(0, Math.max(2, Math.ceil(pts.length * u))).map((q) => iso(q[0], q[1], 0).map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const AXES = ink([px(-1.6, 0), px(3.7, 0)], '#9DB2D0', 2) + ink([px(0, -6.4), px(0, 6.4)], '#9DB2D0', 2);
const CURVE = ink([...half(-1)].reverse().concat(half(1)), '#2D63E8', 5);
const dot = (x: number, y: number, l: string, m: Mat, u = 1) => (u ? block([...px(x, y), (1 - u) * 70], '', m, { w: 20, h: 14 }) + (u === 1 && l ? tag([px(x, y)[0] + 34, px(x, y)[1] - 14, 14], l, { size: 17 }) : '') : '');
const E23: Curve = { a: 1, b: 1, p: 23 }, E23P = points(E23), G23: Pt = [3, 10], g23 = (v: number) => (v - 11) * 17;
const field = (lit: (p: [number, number]) => Mat | null) => E23P.map((p) => { const m = lit(p); return block([g23(p[0]), -g23(p[1])], '', m ?? BLUE, { w: 14, h: m ? 22 : 8 }); }).join('');
const F23 = () => slab(-225, -225, 450, 450) + Array.from({ length: 23 }, (_, i) => ink([[g23(i), g23(0)], [g23(i), g23(22)]], '#CBD8E9', 1) + ink([[g23(0), g23(i)], [g23(22), g23(i)]], '#CBD8E9', 1)).join(''), C23 = fit(-225, -225, 450, 450, 20);
export const EC: Lesson = {
  id: 'ec', title: 'Elliptic curves', start: { k: '5' }, inputs: [{ name: 'k', label: 'Multiply by', options: () => ['2', '3', '5', '8', '13', '27'].map((v) => [v, v]) }],
  steps: [
    step('The curve', 'An elliptic curve is the set of points on ‹y^2 = x^3 + ax + b›, plus a point at infinity O. It is symmetric about the x-axis. We will define addition on its points.', ['General form: y² = x³ + ax + b. Shown: y² = x³ − x + 1.', 'We need 4a³ + 27b² ≠ 0, so the curve has no sharp point or crossing.', 'An extra point O, "at infinity", plays the part of zero.'], 2.4, (t) => ({ cam: PC, art: AXES + ink([...half(-1)].reverse().concat(half(1)), '#2D63E8', 5, ease(t, 0.3, 1.8)) }), PLOT),
    step('Point addition', 'The line through P and Q meets the curve at a third point. Reflect that in the x-axis to get ‹P + Q›. With this operation the points form an abelian group with identity O.', ['Here (0, −1) + (1, 1) = (3, −5).', 'Slope λ = (yQ − yP)/(xQ − xP). xR = λ² − xP − xQ. yR = λ(xP − xR) − yP.', 'P + (−P) = O, because that line is straight up and never hits again.'], 4, (t) => { const u = ease(t, 0.9, 1), v = ease(t, 2.4, 0.9); return { cam: PC, art: AXES + CURVE + ink([px(-0.4, -1.8), px(lerp(-0.4, 3.25, u), lerp(-1.8, 5.5, u))], '#FFB62E', 4) + (v ? ink([px(3, 5), px(3, lerp(5, -5, v))], '#FF7A63', 4) : '') + dot(0, -1, 'P', AMBER, ease(t, 0.1, 0.5)) + dot(1, 1, 'Q', AMBER, ease(t, 0.4, 0.5)) + (u === 1 ? dot(3, 5, '', WHITE) : '') + (v === 1 ? dot(3, -5, 'P + Q', TEAL) : '') }; }, PLOT),
    step('Point doubling', 'For ‹P + P›, use the tangent at P, then reflect. Double-and-add computes kP in ‹O(log k)› steps, just as square-and-multiply does for powers.', ['Here 2 × (1, 1) = (−1, 1).', 'Slope ‹λ = (3x^2 + a)/2y›. Then the same formulas.', 'Multiplying: 5P = P + P + P + P + P. Doubling makes it fast.'], 3.6, (t) => { const u = ease(t, 0.6, 1), v = ease(t, 2, 0.8); return { cam: PC, art: AXES + CURVE + ink([px(2.4, 2.4), px(lerp(2.4, -1.5, u), lerp(2.4, -1.5, u))], '#FFB62E', 4) + (v ? ink([px(-1, -1), px(-1, lerp(-1, 1, v))], '#FF7A63', 4) : '') + dot(1, 1, 'P', AMBER) + (u === 1 ? dot(-1, -1, '', WHITE) : '') + (v === 1 ? dot(-1, 1, '2P', TEAL) : '') }; }, PLOT),
    step('Curves over ‹Z_p›', 'Cryptography uses the same equation mod p, so results are exact. ‹E_23(1, 1)› has 27 affine points plus O. The addition formulas are unchanged.', ['E23(1, 1): y² = x³ + x + 1 mod 23. It has 27 points plus O, so 28 in all.', 'Number of points N lies between p + 1 − 2√p and p + 1 + 2√p (Hasse).', 'E.g. (3, 10) + (9, 7) = (17, 20), and 2 × (3, 10) = (7, 12).'], 2.6, (t) => ({ cam: C23, art: E23P.map((p, i) => (t > 0.3 + i * 0.07 ? block([g23(p[0]), -g23(p[1])], '', BLUE, { w: 14, h: 10 }) : '')).join('') }), F23),
    step('The elliptic curve discrete log', (s) => `Start from ‹P = (3, 10)›. Then ‹${s.k}P = ${show(times(+s.k, G23, E23))}›. Computing kP is fast. Finding k from P and kP is the ECDLP, with no known efficient classical algorithm.`, (s) => [`${s.k} × (3, 10) = ${show(times(+s.k, G23, E23))} mod 23.`, 'Given ‹P› and ‹kP›, finding ‹k› is the elliptic curve discrete log problem. No fast way is known.', '28 × (3, 10) = O, then it starts again.'], 4, (t, s) => { const n = +s.k, path = Array.from({ length: n }, (_, i) => times(i + 1, G23, E23)!), u = clamp((t - 0.4) / 3) * (n - 1), i = Math.floor(u), at = path[i]; return { cam: C23, art: field((p) => (p[0] === at[0] && p[1] === at[1] ? (i === n - 1 ? TEAL : AMBER) : null)) + ink([...path.slice(0, i + 1), ...(i < n - 1 ? [[lerp(at[0], path[i + 1][0], u - i), lerp(at[1], path[i + 1][1], u - i)]] : [at])].map((q) => [g23(q[0]), -g23(q[1])]), '#FFB62E', 3) + tag([g23(at[0]), -g23(at[1]) - 26, 30], `${i + 1}P ${show(at)}`, { size: 18 }) }; }, F23),
    pillars('Comparable key sizes', 'The best general attack on ECDLP takes about ‹√n› steps, while sub-exponential algorithms exist for factoring. So ECC needs much shorter keys. Click each size.', ['ECC 256 bits matches RSA 3072 bits and AES 128 bits.', 'Smaller keys mean less computing, power and memory. Good for phones and smart cards.', 'Curves over GF(2^m) are used too: y² + xy = x³ + ax² + b.'], [
      { name: 'ECC 224', text: 'as strong as RSA with 2048 bits, or a 112-bit secret key.', mat: TEAL, tall: 20 }, { name: 'RSA 2048', text: 'the same strength as a 224-bit curve.', mat: CORAL, tall: 80 }, { name: 'ECC 256', text: 'as strong as RSA with 3072 bits, or a 128-bit secret key.', mat: TEAL, tall: 24 }, { name: 'RSA 3072', text: 'the same strength as a 256-bit curve.', mat: CORAL, tall: 120 }], 'size'),
  ],
};

const EH: Curve = { a: 0, b: -4, p: 211 }, G2: Pt = [2, 2];
export const ecdh = (a: number, b: number) => { const pa = times(a, G2, EH), pb = times(b, G2, EH); return { pa, pb, k1: times(a, pb, EH), k2: times(b, pa, EH) }; };
const D0 = ecdh(121, 203);
export const ECDH: Lesson = {
  id: 'ecdh', title: 'Diffie-Hellman on a curve',
  steps: [
    beat(AB, 'Domain parameters', 'The protocol is Diffie-Hellman with a different group. Both sides agree on the curve ‹E_211(0, −4)› and a base point ‹G = (2, 2)› of order n.', ['Public: curve E211(0, −4), y² = x³ − 4 mod 211, and G = (2, 2).', 'The order n of G is the smallest n with nG = O. Here n = 241.', 'Some notes print ‹240G = O›. That is a slip: ‹240G = (2, 209) = −G›, so ‹241G = O›.'], { send: [['A', 'B', 'num:Curve and G = (2, 2)']] }),
    calc('Key generation', 'Alice picks ‹n_A = 121› and computes ‹P_A = n_A G›. Bob picks ‹n_B = 203› and computes ‹P_B = n_B G›. The points are public.', [`PA = 121 × G = ${show(D0.pa)}.`, `PB = 203 × G = ${show(D0.pb)}.`, 'Private keys must be less than n.'], () => [['n_A', '121', 'given'], ['121 × G', show(D0.pa), 'answer'], ['n_B', '203', 'given'], ['203 × G', show(D0.pb), 'answer']], [200, 170]),
    beat(ABE, 'Exchange', 'They exchange ‹P_A› and ‹P_B›. Eve would have to solve the ECDLP to recover ‹n_A› or ‹n_B›.', ['Going back from ‹kG› to ‹k› is the elliptic curve discrete log problem.'], { send: [['A', 'B', 'num:(115, 48)'], ['B', 'A', 'num:(130, 203)'], ['A', 'E', 'num:Both points']] }),
    match('The shared point', `‹K = n_A P_B = n_B P_A = n_A n_B G›. Both sides reach ${show(D0.k1)}. In practice the x-coordinate goes into a key derivation function.`, ['K = nA × PB = nB × PA.', `121 × (130, 203) = 203 × (115, 48) = ${show(D0.k1)}.`, 'The x coordinate alone can be used as the key.'], () => [['121 × Bob’s point', show(D0.k1)], ['203 × Alice’s point', show(D0.k2)]]),
  ],
};

const EL: Curve = { a: 0, b: -4, p: 257 }, Pm: Pt = [112, 26];
export const elgamal = () => { const PB = times(101, G2, EL), c1 = times(41, G2, EL), mask = times(41, PB, EL), c2 = add(Pm, mask, EL), m2 = times(101, c1, EL), back = add(c2, m2 && [m2[0], (EL.p - m2[1]) % EL.p], EL); return { PB, c1, mask, c2, m2, back }; };
const L0 = elgamal();
export const ECEL: Lesson = {
  id: 'ecelgamal', title: 'ElGamal on a curve',
  steps: [
    beat(AB, 'Bob’s key pair', `Bob’s private key is ‹n_B = 101›. His public key is ‹P_B = n_B G = ${show(L0.PB)}› on ‹E_257(0, −4)›.`, ['Curve E257(0, −4), G = (2, 2).', `PB = 101 × G = ${show(L0.PB)}.`], { hold: { B: ['private:n_B = 101'] }, send: [['B', 'A', 'key:P_B']] }),
    calc('Encryption', 'The message is encoded as a point ‹P_m›. Alice picks a random ‹k = 41› and uses ‹kP_B› as a one-time mask: ‹C_m = {kG, P_m + kP_B}›.', ['Cm = {kG, Pm + kPB}. Two points are sent for each message point.', 'k must be random and new every time.', 'Turning a message into a point is called encoding.'], () => [['P_m', show(Pm), 'given'], ['41 × G', show(L0.c1), 'answer'], ['kP_B', show(L0.mask), ''], ['P_m + kP_B', show(L0.c2), 'answer']], [190, 180]),
    beat(ABE, 'The ciphertext is two points', 'Alice sends kG and the masked point. Without k or ‹n_B›, Eve cannot compute the mask ‹kP_B›.', ['First point: ‹kG›. Second point: ‹P_m + kP_B›.', 'Eve would have to find ‹k› from ‹kG›.'], { send: [['A', 'B', `num:kG = ${show(L0.c1)}`], ['A', 'B', `lock:${show(L0.c2)}`]] }),
    calc('Decryption', 'Bob computes ‹n_B(kG) = kP_B› and subtracts it: ‹P_m + kP_B − n_B(kG) = P_m›.', ['Pm + kPB − nB(kG) = Pm + k(nB·G) − nB(kG) = Pm.', 'Subtracting a point means adding its mirror image.'], () => [['kG', show(L0.c1), 'given'], ['n_B(kG)', show(L0.m2), ''], ['C_m, 2nd point', show(L0.c2), 'given'], ['P_m', show(L0.back), 'answer']], [220, 180]),
  ],
};
