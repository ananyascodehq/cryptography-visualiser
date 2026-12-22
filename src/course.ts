import { AMBER, BLUE, CORAL, NAVY, WHITE, box, disc, iso, lathe, ngon, pane, poly, wall, type P3 } from './art.ts';
import { padlock as lock } from './props.ts';

const clock = () => {
  const flat = (r: number, z: number, f: string) => poly(ngon(0, 0, r, 48).map((p) => iso(p[0], p[1], z)), f);
  const hand = (a: number, l: number, w: number, f: string) => { const c = Math.cos(a), s = Math.sin(a); return poly(([[-s * w, c * w], [c * l - s * w, s * l + c * w], [c * l + s * w, s * l - c * w], [s * w, -c * w]] as P3[]).map((p) => iso(p[0], p[1], 24)), f); };
  return lathe(0, 0, 0, [[72, 0], [72, 24]], BLUE) + flat(62, 24, '#FFFFFF') + ngon(0, 0, 50, 12).map(([x, y], i) => poly(ngon(x, y, i === 9 ? 6 : 3.5, 14).map((p) => iso(p[0], p[1], 24)), i === 9 ? CORAL[1] : NAVY[1])).join('') + hand(-Math.PI / 2, 40, 3, NAVY[0]) + hand(0.5, 30, 3.5, CORAL[1]) + flat(6, 25, NAVY[0]);
};
const padlock = () => lock([0, 0], AMBER, 2);
const stamp = () => box(-58, -58, 0, 116, 116, 12, WHITE) + poly(ngon(0, 0, 50, 40).map((p) => iso(p[0], p[1], 12)), CORAL[2]) + lathe(0, 0, 12, [[42, 0], [42, 20]], CORAL) + lathe(0, 0, 32, [[32, 0], [13, 14], [10, 40], [19, 56], [22, 68], [15, 82], [4, 87]], NAVY);
const gate = () => {
  const tower = (x: number, y: number) => lathe(x, y, 0, [[24, 0], [24, 78]], WHITE) + lathe(x, y, 78, [[29, 0], [29, 10]], BLUE) + lathe(x, y, 88, [[29, 0], [1, 40]], BLUE), f = wall('L', -40, 14, 0);
  return tower(-62, 0) + box(-40, -14, 0, 80, 28, 62, WHITE) + [0, 1, 2].map((i) => box(-38 + i * 29, -14, 62, 18, 28, 11, WHITE)).join('') + pane(f, 24, 0, 32, 42, NAVY[0]) + [31, 39, 47].map((u) => pane(f, u, 0, 2.5, 42, AMBER[1])).join('') + tower(62, 0);
};
const letter = () => { const f = wall('L', -72, 10, 12); return box(-84, -30, 0, 168, 64, 12, BLUE) + box(-72, -6, 12, 144, 16, 92, WHITE) + poly([f(0, 92), f(72, 34), f(144, 92)], '#B7C7DB') + poly([f(5, 92), f(72, 40), f(139, 92)], '#FFFFFF') + disc(f, 72, 40, 13, CORAL[1]) + disc(f, 72, 40, 7, CORAL[0]); };
const bits = () => [0, 1, 2, 3].map((i) => { const h = [30, 58, 86, 114][i], x = -84 + i * 44; return box(x, -20, 0, 38, 38, h, [BLUE, WHITE, AMBER, CORAL][i]); }).join('');

export const UNITS: { name: string; about: string; tint: string; art: string; /** in teaching order */ groups: [name: string, lessons: string[]][] }[] = [
  { name: 'Refresher', about: 'Optional: hex, XOR, packets', tint: '#D8EDE6', art: bits(), groups: [['Refresher',['Bits, bytes and hex','XOR','How a packet travels']]] },
  { name: 'Introduction', about: 'Attacks, classical ciphers, maths', tint: '#FCE7C8', art: clock(), groups: [['Security concepts',['Attacks','OSI security architecture','The network security model','The symmetric cipher model']],['Classical ciphers',['Caesar and frequency analysis','Playfair','Hill cipher','Vigenère and the one-time pad','Transposition','Steganography']],['Number theory',['Modular arithmetic','Primes and factorisation','Euclid’s algorithm','Groups, rings and fields','Finite fields','Fermat and Euler','Testing for primality','Chinese remainder theorem','Discrete logarithms']]] },
  { name: 'Encryption', about: 'DES, AES, RSA, elliptic curves', tint: '#CFE0F5', art: padlock(), groups: [['Block ciphers',['Block cipher principles','Simplified DES','DES','Double and triple DES','AES','AES key expansion','Blowfish','RC5','Modes of operation']],['Public-key ciphers',['Public key principles','RSA','Key management','Diffie-Hellman']],['Elliptic curves',['Elliptic curves','Diffie-Hellman on a curve','ElGamal on a curve']]] },
  { name: 'Hashes and signatures', about: 'MACs, SHA, DSS', tint: '#F9DAD5', art: stamp(), groups: [['Authentication and hashing',['Authentication functions','Message authentication codes','Hash functions','Security of hashes and MACs']],['Hash and MAC algorithms',['MD5','SHA','HMAC','CMAC']],['Digital signatures',['Signatures and protocols','RSA signatures','ElGamal signatures','Schnorr signatures','DSS and DSA','Elliptic curve signatures']]] },
  { name: 'System security', about: 'Kerberos, firewalls, malware', tint: '#DDE3EE', art: gate(), groups: [['Authentication services',['Kerberos','X.509 certificates']],['Firewalls and payments',['What firewalls do','Types of firewall','Firewall designs','SET for e-commerce']],['Threats and defences',['Intrusion detection','Viruses and threats','Countermeasures','Trusted systems','Secure coding','OWASP and SANS']]] },
  { name: 'E-mail, IP and web', about: 'PGP, IPsec and TLS', tint: '#D3EAF0', art: letter(), groups: [['E-mail security',['E-mail attacks and services','Protecting a message','PGP','S/MIME']],['IP security',['IPsec overview','Authentication Header','ESP','IKE and ISAKMP']],['Web security',['SSL and TLS records','The TLS handshake']]] },
];
/** every lesson title in course order, with its number */
export const ORDER = UNITS.flatMap((u, i) => u.groups.flatMap((g) => g[1]).map((title, k) => ({ title, unit: i, no: `${i}.${k + 1}` })));
