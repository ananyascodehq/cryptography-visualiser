import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const SC: Cast = { A: ['Cardholder', BLUE, -290, -60], B: ['Merchant', TEAL, 215, -60], G: ['Payment gateway', NAVY, -40, -180] };

const DUAL: Flow = {
  area: [-370, -170, 740, 350],
  leg: 1,
  nodes: {
    o: [-290, -90, 'Order', AMBER, 100, 56],
    p: [-290, 80, 'Payment', CORAL, 100, 56],
    h1: [-120, -90, 'Hash', NAVY, 90, 56],
    h2: [-120, 80, 'Hash', NAVY, 90, 56],
    j: [30, 0, 'Join', BLUE, 80, 56],
    h: [160, 0, 'Hash', NAVY, 90, 56],
    s: [300, 0, 'Sign', TEAL, 90, 56],
  },
  edges: [
    ['o', 'h1'],
    ['p', 'h2'],
    ['h1', 'j'],
    ['h2', 'j'],
    ['j', 'h'],
    ['h', 's'],
  ],
};

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Participants',
      'Secure Electronic Transaction was an open specification for card payments over the Internet. Click each participant.',
      [
        'Secure Electronic Transaction, by Visa and Mastercard, 1996.',
        'It gives: confidentiality, integrity, cardholder authentication, merchant authentication.',
        'It was never widely used, since TLS was simpler. It is still in the syllabus.',
      ],
      [
        { name: 'Cardholder', text: 'the authorised holder of a payment card.', mat: BLUE, tall: 60 },
        { name: 'Merchant', text: 'sells goods and accepts cards through an acquirer.', mat: TEAL, tall: 60 },
        { name: 'Issuer', text: 'the bank that issued the card and is responsible for the debt.', mat: AMBER, tall: 60 },
        { name: 'Acquirer', text: 'the bank that authorises and processes payments for the merchant.', mat: AMBER, tall: 60 },
        { name: 'Gateway', text: 'connects SET on the Internet to the banks’ payment network.', mat: NAVY, tall: 60 },
        { name: 'CA', text: 'issues X.509v3 certificates to cardholders, merchants and gateways.', mat: CORAL, tall: 60 },
      ],
    ),
    beat(
      SC,
      'The requirement',
      'The merchant needs the order information (OI) but not the card details. The bank needs the payment information (PI) but not the order. The two must still be provably linked.',
      ['OI is order information. PI is payment information.', 'The link proves that this payment was meant for this order.'],
      {
        send: [
          ['A', 'B', 'msg:Order'],
          ['A', 'G', 'lock:PI'],
        ],
      },
    ),
    flowStep(
      'Dual signature',
      'Hash the payment (PI) and the order (OI) separately. Join the two digests, hash again, and sign with the cardholder’s private key: ‹DS = E(PR_c, H(H(PI) ∥ H(OI)))›.',
      [
        'DS = E(PRc, H(H(PI) || H(OI))).',
        'PIMD = H(PI), OIMD = H(OI), POMD = H(PIMD || OIMD).',
        'This is the key idea of SET, and a favourite question.',
      ],
      DUAL,
      [
        { path: ['o', 'h1', 'j', 'h', 's'], labels: ['OI', 'OI', 'OIMD', 'both', 'POMD'], mat: AMBER },
        { path: ['p', 'h2', 'j'], labels: ['PI', 'PI', 'PIMD'], mat: CORAL },
      ],
    ),
    beat(
      SC,
      'Verifying one half',
      'The merchant gets OI, DS and the digest of PI. It can recompute the final hash and verify DS without seeing PI. The bank does the same with PI and the digest of OI.',
      [
        'Merchant has DS, OI and PIMD: checks H(PIMD || H(OI)) = D(PUc, DS).',
        'Bank has DS, PI and OIMD: checks H(H(PI) || OIMD) = D(PUc, DS).',
      ],
      { hold: { B: ['msg:Order', 'hash:Payment hash', 'doc:Dual signature'], G: ['lock:PI, OIMD'] } },
    ),
    beat(
      SC,
      'Transaction flow',
      'Purchase request, then payment authorisation through the gateway, then payment capture. PI travels through the merchant encrypted for the gateway.',
      [
        'Purchase request: initiate request, initiate response, purchase request, purchase response.',
        'Payment authorisation: the gateway asks the card’s bank.',
        'Payment capture: the shop later asks for the money.',
        'PI is encrypted under a one-time key, inside a digital envelope for the gateway.',
      ],
      {
        send: [
          ['A', 'B', 'lock:OI + encrypted PI'],
          ['B', 'G', 'lock:Encrypted PI'],
          ['G', 'B', 'doc:Approved'],
          ['B', 'A', 'doc:Order confirmed'],
        ],
      },
    ),
  ],
};
export default lesson;
