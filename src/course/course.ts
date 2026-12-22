/** The course outline. This is the one place that decides which lessons exist and their order. */
interface Section {
  name: string;
  /** folder in src/lessons */ folder: string;
  lessons: [id: string, title: string][];
}
interface Unit {
  name: string;
  about: string;
  sections: Section[];
}

export const UNITS: Unit[] = [
  {
    name: 'Refresher',
    about: 'Optional: hex, XOR, packets',
    sections: [
      {
        name: 'Refresher',
        folder: 'refresher',
        lessons: [
          ['bits', 'Bits, bytes and hex'],
          ['xor', 'XOR'],
          ['packet', 'How a packet travels'],
        ],
      },
    ],
  },
  {
    name: 'Introduction',
    about: 'Attacks, classical ciphers, maths',
    sections: [
      {
        name: 'Security concepts',
        folder: 'concepts',
        lessons: [
          ['attacks', 'Attacks'],
          ['osi', 'OSI security architecture'],
          ['netmodel', 'The network security model'],
          ['symmetric', 'The symmetric cipher model'],
        ],
      },
      {
        name: 'Classical ciphers',
        folder: 'classical',
        lessons: [
          ['caesar', 'Caesar and frequency analysis'],
          ['playfair', 'Playfair'],
          ['hill', 'Hill cipher'],
          ['vigenere', 'Vigenère and the one-time pad'],
          ['transpose', 'Transposition'],
          ['stego', 'Steganography'],
        ],
      },
      {
        name: 'Number theory',
        folder: 'numbers',
        lessons: [
          ['modular', 'Modular arithmetic'],
          ['primes', 'Primes and factorisation'],
          ['euclid', 'Euclid’s algorithm'],
          ['groups', 'Groups, rings and fields'],
          ['field', 'Finite fields'],
          ['fermat', 'Fermat and Euler'],
          ['primality', 'Testing for primality'],
          ['crt', 'Chinese remainder theorem'],
          ['dlog', 'Discrete logarithms'],
        ],
      },
    ],
  },
  {
    name: 'Encryption',
    about: 'DES, AES, RSA, elliptic curves',
    sections: [
      {
        name: 'Block ciphers',
        folder: 'block-ciphers',
        lessons: [
          ['blocks', 'Block cipher principles'],
          ['sdes', 'Simplified DES'],
          ['des', 'DES'],
          ['triple', 'Double and triple DES'],
          ['aes', 'AES'],
          ['expand', 'AES key expansion'],
          ['blowfish', 'Blowfish'],
          ['rc5', 'RC5'],
          ['modes', 'Modes of operation'],
        ],
      },
      {
        name: 'Public-key ciphers',
        folder: 'public-key',
        lessons: [
          ['public', 'Public key principles'],
          ['rsa', 'RSA'],
          ['keymgmt', 'Key management'],
          ['dh', 'Diffie-Hellman'],
        ],
      },
      {
        name: 'Elliptic curves',
        folder: 'public-key',
        lessons: [
          ['ec', 'Elliptic curves'],
          ['ecdh', 'Diffie-Hellman on a curve'],
          ['ecelgamal', 'ElGamal on a curve'],
        ],
      },
    ],
  },
  {
    name: 'Hashes and signatures',
    about: 'MACs, SHA, DSS',
    sections: [
      {
        name: 'Authentication and hashing',
        folder: 'hashes',
        lessons: [
          ['authfn', 'Authentication functions'],
          ['mac', 'Message authentication codes'],
          ['hash', 'Hash functions'],
          ['hashsec', 'Security of hashes and MACs'],
        ],
      },
      {
        name: 'Hash and MAC algorithms',
        folder: 'hashes',
        lessons: [
          ['md5', 'MD5'],
          ['sha', 'SHA'],
          ['hmac', 'HMAC'],
          ['cmac', 'CMAC'],
        ],
      },
      {
        name: 'Digital signatures',
        folder: 'signatures',
        lessons: [
          ['signatures', 'Signatures and protocols'],
          ['rsasign', 'RSA signatures'],
          ['elgsign', 'ElGamal signatures'],
          ['schnorr', 'Schnorr signatures'],
          ['dss', 'DSS and DSA'],
          ['ecdsa', 'Elliptic curve signatures'],
        ],
      },
    ],
  },
  {
    name: 'System security',
    about: 'Kerberos, firewalls, malware',
    sections: [
      {
        name: 'Authentication services',
        folder: 'system',
        lessons: [
          ['kerberos', 'Kerberos'],
          ['x509', 'X.509 certificates'],
        ],
      },
      {
        name: 'Firewalls and payments',
        folder: 'system',
        lessons: [
          ['firewall', 'What firewalls do'],
          ['fwtypes', 'Types of firewall'],
          ['fwdesign', 'Firewall designs'],
          ['set', 'SET for e-commerce'],
        ],
      },
      {
        name: 'Threats and defences',
        folder: 'system',
        lessons: [
          ['ids', 'Intrusion detection'],
          ['viruses', 'Viruses and threats'],
          ['counter', 'Countermeasures'],
          ['trusted', 'Trusted systems'],
          ['coding', 'Secure coding'],
          ['owasp', 'OWASP and SANS'],
        ],
      },
    ],
  },
  {
    name: 'E-mail, IP and web',
    about: 'PGP, IPsec and TLS',
    sections: [
      {
        name: 'E-mail security',
        folder: 'network',
        lessons: [
          ['email', 'E-mail attacks and services'],
          ['protect', 'Protecting a message'],
          ['pgp', 'PGP'],
          ['smime', 'S/MIME'],
        ],
      },
      {
        name: 'IP security',
        folder: 'network',
        lessons: [
          ['ipsec', 'IPsec overview'],
          ['ah', 'Authentication Header'],
          ['esp', 'ESP'],
          ['ike', 'IKE and ISAKMP'],
        ],
      },
      {
        name: 'Web security',
        folder: 'network',
        lessons: [
          ['tlsrec', 'SSL and TLS records'],
          ['handshake', 'The TLS handshake'],
        ],
      },
    ],
  },
];

export interface Entry {
  id: string;
  title: string;
  folder: string;
  unit: number;
  section: string;
  /** such as "2.3" */ no: string;
  /** place in the whole course */ index: number;
}

/** Every lesson in teaching order. */
export const COURSE: Entry[] = UNITS.flatMap(({ sections }, unit) =>
  sections
    .flatMap(({ name, folder, lessons }) => lessons.map(([id, title]) => ({ id, title, folder, unit, section: name })))
    .map((lesson, i) => ({ ...lesson, no: `${unit}.${i + 1}` })),
).map((lesson, index) => ({ ...lesson, index }));

const byId = new Map(COURSE.map((e) => [e.id, e]));
export const entry = (id: string) => byId.get(id);
/** The first lesson that is not optional. */
export const FIRST = COURSE.find((e) => e.unit === 1)!;
