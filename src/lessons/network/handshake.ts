import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { step } from '../../draw/scenes/step.ts';

const CS: Cast = { C: ['Browser', BLUE, -290, -60], S: ['Website', TEAL, 215, -60] };

const KEYS: Flow = {
  area: [-370, -190, 740, 430],
  leg: 1,
  nodes: {
    p: [-290, 0, 'Pre-master secret', CORAL, 120, 56],
    r: [-290, -110, 'Two randoms', WHITE, 120, 50],
    m: [-80, 0, 'Master secret', AMBER, 110, 66],
    h: [90, 0, 'PRF', NAVY, 100, 66],
    a: [270, -120, 'Browser keys', BLUE, 130, 50],
    b: [270, 10, 'Website keys', TEAL, 130, 50],
    c: [270, 140, 'IVs', WHITE, 130, 50],
  },
  edges: [
    ['p', 'm'],
    ['r', 'm'],
    ['m', 'h'],
    ['h', 'a'],
    ['h', 'b'],
    ['h', 'c'],
  ],
};

const lesson: Lesson = {
  steps: [
    beat(
      CS,
      'Phase 1: hello',
      'The client offers its versions, cipher suites and a random value. The server selects a cipher suite and returns its own random value.',
      [
        'Phase 1: client_hello, server_hello.',
        'Contents: version, random (time + 28 bytes), session ID, cipher suites, compression methods.',
        'A cipher suite names the key exchange, the cipher and the hash.',
      ],
      {
        send: [
          ['C', 'S', 'msg:client_hello'],
          ['S', 'C', 'msg:server_hello'],
        ],
      },
    ),
    beat(
      CS,
      'Phase 2: server authentication',
      'The server sends its certificate, and key exchange parameters if needed. The client validates the chain, the host name and the dates.',
      ['Phase 2: certificate, server_key_exchange, certificate_request, server_hello_done.', 'Only server_hello_done is always sent.'],
      {
        send: [
          ['S', 'C', 'doc:Certificate'],
          ['S', 'C', 'msg:Done'],
        ],
      },
    ),
    beat(
      CS,
      'Phase 3: key exchange',
      'In RSA key exchange, the client encrypts a 48-byte pre-master secret with the server’s public key. In ephemeral Diffie-Hellman, both sides contribute and past sessions stay secret.',
      [
        'Phase 3: certificate (if asked), client_key_exchange, certificate_verify.',
        'RSA: a 48-byte pre-master secret, encrypted. Or Diffie-Hellman: fixed, ephemeral or anonymous.',
        'Ephemeral Diffie-Hellman gives forward secrecy, so TLS 1.3 allows only that kind.',
      ],
      { hold: { C: ['key:Website’s public'], S: ['private:Private'] }, send: [['C', 'S', 'lock:Pre-master secret']] },
    ),
    flowStep(
      'Key derivation',
      'A pseudorandom function combines the pre-master secret with both random values into the master secret, then expands that into MAC keys, encryption keys and IVs.',
      [
        '‹master = PRF(pre_master, label, ClientRandom ∥ ServerRandom)›, 48 bytes, with the label "master secret".',
        'Key block: client and server MAC secrets, write keys and IVs.',
        'SSL 3.0 used MD5 and SHA-1 in a special mix. TLS uses HMAC.',
      ],
      KEYS,
      [
        { path: ['p', 'm', 'h', 'b'], labels: ['secret', 'secret', 'master', 'keys'], mat: AMBER, w: 80 },
        { path: ['r', 'm'], labels: ['random'], mat: WHITE, w: 80 },
        { path: ['h', 'a'], labels: ['keys'], mat: AMBER, at: 2.4, w: 80 },
        { path: ['h', 'c'], labels: ['keys'], mat: AMBER, at: 2.4, w: 80 },
      ],
    ),
    beat(
      CS,
      'Phase 4: finish',
      'Each side switches to the new cipher and sends Finished, a keyed hash of the whole handshake. Any tampering with earlier messages is detected here.',
      [
        'Phase 4: change_cipher_spec, finished, from both sides.',
        '‹Finished = PRF(master, label, H(handshake))›, over all handshake messages.',
        'After this, application data flows.',
      ],
      {
        hold: { C: ['shared:Keys'], S: ['shared:Keys'] },
        send: [
          ['C', 'S', 'lock:Finished'],
          ['S', 'C', 'lock:Finished'],
        ],
      },
    ),
    step(
      'TLS 1.3',
      'The client sends its Diffie-Hellman share in the first message, so the full handshake takes one round trip. Static RSA key exchange and non-AEAD ciphers are gone.',
      [
        'TLS 1.3 (RFC 8446, 2018): 1 round trip. 0 for a site you visited before.',
        'Removed: RSA key exchange, CBC, RC4, MD5 and SHA-1 (except old certificate signatures), compression, change cipher spec as a real step.',
        'Older attacks to know: POODLE, BEAST, CRIME, Heartbleed (a bug in OpenSSL).',
      ],
      2.6,
      (t) =>
        look(
          [
            ['', 'TLS 1.2', 'TLS 1.3'],
            ['round trips', '2', '1'],
            ['key exchange', 'RSA or DH', 'DH only'],
            ['cipher', 'many', '5 suites'],
            ['certificate', 'sent in clear', 'encrypted'],
          ],
          { w: [150, 140, 130], h: 42, size: 19, show: (r) => t > 0.2 + r * 0.45, hi: (r, c) => (!r ? BLUE : c === 2 ? TEAL : null) },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
