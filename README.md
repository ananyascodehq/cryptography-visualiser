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

Every lesson opens with a picture that joins it to the lessons it grows out of, with a label on each trail for what is handed over. The steps and links to check the facts are one click away. There is a light and a dark theme. Inside a lesson:

- **Next** and **Back** (or the arrow keys) move one step.
- **Revision sheet** puts the comparison tables and exam notes of a unit on one page, ready to print.
- **Practice** has 16 worked problems, such as RSA, S-DES and point addition. The numbers are new each time, and every step is checked.
- **Exam notes** lists the formulas and facts for that step.
- Underlined abbreviations show their full form when clicked.
- On a phone, the magnifier doubles the picture. Drag it sideways to see the rest.
- Many lessons let you change the message, key or numbers.
- The list button (or the `/` key) opens every lesson, with a search box.
- The course page remembers where you stopped. This stays in your browser.

![RSA encryption, one step of a lesson](docs/rsa.png)

![The page that introduces DES](docs/lesson-page.png)

## Where the facts come from

- The order follows Stallings, *Cryptography and Network Security* (6th edition).
- Facts were checked against NIST standards, RFCs, ITU-T X.800 and university lecture slides for Stallings. Each lesson links to its own sources.
- Values on screen are computed by the code in `src/`, not typed in. Tests compare the ciphers and hashes with published test vectors and with Node's own crypto module.

Two things to know:

- The book itself was not available, so wording and page order were not compared with it.
- On the curve E₂₁₁(0, −4), some notes print 240G = O for G = (2, 2). The order is 241: 240G = (2, 209) = −G, so 241G = O.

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
| `src/course/` | Units, sections and lesson order (`course.ts`), full forms and sources (`guide.ts`), loading, progress and search |
| `src/lessons/<section>/<id>.ts` | One file per lesson: its steps, captions, exam notes and scenes |
| `src/crypto/` | The algorithms, with no drawing code |
| `src/draw/` | The drawing kit: shapes and props, scene builders, and formulas as MathML |
| `src/practice/` | The practice problems and how answers are checked |
| `src/pages/`, `src/ui/` | The pages, and the parts they share |
| `tests/` | Checks for every lesson, cipher and formula |

To add a lesson, write its file, list it in `course.ts` and describe it in `guide.ts`. The tests fail if one of the three is missing. `/sheet.html?ids=rsa` on the dev server shows every step of a lesson on one page.

Built with React, TypeScript and Vite. The pictures are plain SVG.
