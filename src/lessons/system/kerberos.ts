import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { step } from '../../draw/scenes/step.ts';

const KC: Cast = {
  A: ['Alice', BLUE, -310, -20],
  K: ['AS', NAVY, -120, -165],
  T: ['TGS', AMBER, 78, -165],
  B: ['File server', TEAL, 235, -20],
};

const lesson: Lesson = {
  steps: [
    beat(
      KC,
      'The setting',
      'Users on workstations need many services across an untrusted network, with a single login. Kerberos adds an authentication server (AS) and a ticket-granting server (TGS).',
      [
        'Kerberos: authentication service from MIT Project Athena.',
        'Needs: secure, reliable, transparent, scalable.',
        'It uses only secret key encryption. The AS and TGS together form the key distribution centre.',
      ],
      {},
    ),
    beat(
      KC,
      'AS exchange: get the TGT',
      'The client sends its ID in the clear. The AS returns a session key and a ticket-granting ticket, encrypted under a key derived from the user’s password.',
      [
        '1. C → AS: IDc || IDtgs || TS1.',
        '2. AS → C: E(Kc, [Kc,tgs || IDtgs || TS2 || Lifetime2 || Ticket_tgs]).',
        'Kc is made from her password. The password itself never crosses the network.',
        'Ticket_tgs = E(Ktgs, [Kc,tgs || IDc || ADc || IDtgs || TS2 || Lifetime2]).',
      ],
      {
        send: [
          ['A', 'K', 'msg:I am Alice'],
          ['K', 'A', 'ticket:TGT + session key'],
        ],
      },
    ),
    beat(
      KC,
      'TGS exchange: get a service ticket',
      'The client sends the TGT with a fresh authenticator. The TGS returns a ticket for the requested server and a new session key.',
      [
        '3. C → TGS: ‹ID_v ∥ Ticket_{tgs} ∥ Authenticator_c›.',
        '4. TGS → C: E(Kc,tgs, [Kc,v || IDv || TS4 || Ticket_v]).',
        'The authenticator holds her name and the time, encrypted under the session key. It is used once and lives briefly.',
      ],
      {
        hold: { A: ['ticket:TGT'] },
        send: [
          ['A', 'T', 'ticket:TGT'],
          ['T', 'A', 'ticket:Service ticket + key'],
        ],
      },
    ),
    beat(
      KC,
      'Client/server exchange',
      'The server opens the ticket with its own key ‹K_v› and checks the authenticator. It returns ‹TS_5 + 1› under the session key, which authenticates the server too.',
      [
        '5. C → V: ‹Ticket_v ∥ Authenticator_c›.',
        '6. V → C: E(Kc,v, [TS5 + 1]). This gives mutual authentication.',
        'Ticket_v = E(Kv, [Kc,v || IDc || ADc || IDv || TS4 || Lifetime4]).',
      ],
      {
        hold: { A: ['ticket:Service ticket'] },
        send: [
          ['A', 'B', 'ticket:Service ticket'],
          ['B', 'A', 'lock:TS5 + 1'],
        ],
      },
    ),
    beat(
      { ...KC, E: ['Eve', CORAL, -40, 60] },
      'Why a stolen ticket fails',
      'Tickets can be captured, but each use needs an authenticator encrypted under the session key. Eve does not have that key, and authenticators expire quickly.',
      [
        'Tickets carry the user’s name, address and a lifetime.',
        'Without the session key she cannot make a fresh authenticator.',
        'Limits: all clocks must agree, and a weak password can still be guessed offline.',
      ],
      {
        hold: { A: ['ticket:Service ticket'] },
        send: [
          ['A', 'E', 'ticket:Copy'],
          ['E', 'B', 'bad:Ticket, no key'],
        ],
      },
    ),
    step(
      'Version 4 and version 5',
      'Version 5 (RFC 4120) removes environmental limits and technical weaknesses of version 4. This comparison is a standard exam question.',
      [
        'A realm is one Kerberos server with its users and application servers.',
        'Between realms, the two Kerberos servers must share a secret key.',
        'V5 also drops double encryption and PCBC mode, and adds subsession keys and pre-authentication.',
      ],
      3,
      (t) =>
        look(
          [
            ['', 'Version 4', 'Version 5'],
            ['cipher', 'DES only', 'any'],
            ['address', 'IP only', 'any type'],
            ['byte order', 'sender picks', 'ASN.1, BER'],
            ['lifetime', 'max 21 hours', 'start and end'],
            ['forwarding', 'no', 'yes'],
            ['realms', 'N² pairs', 'fewer links'],
          ],
          { w: [120, 150, 150], h: 36, size: 17, show: (r) => t > 0.2 + r * 0.38, hi: (r, c) => (!r ? BLUE : c === 2 ? TEAL : null) },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
