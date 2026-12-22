// What each lesson is, how it follows from the one before, and where its facts can be checked.
const SLIDES = (n: number) => [
  `Stallings lecture slides, ch. ${n}`,
  `https://www.cise.ufl.edu/~nemo/crypto/slides/ch${String(n).padStart(2, '0')}`,
];
const RFC = (n: number, name: string) => [`RFC ${n}: ${name}`, `https://www.rfc-editor.org/rfc/rfc${n}`];
const NIST = (name: string, path: string) => [name, `https://nvlpubs.nist.gov/nistpubs/${path}.pdf`];
const SOURCES: Record<string, string[]> = {
  des: ['FIPS 46-3: DES', 'https://csrc.nist.gov/files/pubs/fips/46-3/final/docs/fips46-3.pdf'],
  aes: NIST('FIPS 197: AES', 'FIPS/NIST.FIPS.197-upd1'),
  sha: NIST('FIPS 180-4: Secure Hash Standard', 'FIPS/NIST.FIPS.180-4'),
  sha3: NIST('FIPS 202: SHA-3', 'FIPS/NIST.FIPS.202'),
  dss: NIST('FIPS 186-4: DSS with DSA', 'FIPS/NIST.FIPS.186-4'),
  dss5: NIST('FIPS 186-5: current DSS', 'FIPS/NIST.FIPS.186-5'),
  modes: NIST('SP 800-38A: modes of operation', 'Legacy/SP/nistspecialpublication800-38a'),
  cmac: NIST('SP 800-38B: CMAC', 'SpecialPublications/NIST.SP.800-38b'),
  sizes: NIST('SP 800-57: key sizes', 'SpecialPublications/NIST.SP.800-57pt1r5'),
  tdea: NIST('SP 800-131A: algorithm status', 'SpecialPublications/NIST.SP.800-131Ar2'),
  fw: NIST('SP 800-41: firewalls', 'Legacy/SP/nistspecialpublication800-41r1'),
  ids: NIST('SP 800-94: intrusion detection', 'Legacy/SP/nistspecialpublication800-94'),
  x800: ['ITU-T X.800: security architecture', 'https://www.itu.int/rec/T-REC-X.800-199103-I'],
  glossary: RFC(4949, 'Internet security glossary'),
  blowfish: ['Schneier: Blowfish paper', 'https://www.schneier.com/academic/archives/1994/09/description_of_a_new.html'],
  sha1: ['NIST on the SHA-1 collision', 'https://csrc.nist.gov/news/2017/research-results-on-sha-1-collisions'],
  ntu: [
    'National Taiwan University: ECC slides',
    'https://im.ntu.edu.tw/~tsay/dokuwiki/lib/exe/fetch.php?media=courses%3Ais2016%3Aecc.pdf',
  ],
  basrah: ['University of Basrah: ECC notes', 'https://faculty.uobasrah.edu.iq/uploads/teaching/1688286307.pdf'],
  fw10: ['SP 800-10: firewall designs', 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-10.pdf'],
  fwcfg: ['BrainKart: firewall configurations', 'https://www.brainkart.com/article/Firewall-configurations_8373/'],
  blp: ['University of Waterloo: Bell-LaPadula and Biba', 'https://crysp.uwaterloo.ca/courses/cs489/F07-lectures/lecture09.pdf'],
  mail: ['Columbia University: e-mail security slides', 'http://www.cs.columbia.edu/~hgs/teaching/security/slides/email1.pdf'],
  reflect: ['Paxson: reflector attacks', 'https://cs.fit.edu/~pkc/id/related/paxson-ccr01.pdf'],
  worm: ['Zou and others: phases of a worm', 'https://www.cs.unc.edu/~jeffay/courses/nidsS05/detection/towsley-wormearlydetect-TON.pdf'],
  set: ['Cambridge: overview of SET', 'https://www.cl.cam.ac.uk/~lcp/papers/Auth/SET-overview-2002.pdf'],
  owasp: ['OWASP Top 10:2025', 'https://owasp.org/Top10/2025/'],
  cwe: ['MITRE: 2025 CWE Top 25', 'https://cwe.mitre.org/top25/archive/2025/2025_cwe_top25.html'],
  rfc1321: RFC(1321, 'MD5'),
  rfc2104: RFC(2104, 'HMAC'),
  rfc4493: RFC(4493, 'AES-CMAC'),
  rfc2040: RFC(2040, 'RC5'),
  rfc4120: RFC(4120, 'Kerberos V5'),
  rfc5280: RFC(5280, 'X.509 certificates and CRLs'),
  rfc6960: RFC(6960, 'OCSP'),
  rfc1928: RFC(1928, 'SOCKS'),
  rfc4301: RFC(4301, 'IPsec architecture'),
  rfc4302: RFC(4302, 'Authentication Header'),
  rfc4303: RFC(4303, 'ESP'),
  rfc2408: RFC(2408, 'ISAKMP'),
  rfc2409: RFC(2409, 'IKE'),
  rfc2412: RFC(2412, 'Oakley'),
  rfc7296: RFC(7296, 'IKEv2'),
  rfc4880: RFC(4880, 'OpenPGP'),
  rfc2045: RFC(2045, 'MIME'),
  rfc8551: RFC(8551, 'S/MIME'),
  rfc6101: RFC(6101, 'SSL 3.0'),
  rfc5246: RFC(5246, 'TLS 1.2'),
  rfc8446: RFC(8446, 'TLS 1.3'),
  rfc8996: RFC(8996, 'retiring TLS 1.0 and 1.1'),
};
export interface Guide {
  full: string;
  what: string;
  why: string;
  uses: string[];
  sources: string[][];
}
// id | full form | what it is | how it follows from earlier lessons | lessons it builds on | sources
const TABLE = `
bits||The notation for everything that follows: bytes, hex digits and fixed-size blocks.|A quick refresher. Skip it if you read hex comfortably.||1
xor|Exclusive OR|Bitwise addition mod 2, the operation that mixes a key into data in almost every cipher here.|Bytes are the data. XOR is the simplest way to combine them with a key.|bits|2
packet||How TCP, IP and link headers wrap your data, and what each router can see.|XOR protects data in principle. This shows where the data is exposed in practice.||1
attacks||The passive and active attacks from the OSI security architecture.|You have seen that any router can touch your packets. These are the six things an attacker can do with that access.|packet|x800,glossary,1
osi|Open Systems Interconnection|ITU-T X.800, the standard vocabulary of attacks, services and mechanisms.|You know the attacks. X.800 names the services that counter them and the mechanisms that implement those services.|attacks|x800,1
netmodel||The general model of two principals, an opponent and a shared secret.|Services and mechanisms were abstract. This model puts them into a working design.|osi|1
symmetric||Encryption where both sides share one secret key, and how attacks on it are classified.|The model needs a keyed transformation. Symmetric encryption is the oldest kind.|netmodel,xor|2
caesar||A substitution cipher that shifts each letter by a fixed key.|This is the simplest instance of the symmetric model, and it shows both ways to break one: brute force and frequency analysis.|symmetric|2
playfair||A substitution cipher on pairs of letters, using a 5 × 5 key matrix.|Caesar fell to single-letter frequencies. Playfair encrypts digrams to hide them.|caesar|2
hill||A substitution cipher on blocks of m letters, using matrix multiplication mod 26.|Playfair handles 2 letters at a time. Hill handles any block size with linear algebra, and that linearity breaks it.|playfair|2
vigenere||Polyalphabetic substitution, and the one-time pad as its limiting case.|Another way to flatten frequencies: change the shift at every letter. Taken to its limit, this gives perfect secrecy.|caesar|2
transpose||Ciphers that permute the positions of letters and leave the letters unchanged.|All the ciphers so far substitute letters. This is the other basic operation, and modern block ciphers alternate the two.|caesar|2
stego||Hiding the existence of a message inside other data.|Ciphers hide the meaning of a message. This hides the message, and it closes the classical part of the unit.|bits|2
modular||Arithmetic on remainders mod n, including which numbers have inverses.|You used mod 26 in every classical cipher. Public-key cryptography needs the full theory, and it starts here.|hill|4
primes||The sieve, unique factorisation and coprimality.|Inverses mod n depend on common factors, and those come from prime factorisation.|modular|8
euclid||Computing gcd without factoring, and finding modular inverses.|Factoring is slow. Euclid’s algorithm tests coprimality and finds inverses quickly.|modular,primes|4
groups||The algebraic structures that ciphers compute in.|Addition and multiplication mod n obey fixed rules. Naming those rules lets the same algorithm run on numbers, polynomials or curve points.|modular|4
field|Galois field ‹GF(2^n)›|Arithmetic on bytes in which every non-zero byte has an inverse.|‹Z_p› is a field only for prime p, and 256 is not prime. AES needs a field with exactly 256 elements, so it uses polynomials.|groups,xor|4,aes
fermat||Two theorems about powers mod n, and Euler’s totient function.|Back to integers. RSA and primality testing both depend on how powers behave mod n.|modular,primes|8
primality|Miller-Rabin test|A fast probabilistic test for whether a large number is prime.|Fermat’s theorem says what primes must satisfy. Miller-Rabin turns that into a test.|fermat|8
crt|Chinese remainder theorem (CRT)|Rebuilding a number from its remainders mod coprime moduli.|You can now find large primes. When ‹n = pq›, this theorem splits work mod n into faster work mod p and mod q.|euclid|8
dlog||Primitive roots, and the difficulty of inverting modular exponentiation.|Factoring is one hard problem. This is the other, and Diffie-Hellman, ElGamal and DSS rest on it.|fermat|8
blocks||How to build a strong cipher from many weak rounds: Shannon’s goals and the Feistel network.|Classical ciphers used one substitution or one transposition. A modern block cipher repeats both, keyed, for many rounds.|transpose,xor|3
sdes|Simplified Data Encryption Standard|A teaching cipher with the structure of DES: 8-bit block, 10-bit key, 2 rounds.|This applies the Feistel network at a size you can work through by hand, and exams often ask you to.|blocks|3
des|Data Encryption Standard|The US standard block cipher from 1977: 64-bit block, 56-bit key, 16 Feistel rounds.|Same steps as S-DES, scaled up: a larger block, eight S-boxes and 16 rounds.|sdes|des,3
triple|3DES, Triple Data Encryption Algorithm (TDEA)|DES applied three times to lengthen its key.|The 56-bit DES key can be brute-forced. The quickest repair was to run DES more than once, and twice is not enough.|des|6,tdea
aes|Advanced Encryption Standard|The NIST standard block cipher since 2001 (Rijndael): 128-bit block, 128, 192 or 256-bit key.|3DES is slow and keeps a 64-bit block. AES replaced it with a new design that is not a Feistel network and works on bytes in ‹GF(2^8)›.|field,des|aes,5
expand||How AES turns one 16-byte key into 11 round keys.|Every AES round used its own round key. This is where those keys come from.|aes|aes,5
blowfish||Schneier’s 64-bit Feistel cipher with key-dependent S-boxes and a variable key length.|AES has fixed public S-boxes. Blowfish, from 1993, generates its S-boxes from the key.|blocks|blowfish
rc5|Rivest Cipher 5|A parameterised cipher built from addition, XOR and data-dependent rotation.|DES, AES and Blowfish all rely on S-boxes. RC5 gets its non-linearity from rotations.|blocks|rfc2040
modes||ECB, CBC, CFB, OFB and CTR: how to encrypt data longer than one block.|All these ciphers encrypt a single block. Real messages are longer, and how you chain the blocks decides whether patterns leak.|aes,xor|modes,6
public||Encryption with two related keys, one public and one private.|Every cipher so far needs a secret that both sides already share. This removes that requirement.|symmetric|9
rsa|Rivest, Shamir and Adleman|The first widely used public-key algorithm, based on factoring.|You know the requirements for a public-key system. RSA meets them using Euler’s theorem.|public,fermat,euclid|9
keymgmt||Ways to distribute public keys, and to use them to distribute session keys.|RSA works only if you have the right public key. Here is how to be sure whose key it is.|rsa|14
dh|Diffie-Hellman key exchange|Agreeing on a shared secret over a public channel, based on discrete logarithms.|RSA can transport a session key. Diffie-Hellman lets both sides create one together.|dlog|10
ec|Elliptic curve cryptography (ECC)|A group of points on a curve, where the discrete log problem is harder than mod p.|Diffie-Hellman works in any group. This group gives equal security with much shorter keys.|dh,groups|10,sizes
ecdh|Elliptic curve Diffie-Hellman (ECDH)|Key exchange with point multiplication in place of exponentiation.|Same protocol as Diffie-Hellman, now in the curve group you just built.|dh,ec|10,ntu,basrah
ecelgamal||Public-key encryption of a point, using a one-time mask.|ECDH produces a shared secret. ElGamal uses one to encrypt a message.|ecdh|10,basrah
authfn||What message authentication must guarantee, and three ways to provide it.|Unit 2 kept messages secret. Secrecy does not stop a message being forged or altered, which is the subject of Unit 3.|attacks,public|12
mac|Message authentication code|A short keyed tag that proves origin and integrity.|Encryption is an awkward way to authenticate. A MAC does that job directly.|authfn|12
hash||Functions that map any input to a short digest, and the properties they need.|A MAC needs a key. A hash has none, and it is the building block for HMAC and for signatures.|authfn|11
hashsec||Birthday attacks, and how long a digest or a key must be.|You saw the three properties a hash needs. This measures how much work it takes to break each one.|hash|11,sha1
md5|Message Digest 5|Rivest’s 128-bit hash from 1991, now broken.|A first real hash with the Merkle-Damgård structure. Its short digest is one of its problems, as the birthday bound predicts.|hash|rfc1321
sha|Secure Hash Algorithm|The NIST hash family, traced here with SHA-512.|SHA keeps the MD5 structure, with a longer digest, more rounds and a stronger message schedule.|md5|sha,sha3,11
hmac|Hash-based message authentication code|The standard way to build a MAC from a hash function.|You have a strong hash and need a keyed tag. Simply prepending the key is unsafe, so HMAC hashes twice.|mac,sha|rfc2104,12
cmac|Cipher-based message authentication code|A MAC built from a block cipher in CBC mode.|HMAC builds a MAC from a hash. CMAC builds one from AES.|mac,modes,field|rfc4493,cmac,12
signatures||What a digital signature must guarantee, and protocols that prove who is present.|With a MAC, both sides hold the key, so neither can prove who wrote a message. A signature can.|mac,public|13,15
rsasign||Signing a hash with the RSA private key.|The most direct way to build a signature: run RSA with the key roles reversed.|rsa,hash,signatures|13,dss5
elgsign||A signature scheme based on discrete logarithms, with a random value per signature.|RSA signatures rest on factoring. This is the discrete log alternative, and DSA grew out of it.|dlog,signatures|13
schnorr||A discrete log signature in a small subgroup, with most work done in advance.|ElGamal signatures are as long as p. Working in a subgroup of order q shortens them.|elgsign|13
dss|Digital Signature Standard and Digital Signature Algorithm|The NIST signature standard and its original algorithm.|DSA combines ElGamal’s equation with Schnorr’s subgroup.|elgsign,schnorr|dss,dss5,13
ecdsa|Elliptic Curve Digital Signature Algorithm|DSA over an elliptic curve group.|Replace the subgroup mod p with curve points, and signatures and keys get shorter again.|dss,ec|dss5
kerberos||A trusted third-party service for authenticating users to servers, using only symmetric encryption.|Unit 3 ended with authentication protocols. Kerberos is Needham-Schroeder turned into a real system.|signatures,symmetric|rfc4120,15
x509||The standard format for public-key certificates, and how chains of them are verified.|Kerberos needs an online server for every login. Certificates let anyone verify a key offline.|keymgmt,rsasign|rfc5280,rfc6960,14
firewall||What a firewall controls, and what it cannot.|Kerberos and X.509 establish who someone is. A firewall decides which traffic is allowed in at all.|packet|fw,22
fwtypes||Packet filters, stateful inspection, application proxies and circuit-level gateways.|You know what a firewall should control. These types differ in how much of the traffic they examine.|firewall|fw,rfc1928,22
fwdesign||Three ways to place routers and a bastion host.|One device is a single point of failure. These designs combine the types you just saw.|fwtypes|22,fw10,fwcfg
set|Secure Electronic Transaction|A protocol for card payments that hides the card from the merchant and the order from the bank.|An application of certificates, envelopes and signatures together in one protocol.|x509,rsasign|set,glossary
ids|Intrusion detection system (IDS)|Detecting attackers who are already inside, and protecting password files.|Firewalls fail sometimes. This is the second line of defence.|firewall|ids,20
viruses||Classes of malware, how viruses and worms spread, and DDoS attacks.|Intruders can be people or programs. This lesson covers the programs.|ids|21,worm,reflect
counter||Virus scanners, sandboxed analysis and DDoS defences.|Each concealment technique you just saw led to a new kind of scanner.|viruses|21
trusted||Multilevel security, Bell-LaPadula and the reference monitor.|Scanners look for known Trojans. A trusted system limits what any Trojan can do.|viruses|glossary,blp
coding||Buffer overflow, SQL injection and cross-site scripting, with their fixes.|Attackers get in through bugs in programs. These are the most common ones, and how to avoid writing them.|viruses|cwe,owasp
owasp|Open Worldwide Application Security Project|Two ranked lists of common security failures.|You saw three vulnerabilities in detail. These lists show where they rank among all the others.|coding|owasp,cwe
email||How e-mail travels, how it is attacked, and what services it needs.|Units 2 and 3 gave the building blocks. Unit 5 assembles them into real protocols, starting with e-mail.|attacks|18,mail
protect||General constructions for private, authenticated e-mail.|You know the services e-mail needs. Here is how to build each one from encryption, hashes and signatures.|email,rsa,rsasign|18,mail
pgp|Pretty Good Privacy|A complete e-mail security package with decentralised trust.|PGP is the first real system that uses every construction from the last lesson.|protect|rfc4880,18
smime|Secure/Multipurpose Internet Mail Extensions|The e-mail security standard built on X.509 certificates.|The same services as PGP, with trust that comes from CAs.|pgp,x509|rfc8551,rfc2045,18
ipsec|IP Security|Security for every IP packet, below the applications.|PGP and S/MIME protect one application. IPsec protects all of them at once.|packet|rfc4301,19
ah|Authentication Header (AH)|The IPsec protocol for integrity and origin authentication.|You know the two IPsec modes. AH is the simpler of its two protocols.|ipsec,hmac|rfc4302,19
esp|Encapsulating Security Payload (ESP)|The IPsec protocol for confidentiality, with optional integrity.|AH does not hide anything. ESP does.|ah,modes|rfc4303,19
ike|Internet Key Exchange, with the Internet Security Association and Key Management Protocol|How IPsec peers authenticate and agree on keys.|AH and ESP assume that keys exist. IKE creates them with Diffie-Hellman.|dh,ipsec|rfc2408,rfc2409,rfc2412,rfc7296
tlsrec|Secure Sockets Layer and Transport Layer Security|How TLS protects application data once keys exist.|IPsec works below TCP. TLS works above it, inside the application, which is why every browser uses it.|hmac,modes|rfc6101,rfc5246,rfc8996,16
handshake|Transport Layer Security (TLS) handshake|How a client and server authenticate and derive the keys that the record layer uses.|The record protocol assumed keys. The handshake makes them, using certificates, Diffie-Hellman, hashes and MACs from all five units.|tlsrec,x509,dh|rfc5246,rfc8446,16`;
export const GUIDE: Record<string, Guide> = Object.fromEntries(
  TABLE.trim()
    .split('\n')
    .map((l) => {
      const [id, full, what, why, uses, src] = l.split('|');
      return [
        id,
        {
          full,
          what,
          why,
          uses: uses ? uses.split(',') : [],
          sources: src.split(',').map((k) => (/^\d+$/.test(k) ? SLIDES(+k) : SOURCES[k])),
        },
      ];
    }),
);

/** Every abbreviation the lessons use, with its full form. */
export const TERMS: Record<string, string> = Object.fromEntries(
  `
3DES|Triple DES, also called the Triple Data Encryption Algorithm
AEAD|Authenticated Encryption with Associated Data. One operation that encrypts and authenticates.
AES|Advanced Encryption Standard
AH|Authentication Header, an IPsec protocol
AS|Authentication Server, the Kerberos login server
ASLR|Address Space Layout Randomisation
ASCII|American Standard Code for Information Interchange
CA|Certification Authority, which issues certificates
CBC|Cipher Block Chaining mode
CFB|Cipher Feedback mode
CMAC|Cipher-based Message Authentication Code
CIA|Confidentiality, Integrity, Availability
CPU|Central Processing Unit
CRC|Cyclic Redundancy Check, an error-detecting code
CRL|Certificate Revocation List
CRT|Chinese Remainder Theorem
CSRF|Cross-Site Request Forgery
CTR|Counter mode
CWE|Common Weakness Enumeration
DDoS|Distributed Denial of Service
DES|Data Encryption Standard
DMZ|Demilitarised Zone, a network between two firewalls
DSA|Digital Signature Algorithm
DSS|Digital Signature Standard
DS|Dual Signature, in SET
EDE|Encrypt, Decrypt, Encrypt: the order of operations in triple DES
ECB|Electronic Codebook mode
ECC|Elliptic Curve Cryptography
ECDLP|Elliptic Curve Discrete Logarithm Problem
ECDSA|Elliptic Curve Digital Signature Algorithm
ESP|Encapsulating Security Payload, an IPsec protocol
FCS|Frame Check Sequence, a checksum
FIPS|Federal Information Processing Standard, published by NIST
GCM|Galois/Counter Mode, a mode that also authenticates
HMAC|Hash-based Message Authentication Code
HTTP|Hypertext Transfer Protocol
HTTPS|HTTP Secure, which is HTTP over TLS
ICV|Integrity Check Value, the MAC carried in an IPsec packet
ICMP|Internet Control Message Protocol, used by ping
IKE|Internet Key Exchange
ID|Identifier
IDEA|International Data Encryption Algorithm
IMAP|Internet Message Access Protocol
IP|Internet Protocol
IPsec|IP Security
ISAKMP|Internet Security Association and Key Management Protocol
ITU|International Telecommunication Union
IV|Initialisation Vector, a starting value for a chained mode
KDC|Key Distribution Centre
LSB|Least Significant Bit
MAC|Message Authentication Code
MD5|Message Digest 5
MIME|Multipurpose Internet Mail Extensions
MODP|Modular exponentiation group, used for Diffie-Hellman
NAT|Network Address Translation
NIST|National Institute of Standards and Technology (USA)
OCSP|Online Certificate Status Protocol
OAEP|Optimal Asymmetric Encryption Padding, for RSA encryption
OFB|Output Feedback mode
OI|Order Information, in SET
OIMD|Order Information Message Digest
OSI|Open Systems Interconnection
OWASP|Open Worldwide Application Security Project
PCBC|Propagating Cipher Block Chaining mode, used by Kerberos 4
PGP|Pretty Good Privacy
PI|Payment Information, in SET
PIMD|Payment Information Message Digest
POMD|Payment Order Message Digest
PKCS|Public-Key Cryptography Standards
POP3|Post Office Protocol, version 3
PR|Private key
PU|Public key
PRF|Pseudorandom Function
PSS|Probabilistic Signature Scheme
RC5|Rivest Cipher 5
RC4|Rivest Cipher 4, a stream cipher
RC6|Rivest Cipher 6, an AES finalist
RFC|Request for Comments, an Internet standards document
RSA|Rivest, Shamir and Adleman, its inventors
SA|Security Association, a one-way IPsec agreement
SAD|Security Association Database
SANS|SysAdmin, Audit, Network and Security Institute
SET|Secure Electronic Transaction
S-DES|Simplified DES, a teaching cipher
SHA|Secure Hash Algorithm
SMTP|Simple Mail Transfer Protocol
SPD|Security Policy Database
SPI|Security Parameters Index, which identifies an SA
SQL|Structured Query Language
SSL|Secure Sockets Layer, the predecessor of TLS
S/MIME|Secure/Multipurpose Internet Mail Extensions
SYN|Synchronise, the first packet of a TCP connection
TCP|Transmission Control Protocol
TGS|Ticket-Granting Server, in Kerberos
TGT|Ticket-Granting Ticket, in Kerberos
TLS|Transport Layer Security
TTL|Time To Live, a hop counter in the IP header
UDP|User Datagram Protocol
VPN|Virtual Private Network
XOR|Exclusive OR, addition mod 2
XSS|Cross-Site Scripting
`
    .trim()
    .split('\n')
    .map((l) => l.split('|') as [string, string]),
);
