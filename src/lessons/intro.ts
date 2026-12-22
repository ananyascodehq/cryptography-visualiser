import type { Lesson } from '../lesson.ts';
import { beat, flowStep, pillars, step, boardFloor, look, type Cast, type Flow } from '../engines.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE, ease, fit, slab, stack, tag, block, type Spot } from '../props.ts';

const P: Cast = { A: ['Alice', BLUE, -290, -60], B: ['Bob', TEAL, 215, -60], E: ['Eve', CORAL, -40, 40] };
export const ATTACKS: Lesson = {
  id: 'attacks', title: 'Attacks',
  steps: [
    beat(P, 'Release of message contents', 'Eve reads the traffic between Alice and Bob without changing it. This is a passive attack, so neither side sees any sign of it.', ['Passive attack 1: release of message contents.', 'Passive attacks are hard to detect, so we prevent them. The cure is encryption.'], { send: [['A', 'B', 'msg:Pay 100'], ['A', 'E', 'bad:Copy: Pay 100']] }),
    beat(P, 'Traffic analysis', 'The contents are now encrypted. Eve still learns who talks to whom, when, how often and how much. Encryption alone does not hide that metadata.', ['Passive attack 2: traffic analysis.', 'Encryption hides the contents but not the pattern.'], { send: [['A', 'B', 'lock:'], ['A', 'B', 'lock:'], ['A', 'E', 'num:2 messages, 9 pm']] }),
    beat(P, 'Masquerade', 'Eve sends a message claiming to be Alice. Without authentication, Bob cannot tell. This is the first active attack.', ['Active attack 1: masquerade.', 'Active attacks are hard to prevent, so we detect them and recover.', 'The cure is authentication.'], { send: [['E', 'B', 'bad:Pay Eve. From Alice']], dim: ['A'] }),
    beat(P, 'Replay', 'Eve captures a valid message and sends it again. Its MAC or signature still verifies, so Bob needs proof of freshness as well: a nonce, time stamp or sequence number.', ['Active attack 2: replay.', 'The cure: a sequence number, a time stamp, or a random number used once (a nonce).'], { send: [['A', 'B', 'msg:Pay 100'], ['A', 'E', 'bad:Copy'], ['E', 'B', 'bad:Pay 100, again']] }),
    beat(P, 'Modification of messages', 'Eve intercepts a message, alters, delays or reorders it, then forwards it. An integrity check has to detect this.', ['Active attack 3: modification of messages.', 'The cure: a hash, a MAC or a signature.'], { send: [['A', 'E', 'msg:Pay Bob 100'], ['E', 'B', 'bad:Pay Eve 100']] }),
    beat(P, 'Denial of service', 'Eve exhausts Bob’s bandwidth, memory or CPU so real requests fail. Cryptography cannot prevent this one by itself.', ['Active attack 4: denial of service.', 'Passive: contents, traffic analysis. Active: masquerade, replay, modification, denial of service. This is a very common exam question.'], { send: [['E', 'B', 'bad:Junk'], ['E', 'B', 'bad:Junk'], ['E', 'B', 'bad:Junk']], dim: ['A'] }),
  ],
};

