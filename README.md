# Cryptography, one move at a time

An animated course in cryptography and network security. It has 74 short lessons in teaching order, from classical ciphers to TLS 1.3. Each step of a lesson makes one move on screen and explains it in a sentence or two.

**Open it: https://ananyascodehq.github.io/cryptography-visualiser/**

![The course page, with numbered lessons in each unit](docs/home.png)

## What is inside

| Unit | Topics |
|---|---|
| Refresher (optional) | Hex, XOR, how a packet travels |
| 1. Introduction | Attacks and services, classical ciphers, number theory |
| 2. Encryption | DES, 3DES, AES, Blowfish, RC5, modes of operation, RSA, Diffie-Hellman, elliptic curves |
| 3. Hashes and signatures | MACs, birthday attacks, MD5, SHA-512, HMAC, CMAC, ElGamal, Schnorr, DSA, ECDSA |
| 4. System security | Kerberos, X.509, firewalls, SET, intrusion detection, malware, trusted systems, secure coding |
| 5. E-mail, IP and web | PGP, S/MIME, IPsec, IKE, TLS |

Every lesson opens with its full form, what it is, how it follows from the lesson before, which lessons it builds on, and links to check the facts. Inside a lesson:

- **Next** and **Back** (or the arrow keys) move one step.
- **Exam notes** lists the formulas and facts for that step.
- Underlined abbreviations show their full form when clicked.
- Many lessons let you change the message, key or numbers.

![RSA encryption, one step of a lesson](docs/rsa.png)

![The page that introduces DES](docs/lesson-page.png)

## Where the facts come from

- The order follows Stallings, *Cryptography and Network Security* (6th edition).
- Facts were checked against NIST standards, RFCs, ITU-T X.800 and university lecture slides for Stallings. Each lesson links to its own sources.
- Values on screen are computed by the code in `src/`, not typed in. Tests compare the ciphers and hashes with published test vectors and with Node's own crypto module.

Not confirmed against a source:

- The book itself was not available, so wording and page order were not compared with it.
- The worked examples on the curves E₂₁₁(0, −4) and E₂₅₇(0, −4) are computed, not copied. The base point (2, 2) on E₂₁₁ has order 241. If your edition prints another number, trust the calculation and ask your teacher which one is expected.
- A few general descriptions, such as the screened host and screened subnet firewall designs, are common teaching material that the linked standards do not spell out.

The small numbers in the examples are for learning. Do not use this code to protect real data.

## Run it on your computer

You need [Node.js](https://nodejs.org) 24 or newer.

```sh
npm install
npm run dev
```

Then open the address it prints.

```sh
npm test        # check every lesson, cipher and formula
npm run build   # make the site in dist/
```

A push to `main` runs the tests and publishes the site to GitHub Pages.

## How the code is laid out

| Path | What it holds |
|---|---|
| `src/course.ts` | Units, sections and lesson order |
| `src/guide.ts` | Full forms, links between lessons, sources |
| `src/lessons/` | The steps, captions, exam notes and scenes |
| `src/ciphers.ts`, `src/hashes.ts`, `src/curve.ts`, `src/aes.ts` | The algorithms |
| `src/math.ts` | Turns plain notation into MathML |
| `src/props.ts`, `src/engines.ts`, `src/art.ts` | The drawing kit |
| `src/App.tsx` | The pages and the lesson player |

Built with React, TypeScript and Vite. The pictures are plain SVG.
