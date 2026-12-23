import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, type Mat, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';
import { type Pillar, pillars } from '../../draw/scenes/pillars.ts';

const layer = (n: string, t: string, m: Mat, tall: number): Pillar => ({ name: n, text: t, mat: m, tall });

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Protocol stack',
      'TLS runs over TCP. The record protocol carries three management protocols and application data. Click each one.',
      [
        'SSL by Netscape: 2.0 (1995), 3.0 (1996). TLS 1.0 (1999), 1.2 (2008), 1.3 (2018).',
        'All SSL versions, TLS 1.0 and TLS 1.1 are retired. Do not use them.',
      ],
      [
        layer('Record', 'locks and carries everything. The base layer.', NAVY, 50),
        layer('Handshake', 'agrees on keys and checks who you are talking to.', AMBER, 90),
        layer('Change cipher', 'one byte that means: use the new keys from now on.', TEAL, 90),
        layer('Alert', 'warnings and errors. A fatal one ends the connection.', CORAL, 90),
        layer('HTTP', 'your web page data. HTTP over TLS is HTTPS.', WHITE, 90),
      ],
    ),
    beat(
      { C: ['Browser', BLUE, -290, -60], S: ['Website', TEAL, 215, -60] },
      'Sessions and connections',
      'A session holds the parameters negotiated in a handshake. Several connections can share one session, which avoids repeating the expensive public-key steps.',
      [
        'Session state: ID, peer certificate, compression, cipher spec, master secret, is resumable.',
        'Connection state: random values, MAC secrets, write keys, IVs, sequence numbers.',
      ],
      {
        hold: { C: ['shared:Session'], S: ['shared:Session'] },
        send: [
          ['C', 'S', 'lock:Page'],
          ['C', 'S', 'lock:Picture'],
        ],
      },
    ),
    packet(
      'Record protocol: fragment',
      'Application data is split into fragments of at most ‹2^14› bytes. Optional compression came next in older versions.',
      ['Step 1: fragment into 2^14 bytes or less. Step 2: compress (optional, now removed because of the CRIME attack).'],
      [['D', 'Web page data', WHITE, 420]],
      [
        ['a', 'Fragment 1', WHITE, 160],
        ['b', 'Fragment 2', WHITE, 160],
        ['c', 'Fragment 3', WHITE, 160],
      ],
    ),
    packet(
      'Record protocol: MAC',
      'The MAC covers the fragment, its type and length, and a sequence number that both sides count but never send. If Eve reorders or repeats a fragment, the MAC fails.',
      ['Step 3: add a MAC. SSL 3.0 used a design like HMAC, with 36 and 5c joined on. TLS uses real HMAC.'],
      [['b', 'Fragment 2', WHITE, 220]],
      [
        ['b', 'Fragment 2', WHITE, 220],
        ['T', 'Tag', TEAL, 90],
      ],
    ),
    packet(
      'Record protocol: encrypt',
      'The fragment and MAC are encrypted, then a 5-byte header is prepended: content type, version and length. TLS 1.3 uses AEAD instead of a separate MAC.',
      [
        'Step 4: encrypt. Step 5: add the header: content type (8 bits), major version (8), minor version (8), length (16).',
        'TLS 1.3 makes the tag and encrypts in one step (AEAD, such as AES-GCM).',
      ],
      [
        ['b', 'Fragment 2', WHITE, 220],
        ['T', 'Tag', TEAL, 90],
      ],
      [
        ['H', 'Header', BLUE, 90],
        ['b', 'Fragment 2', NAVY, 220],
        ['T', 'Tag', NAVY, 90],
      ],
      [{ from: 'b', to: 'T', label: 'encrypted', mat: AMBER }],
    ),
  ],
};
export default lesson;