export const OSI: Lesson = {
  id: 'osi', title: 'OSI security architecture', start: { a: '-', b: '-', c: '-' },
  steps: [
    pillars('Attack, mechanism, service', 'ITU-T X.800 organises security around three terms. Click each one for its definition.', ['X.800 is the ITU security architecture for OSI.', 'Remember the order: attack, mechanism, service.', 'A threat is a potential violation of security. An attack is a deliberate attempt to carry one out.'], [
      { name: 'Attack', text: 'any action that compromises the security of information.', mat: CORAL }, { name: 'Mechanism', text: 'a process designed to detect, prevent or recover from an attack.', mat: AMBER }, { name: 'Service', text: 'a service that counters attacks, built from one or more mechanisms.', mat: TEAL }], 'a'),
    pillars('Security services', 'A service is a property the system promises. X.800 defines five categories. Click each one.', ['X.800 has 5 categories and 14 specific services.', 'Availability is treated as a property linked to several services.', 'CIA means confidentiality, integrity and availability.'], [
      { name: 'Authentication', text: 'peer entity authentication and data origin authentication.', mat: BLUE }, { name: 'Access control', text: 'prevents unauthorised use of a resource.', mat: BLUE }, { name: 'Confidentiality', text: 'protects data from unauthorised disclosure: connection, connectionless, selective-field and traffic-flow.', mat: BLUE }, { name: 'Integrity', text: 'data is received exactly as sent: no modification, insertion, deletion or replay.', mat: BLUE }, { name: 'Nonrepudiation', text: 'proof of origin and proof of delivery, so neither party can deny taking part.', mat: BLUE }], 'b'),
    pillars('Security mechanisms', 'A mechanism is a technique that implements a service. Click each one.', ['Specific mechanisms: encipherment, digital signature, access control, data integrity, authentication exchange, traffic padding, routing control, notarization.', 'Pervasive mechanisms: trusted functionality, security label, event detection, audit trail, recovery.'], [
      { name: 'Encipherment', text: 'transform data into unintelligible form with an algorithm and a key.', mat: AMBER }, { name: 'Digital signature', text: 'data appended to a unit that proves its source and integrity.', mat: AMBER }, { name: 'Traffic padding', text: 'insert bits into gaps in the stream to frustrate traffic analysis.', mat: AMBER }, { name: 'Routing control', text: 'select physically secure routes, and change route when a breach is suspected.', mat: AMBER }, { name: 'Notarization', text: 'use a trusted third party to assure properties of the exchange.', mat: AMBER }], 'c'),
    step('Services against mechanisms', 'Read along a row to see which mechanisms can provide that service. An amber cell means the mechanism contributes.', ['Encipherment supports most services.', 'A digital signature gives authentication, integrity and nonrepudiation.', 'Encryption alone does not give nonrepudiation, because both sides share the key.'], 3.4, (t) => ({
      ...look([['', 'Encipher', 'Sign', 'Pad', 'Route'], ['Authentication', '●', '●', '', ''], ['Confidentiality', '●', '', '', '●'], ['Traffic flow', '●', '', '●', '●'], ['Integrity', '●', '●', '', ''], ['Nonrepudiation', '', '●', '', '']], { w: [170, 90, 70, 60, 70], h: 32, size: 16, show: (r, c) => t > 0.2 + r * 0.45 + c * 0.05, hi: (r, c) => (r && c && [[1, 1, 0, 0], [1, 0, 0, 1], [1, 0, 1, 1], [1, 1, 0, 0], [0, 1, 0, 0]][r - 1][c - 1] ? AMBER : null) }),
    }), boardFloor),
  ],
};

const T: Cast = { A: ['Alice', BLUE, -290, -40], B: ['Bob', TEAL, 215, -40], T: ['Trusted third party', NAVY, -40, -170], E: ['Eve', CORAL, -40, 60] };
export const NETMODEL: Lesson = {
  id: 'netmodel', title: 'The network security model',
  steps: [
    beat(T, 'Distribute the secret', 'A trusted third party gives both principals a shared secret and keeps it from the opponent. Key distribution is often the hardest part of a real system.', ['The trusted third party may hand out keys or settle arguments.'], { send: [['T', 'A', 'shared:Secret key'], ['T', 'B', 'shared:Secret key']] }),
    beat(T, 'Transform the message', 'Alice applies a security-related transformation keyed with the secret. The opponent on the channel sees only the result.', ['Every security technique has two parts: a transformation of the message, and a secret shared by the two sides.'], { hold: { A: ['shared:Secret key'], B: ['shared:Secret key'] }, send: [['A', 'B', 'lock:Ciphertext'], ['A', 'E', 'lock:Ciphertext']], dim: ['T'] }),
    beat(T, 'Reverse the transformation', 'Bob inverts the transformation with the same secret. Every protocol in Units 2 to 5 is a version of this picture.', ['Four tasks for any design:', '1. Design the algorithm.', '2. Generate the secret.', '3. Find a way to share the secret.', '4. Choose a protocol that uses both.'], { hold: { A: ['shared:Secret key'], B: ['shared:Secret key', 'msg:Meet at noon'], E: ['lock:Ciphertext'] }, dim: ['T'] }),
    step('Network access security', 'Some threats target the system, not the message. A gatekeeper (login, firewall) controls entry, and internal monitoring catches what gets past it.', ['This is the network access security model.', 'Gatekeeper: passwords, screening for worms and viruses.', 'Second line of defence: internal controls that monitor activity.'], 3.6, (t) => {
      const u = ease(t, 0.5, 1.1), v = ease(t, 2, 1), at: [Spot, string][] = [];
      for (let i = -3; i <= 3; i++) if (i) at.push([[0, i * 46], block([0, i * 46], '', WHITE, { w: 44, h: 60 })]);
      at.push([[-10, 0], block([0, 0, u * 0], '', AMBER, { w: 20, d: 40, h: 60 - v * 56 })]);
      at.push([[150, -40], block([150, -40], 'Data', TEAL, { w: 80 })], [[150, 70], block([150, 70], 'Files', TEAL, { w: 80 })]);
      at.push([[-230 + u * 130 + v * 160, 0], block([-230 + u * 130 + v * 160, 0], 'User', BLUE, { w: 56 })], [[-120, 110], block([-230 + u * 120, 110], 'Worm', CORAL, { w: 56 })]);
      return { cam: fit(-280, -180, 520, 360, 40), art: stack(at) + tag([0, -20, 130], v > 0.1 ? 'Authenticated' : 'Gatekeeper') };
    }, () => slab(-280, -180, 520, 360)),
  ],
};

