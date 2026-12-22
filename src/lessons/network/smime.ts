import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    packet(
      'MIME',
      'RFC 822 mail carries only ASCII text. MIME adds headers that declare a content type and a transfer encoding, so mail can carry any data.',
      [
        'RFC 5322 is the basic format. MIME is RFC 2045 to 2049.',
        'MIME headers: Version, Content-Type, Content-Transfer-Encoding, Content-ID, Content-Description.',
        'SMTP limits it fixes: no binary files, no other alphabets, size limits.',
      ],
      [['M', 'Text', WHITE, 200]],
      [
        ['H', 'MIME label', BLUE, 120],
        ['M', 'Text', WHITE, 160],
        ['P', 'Picture', TEAL, 130],
      ],
    ),
    pillars(
      'S/MIME functions',
      'S/MIME adds cryptographic content types to MIME. Click each one.',
      ['Content types: application/pkcs7-mime and multipart/signed.', 'S/MIME is built into Outlook, Apple Mail and others.'],
      [
        { name: 'Enveloped', text: 'encrypted content plus the session key encrypted for each recipient.', mat: AMBER, tall: 80 },
        {
          name: 'Signed',
          text: 'content and signature are both base64 encoded, so only S/MIME software can read it.',
          mat: CORAL,
          tall: 80,
        },
        {
          name: 'Clear-signed',
          text: 'only the signature is base64 encoded, so any mail client can read the content.',
          mat: TEAL,
          tall: 80,
        },
        { name: 'Both', text: 'signed and enveloped, one inside the other in either order.', mat: BLUE, tall: 80 },
      ],
    ),
    packet(
      'Creating envelopedData',
      'Encrypt the content under a one-time session key. For each recipient, encrypt that key with the public key from their certificate, then encode the result in base64.',
      [
        'EnvelopedData: RecipientInfo blocks, then the encrypted content.',
        'RecipientInfo holds the certificate ID, the algorithm and the encrypted session key.',
      ],
      [['M', 'Content', WHITE, 230]],
      [
        ['R', 'Reader’s ID + key', AMBER, 180],
        ['M', 'Encrypted content', NAVY, 230],
      ],
    ),
    packet(
      'Creating signedData',
      'Hash the content, sign the digest with the sender’s private key, and attach the sender’s certificate so the recipient can verify it.',
      [
        'SignedData: algorithm, content, certificate, SignerInfo.',
        'SHA and RSA or DSS. The word MUST means every program has to support it, SHOULD means it is advised.',
      ],
      [['M', 'Content', WHITE, 230]],
      [
        ['M', 'Content', WHITE, 230],
        ['C', 'Certificate', TEAL, 130],
        ['S', 'Signature', CORAL, 120],
      ],
    ),
    step(
      'PGP and S/MIME compared',
      'They offer the same services. The main difference is trust: PGP users vouch for each other’s keys, while S/MIME relies on X.509 certificates from CAs.',
      [
        'S/MIME uses X.509 version 3 certificates and a mix of CA hierarchy and local trust lists.',
        'Certificate classes 1, 2 and 3 (VeriSign) mean stronger checks of who you are.',
      ],
      2.6,
      (t) =>
        look(
          [
            ['', 'PGP', 'S/MIME'],
            ['trust', 'web of trust', 'authorities'],
            ['certificate', 'PGP key', 'X.509'],
            ['text form', 'radix-64', 'base64'],
            ['used by', 'individuals', 'companies'],
          ],
          { w: [120, 160, 150], h: 42, size: 18, show: (r) => t > 0.2 + r * 0.45, hi: (r) => (!r ? BLUE : null) },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
