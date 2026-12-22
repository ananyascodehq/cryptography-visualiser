import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { step } from '../../draw/scenes/step.ts';

const CA: Cast = { A: ['Alice', BLUE, -290, -60], B: ['Bob', TEAL, 215, -60], C: ['Authority (CA)', NAVY, -40, -180] };

const CHAIN: Flow = {
  area: [-370, -190, 740, 390],
  leg: 1,
  nodes: {
    r: [0, -130, 'Root', NAVY, 120, 54],
    x: [-170, -20, 'CA: X', BLUE, 110, 54],
    z: [170, -20, 'CA: Z', BLUE, 110, 54],
    a: [-260, 110, 'Alice', WHITE, 110, 54],
    b: [260, 110, 'Bob', TEAL, 110, 54],
  },
  edges: [
    ['r', 'x'],
    ['r', 'z'],
    ['x', 'a'],
    ['z', 'b'],
  ],
};

const lesson: Lesson = {
  steps: [
    step(
      'Certificate fields',
      'A certificate binds a subject name to a public key, signed by a certification authority (CA). X.509 defines its format.',
      [
        'X.509 is the ITU-T standard, first issued in 1988. Used in S/MIME, IPsec and TLS.',
        'Fields: version, serial number, algorithm, issuer, validity, subject, public key, (issuer and subject unique IDs), (extensions), signature.',
        'Written ‹CA≪A≫ = CA {V, SN, AI, CA, UCA, A, UA, Ap, T^A}›.',
      ],
      3.4,
      (t) =>
        look(
          [
            ['Version', '3'],
            ['Serial number', '4F:21:09'],
            ['Issuer', 'Example CA'],
            ['Valid', 'Jan 1 to Dec 31'],
            ['Subject', 'Bob'],
            ['Public key', 'RSA, 2048 bits'],
            ['Signature', 'by Example CA'],
          ],
          { w: [160, 220], h: 38, show: (r) => t > 0.2 + r * 0.4, hi: (r, c) => (!c ? BLUE : r === 6 ? CORAL : r === 5 ? TEAL : null) },
        ),
      boardFloor,
    ),
    beat(
      CA,
      'Issuing a certificate',
      'The CA verifies the subject’s identity, hashes the certificate fields and signs the hash. Certificates are not secret and cannot be forged, so any directory can store them.',
      [
        'The CA hashes the fields and signs the hash with its private key.',
        'Anyone with the CA’s public key can check it. Only the CA can change it.',
      ],
      {
        hold: { C: ['private:CA private'] },
        send: [
          ['B', 'C', 'key:Bob’s key'],
          ['C', 'B', 'doc:Certificate'],
        ],
      },
    ),
    beat(
      CA,
      'Verifying a certificate',
      'Alice checks the CA’s signature with the CA’s public key, then the name and the validity dates. She must already have an authentic copy of the CA’s key.',
      ['Alice must already have the CA’s public key, got safely.', 'Your browser comes with a list of trusted root CAs.'],
      { hold: { A: ['key:CA’s public'], B: ['doc:Certificate'] }, send: [['B', 'A', 'doc:Certificate']] },
    ),
    flowStep(
      'Certificate chains',
      'If Alice and Bob have different CAs, she follows a chain through a common ancestor. Each CA’s key verifies the next certificate down to Bob’s.',
      [
        'Chain: ‹X≪Root≫ Root≪Z≫ Z≪B≫›. ‹Y≪X≫› means the certificate of X signed by Y.',
        'Forward certificate: made by others for X. Reverse: made by X for others.',
      ],
      CHAIN,
      [{ path: ['a', 'x', 'r', 'z', 'b'], labels: ['trust'], mat: AMBER, w: 70 }],
    ),
    beat(
      CA,
      'Revocation',
      'If a private key is compromised before expiry, the CA adds the serial number to a signed certificate revocation list (CRL). Verifiers have to check it, or use OCSP.',
      [
        'Certificate revocation list (CRL), signed by the CA.',
        'Reasons: private key exposed, user no longer certified by this CA, CA’s own key exposed.',
        'OCSP is an online way to ask about one certificate.',
      ],
      {
        send: [
          ['B', 'C', 'red:Key compromised'],
          ['C', 'A', 'doc:CRL'],
        ],
      },
    ),
    beat(
      CA,
      'Authentication procedures',
      'X.509 also defines one-, two- and three-way exchanges based on signatures, nonces and time stamps. The three-way version works without synchronised clocks.',
      [
        'One-way: ‹A{t_A, r_A, B, sgnData, E(PU_b, K_{ab})}›.',
        'Two-way: B replies ‹B{t_B, r_B, A, r_A, …}›.',
        'Three-way: A returns ‹r_B› signed. No time stamps needed.',
        'Version 3 adds extensions: key usage, names, path limits.',
      ],
      {
        send: [
          ['A', 'B', 'doc:1. Signed by Alice'],
          ['B', 'A', 'doc:2. Signed by Bob'],
          ['A', 'B', 'doc:3. Bob’s nonce'],
        ],
      },
    ),
  ],
};
export default lesson;