const F: Flow = { nodes: { p: [-280, 0, 'Plaintext', WHITE], e: [-110, 0, 'Encrypt'], k: [-110, -120, 'Key', AMBER, 80], c: [40, 0, 'Channel', TEAL], d: [190, 0, 'Decrypt'], k2: [190, -120, 'Key', AMBER, 80], o: [350, 0, 'Plaintext', WHITE] }, edges: [['p', 'e'], ['k', 'e'], ['e', 'c'], ['c', 'd'], ['k2', 'd'], ['d', 'o']] };
export const SYMMETRIC: Lesson = {
  id: 'symmetric', title: 'The symmetric cipher model',
  steps: [
    flowStep('Five components', 'Plaintext, encryption algorithm, secret key, ciphertext, decryption algorithm. By Kerckhoffs’s principle everything except the key is assumed public.', ['Five parts: plaintext, encryption algorithm, secret key, ciphertext, decryption algorithm.', 'C = E(K, P) and P = D(K, C).', 'The algorithm is public. Only the key is secret (Kerckhoffs’s principle).'], F, [{ path: ['k', 'e'], labels: ['k'], mat: AMBER }, { path: ['p', 'e', 'c', 'd', 'o'], labels: ['HELLO', 'HELLO', 'KHOOR', 'KHOOR', 'HELLO'], mat: WHITE, at: 0.8 }, { path: ['k2', 'd'], labels: ['k'], mat: AMBER, at: 2.8 }]),
    step('Brute force', 'Every extra key bit doubles the search. At ‹10^18› keys a second, the whole 56-bit key space takes 0.07 s, while half the 128-bit space takes about ‹5 × 10^12› years.', ['Brute force tries half the keys on average.', 'DES: 56 bits, about 7.2 × 10^16 keys.', 'AES: 128 bits, about 3.4 × 10^38 keys.', '128 bits at 10^18 a second still needs about 5 × 10^12 years.'], 3.4, (t) => ({
      ...look([['Key', 'Number of keys', 'Average time'], ['26', '4 × 10^26', '6 years'], ['56', '7.2 × 10^16', '0.04 seconds'], ['128', '3.4 × 10^38', '5 × 10^12 years'], ['256', '1.2 × 10^77', 'longer still']].map((r, i) => (i === 1 ? ['A-Z mix', r[1], r[2]] : i > 1 ? [`${r[0]} bits`, r[1], r[2]] : r)), { w: [100, 170, 190], h: 36, size: 17, show: (r) => t > 0.2 + r * 0.6, hi: (r) => (r === 2 ? CORAL : r === 3 ? TEAL : null) }),
    }), boardFloor),
    pillars('Attack models', 'Cryptanalysis is classified by what the attacker has. Each model here gives more power than the last. Click each one.', ['A cipher is computationally secure if breaking it costs more than the information is worth, or takes longer than its useful life.', 'Unconditionally secure: cannot be broken with any amount of computing. Only the one-time pad is.'], [
      { name: 'Ciphertext only', text: 'only the ciphertext and the algorithm. The weakest attacker.', mat: CORAL }, { name: 'Known plaintext', text: 'one or more plaintext and ciphertext pairs under the same key.', mat: CORAL }, { name: 'Chosen plaintext', text: 'plaintexts chosen by the attacker, with their ciphertexts. Differential cryptanalysis uses this.', mat: CORAL }, { name: 'Chosen ciphertext', text: 'ciphertexts chosen by the attacker, with their decryptions. Textbook RSA falls to this.', mat: CORAL }]),
  ],
};
