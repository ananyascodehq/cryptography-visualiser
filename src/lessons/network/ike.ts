import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, TEAL, WHITE } from '../../draw/props.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    beat(
      ALICE_BOB_EVE,
      'Automated key management',
      'Manual keying does not scale. IKE establishes SAs and keys automatically with an authenticated Diffie-Hellman exchange.',
      [
        'Manual or automated key management. Usually 4 keys: send and receive, for both integrity and confidentiality.',
        'Automated: Oakley key exchange inside the ISAKMP framework. Together: IKE.',
      ],
      {
        send: [
          ['A', 'B', 'num:Alice’s DH value'],
          ['B', 'A', 'num:Bob’s DH value'],
        ],
      },
    ),
    pillars(
      'Oakley',
      'Oakley keeps the strengths of Diffie-Hellman and fixes its weaknesses. Click each feature.',
      ['Oakley is a refinement of Diffie-Hellman.', 'Groups: MODP 768, 1024, 1536 bits and elliptic curve groups. Use larger ones today.'],
      [
        { name: 'Cookies', text: 'stop someone flooding you with fake requests from false addresses.', mat: AMBER, tall: 80 },
        { name: 'Groups', text: 'let both sides choose the numbers to use.', mat: BLUE, tall: 80 },
        { name: 'Nonces', text: 'stop old messages from being replayed.', mat: TEAL, tall: 80 },
        { name: 'Signatures', text: 'stop a person in the middle, by proving who sent each value.', mat: CORAL, tall: 80 },
      ],
    ),
    beat(
      { E: ['Attacker', CORAL, -290, -60], S: ['Server', TEAL, 215, -60] },
      'Cookies against clogging',
      'Modular exponentiation is expensive, so a flood of forged requests can exhaust the responder. A cookie exchange first proves the initiator can receive at its claimed address.',
      [
        'A cookie depends on the two parties, only the issuer can make it, and it is quick to make and check.',
        'Usual method: a hash of the IP addresses, ports and a local secret.',
      ],
      {
        send: [
          ['E', 'S', 'bad:Forged request'],
          ['S', 'E', 'num:Cookie, to be echoed'],
        ],
      },
    ),
    packet(
      'ISAKMP message format',
      'ISAKMP defines the header and payload formats that carry the negotiation. Each payload names the type of the next one.',
      [
        'Header: initiator cookie, responder cookie, next payload, version, exchange type, flags, message ID, length.',
        'Payloads: SA, proposal, transform, key exchange, identification, certificate, hash, signature, nonce, notification, delete.',
        'Runs over UDP port 500.',
      ],
      [['H', 'Header', BLUE, 120]],
      [
        ['H', 'Header', BLUE, 120],
        ['S', 'SA', AMBER, 90],
        ['K', 'Key value', TEAL, 120],
        ['N', 'Nonce', WHITE, 90],
        ['G', 'Signature', CORAL, 120],
      ],
    ),
    beat(
      ALICE_BOB,
      'Two phases',
      'Phase 1 sets up an authenticated, encrypted IKE SA. Phase 2 uses it to negotiate the IPsec SAs quickly, so the expensive work happens only once.',
      [
        'Phase 1: main mode (6 messages, hides identities) or aggressive mode (3 messages, faster).',
        'Phase 2: quick mode, 3 messages, makes the IPsec SAs.',
        'ISAKMP’s five exchange types: base, identity protection, authentication only, aggressive, informational.',
        'IKEv2 does the same in 4 messages.',
      ],
      {
        send: [
          ['A', 'B', 'shared:Phase 1: IKE SA'],
          ['B', 'A', 'shared:Phase 2: IPsec SAs'],
        ],
      },
    ),
  ],
};
export default lesson;
