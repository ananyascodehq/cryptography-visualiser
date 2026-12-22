import { ORDER } from '../course.ts';
import type { Lesson } from '../lesson.ts';
import { AES } from './aes.ts';
import { BLOCKS, SDES, DES, TRIPLE, EXPAND, BLOWFISH, RC5, MODES } from './blocks.ts';
import { CAESAR, PLAYFAIR, HILL, VIGENERE, TRANSPOSE, STEGO } from './classic.ts';
import { BITS, XOR, PRIMES, PACKET } from './foundations.ts';
import { AUTHFN, MAC, HASH, HASHSEC, MD5, SHA, HMAC, CMAC } from './hash.ts';
import { ATTACKS, OSI, NETMODEL, SYMMETRIC } from './intro.ts';
import { PUBLIC, KEYMGMT, DH, EC, ECDH, ECEL } from './keys.ts';
import { GROUPS, MODULAR, EUCLID, FIELD, FERMAT, PRIMALITY, CRT, DLOG } from './numbers.ts';
import { RSA } from './rsa.ts';
import { KERBEROS, X509, FIREWALL, FWTYPES, FWDESIGN, SET, IDS, VIRUSES, COUNTER, TRUSTED, CODING, OWASP } from './security.ts';
import { SIGNATURES, RSASIGN, ELGSIGN, SCHNORR, DSS, ECDSA } from './sign.ts';
import { EMAIL, PROTECT, PGP, SMIME, IPSEC, AH, ESP, IKE, TLSREC, HANDSHAKE } from './web.ts';
const place = (l: Lesson) => ORDER.findIndex((o) => o.title === l.title);
/** in course order, which course.ts decides */
export const LESSONS: Lesson[] = [BITS, XOR, PRIMES, PACKET, ATTACKS, OSI, NETMODEL, SYMMETRIC, CAESAR, PLAYFAIR, HILL, VIGENERE, TRANSPOSE, STEGO, GROUPS, MODULAR, EUCLID, FIELD, FERMAT, PRIMALITY, CRT, DLOG, BLOCKS, SDES, DES, TRIPLE, AES, EXPAND, BLOWFISH, RC5, MODES, PUBLIC, RSA, KEYMGMT, DH, EC, ECDH, ECEL, AUTHFN, MAC, HASH, HASHSEC, MD5, SHA, HMAC, CMAC, SIGNATURES, RSASIGN, ELGSIGN, SCHNORR, DSS, ECDSA, KERBEROS, X509, FIREWALL, FWTYPES, FWDESIGN, SET, IDS, VIRUSES, COUNTER, TRUSTED, CODING, OWASP, EMAIL, PROTECT, PGP, SMIME, IPSEC, AH, ESP, IKE, TLSREC, HANDSHAKE].sort((a, b) => place(a) - place(b));
