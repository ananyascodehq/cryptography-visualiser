/** A comparison table for the revision sheet. The first row is the heading. */
export interface Comparison {
  title: string;
  /** the lesson that explains it and links to the sources */ lesson: string;
  rows: string[][];
}

/** By unit number. */
export const TABLES: Record<number, Comparison[]> = {
  1: [
    {
      title: 'Passive and active attacks',
      lesson: 'osi',
      rows: [
        ['', 'Passive', 'Active'],
        ['Aim', 'Learn or use information', 'Change data or affect operation'],
        ['Types', 'Release of contents, traffic analysis', 'Masquerade, replay, modification, denial of service'],
        ['Threatens', 'Confidentiality', 'Integrity, authentication, availability'],
        ['Defence', 'Hard to detect, so prevent it', 'Hard to prevent, so detect and recover'],
      ],
    },
    {
      title: 'Substitution and transposition',
      lesson: 'transpose',
      rows: [
        ['', 'Substitution', 'Transposition'],
        ['What it does', 'Replaces letters', 'Moves letters'],
        ['Letter frequencies', 'Change, unless monoalphabetic', 'Stay the same as in plaintext'],
        ['Examples', 'Caesar, Playfair, Hill, Vigenère', 'Rail fence, row transposition'],
      ],
    },
  ],
  2: [
    {
      title: 'Block ciphers',
      lesson: 'rc5',
      rows: [
        ['', 'Block (bits)', 'Key (bits)', 'Rounds', 'Structure'],
        ['DES', '64', '56', '16', 'Feistel'],
        ['3DES', '64', '112 or 168', '48', 'Feistel, three times'],
        ['AES', '128', '128, 192, 256', '10, 12, 14', 'Substitution-permutation'],
        ['Blowfish', '64', '32 to 448', '16', 'Feistel'],
        ['RC5', '32, 64, 128', '0 to 2040', '0 to 255', 'Feistel-like, data-dependent rotation'],
      ],
    },
    {
      title: 'Modes of operation',
      lesson: 'modes',
      rows: [
        ['', 'Parallel encryption', 'Parallel decryption', 'Needs padding', 'One wrong ciphertext bit'],
        ['ECB', 'Yes', 'Yes', 'Yes', 'Ruins its block'],
        ['CBC', 'No', 'Yes', 'Yes', 'Ruins its block, flips one bit in the next'],
        ['CFB', 'No', 'Yes', 'No', 'Flips one bit, ruins the next block'],
        ['OFB', 'No', 'No', 'No', 'Flips one bit'],
        ['CTR', 'Yes', 'Yes', 'No', 'Flips one bit'],
      ],
    },
    {
      title: 'Symmetric and public-key encryption',
      lesson: 'public',
      rows: [
        ['', 'Symmetric', 'Public key'],
        ['Keys', 'One shared secret key', 'A public and a private key'],
        ['Speed', 'Fast', 'Slow'],
        ['Key distribution', 'Needs a secret channel or a KDC', 'The public key can be published, but must be authentic'],
        ['Used for', 'Bulk data', 'Session keys, signatures'],
        ['Keys for n users', '‹n(n − 1)/2›', '‹n› key pairs'],
      ],
    },
    {
      title: 'Key sizes of equal strength (bits)',
      lesson: 'ec',
      rows: [
        ['Security', 'Symmetric', 'RSA and Diffie-Hellman', 'Elliptic curve'],
        ['112', '3DES, three keys', '2048', '224'],
        ['128', 'AES-128', '3072', '256'],
        ['192', 'AES-192', '7680', '384'],
        ['256', 'AES-256', '15360', '512'],
      ],
    },
  ],
  3: [
    {
      title: 'Hash functions',
      lesson: 'sha',
      rows: [
        ['', 'Digest (bits)', 'Block (bits)', 'Word (bits)', 'Steps', 'Longest message'],
        ['MD5', '128', '512', '32', '64', 'No limit'],
        ['SHA-1', '160', '512', '32', '80', '‹< 2^64› bits'],
        ['SHA-256', '256', '512', '32', '64', '‹< 2^64› bits'],
        ['SHA-384', '384', '1024', '64', '80', '‹< 2^128› bits'],
        ['SHA-512', '512', '1024', '64', '80', '‹< 2^128› bits'],
      ],
    },
    {
      title: 'Hash, MAC and signature',
      lesson: 'signatures',
      rows: [
        ['', 'Hash', 'MAC', 'Digital signature'],
        ['Key', 'None', 'Shared secret key', 'Private key signs, public key verifies'],
        ['Integrity', 'Only if the hash itself is protected', 'Yes', 'Yes'],
        ['Authentication', 'No', 'Yes', 'Yes'],
        ['Nonrepudiation', 'No', 'No, both sides have the key', 'Yes'],
        ['Examples', 'MD5, SHA-512', 'HMAC, CMAC', 'RSA, DSA, ECDSA'],
      ],
    },
    {
      title: 'Signature schemes',
      lesson: 'dss',
      rows: [
        ['', 'Rests on', 'Signature', 'Random value per message'],
        ['RSA (PKCS #1 v1.5)', 'Factoring', 'One number mod n', 'No'],
        ['ElGamal', 'Discrete logarithm', '‹(S_1, S_2)›', 'Yes'],
        ['Schnorr', 'Discrete logarithm, order q', '‹(e, y)›', 'Yes'],
        ['DSA', 'Discrete logarithm, order q', '‹(r, s)›', 'Yes'],
        ['ECDSA', 'Elliptic curve discrete logarithm', '‹(r, s)›', 'Yes'],
      ],
    },
  ],
  4: [
    {
      title: 'Kerberos versions',
      lesson: 'kerberos',
      rows: [
        ['', 'Version 4', 'Version 5'],
        ['Cipher', 'DES only', 'Any'],
        ['Network address', 'IP only', 'Any type'],
        ['Byte order', 'Chosen by the sender', 'ASN.1 with BER'],
        ['Ticket lifetime', 'At most about 21 hours', 'Explicit start and end times'],
        ['Forwarding tickets', 'No', 'Yes'],
        ['Realms', '‹N^2› pairs', 'Fewer relationships'],
      ],
    },
    {
      title: 'Types of firewall',
      lesson: 'fwtypes',
      rows: [
        ['', 'Decides by', 'Strength', 'Weakness'],
        ['Packet filter', 'Addresses, ports, protocol, interface', 'Simple and fast', 'Cannot see contents. Open to IP spoofing'],
        [
          'Stateful inspection',
          'The same, and a table of open connections',
          'Drops packets of no known connection',
          'Still little view of contents',
        ],
        ['Application proxy', 'The content of the application protocol', 'Most secure, easy to log', 'Slower. One proxy for each service'],
        ['Circuit-level proxy', 'Which connections are allowed', 'Hides inside hosts', 'Does not examine contents'],
      ],
    },
    {
      title: 'Virus, worm and Trojan horse',
      lesson: 'viruses',
      rows: [
        ['', 'Virus', 'Worm', 'Trojan horse'],
        ['Needs a host program', 'Yes', 'No', 'Yes'],
        ['Copies itself', 'Yes', 'Yes', 'No'],
        ['Spreads by', 'Infected files that are shared and run', 'The network, on its own', 'A user who installs it'],
      ],
    },
    {
      title: 'Bell-LaPadula and Biba',
      lesson: 'trusted',
      rows: [
        ['', 'Bell-LaPadula', 'Biba'],
        ['Protects', 'Confidentiality', 'Integrity'],
        ['Reading', 'No read up', 'No read down'],
        ['Writing', 'No write down', 'No write up'],
      ],
    },
  ],
  5: [
    {
      title: 'PGP and S/MIME',
      lesson: 'smime',
      rows: [
        ['', 'PGP', 'S/MIME'],
        ['Trust', 'Web of trust: users sign keys', 'X.509 certificates from a CA'],
        ['Message format', 'OpenPGP packets', 'CMS (PKCS #7) in MIME parts'],
        ['Compression', 'Usual, after signing and before encrypting', 'Optional'],
        ['Mostly used by', 'Individuals', 'Organisations'],
      ],
    },
    {
      title: 'AH and ESP',
      lesson: 'esp',
      rows: [
        ['', 'AH', 'ESP'],
        ['IP protocol number', '51', '50'],
        ['Confidentiality', 'No', 'Yes'],
        ['Integrity and origin', 'Yes, with the fixed fields of the outer IP header', 'Optional, without the outer IP header'],
        ['Anti-replay', 'Yes', 'Only with integrity'],
        ['Through NAT', 'No', 'Yes, inside UDP'],
      ],
    },
    {
      title: 'Transport and tunnel mode',
      lesson: 'ipsec',
      rows: [
        ['', 'Transport', 'Tunnel'],
        ['Protects', 'The payload of the IP packet', 'The entire IP packet'],
        ['IP header', 'The original one', 'A new outer header'],
        ['Used between', 'Two hosts', 'Gateways, or a host and a gateway'],
        ['ESP hides the real addresses', 'No', 'Yes'],
      ],
    },
    {
      title: 'TLS 1.2 and TLS 1.3',
      lesson: 'handshake',
      rows: [
        ['', 'TLS 1.2', 'TLS 1.3'],
        ['Full handshake', '2 round trips', '1 round trip'],
        ['Resuming', '1 round trip', '1, or 0 with early data'],
        ['Key exchange', 'RSA, or static or ephemeral Diffie-Hellman', 'Ephemeral Diffie-Hellman, or a pre-shared key'],
        ['Ciphers', 'CBC, RC4 or AEAD', 'AEAD only'],
        ['Certificate', 'Sent in clear', 'Encrypted'],
      ],
    },
  ],
};
