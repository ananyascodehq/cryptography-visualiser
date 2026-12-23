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
  /** One sentence that carries the reader here from the lessons in `uses`. */
  why: string;
  /** The steps this lesson grows out of, and what each one gives it. */
  uses: { id: string; step: number; gives: string }[];
  sources: string[][];
}
// id | full form | what it is | how it follows from earlier lessons | steps it builds on = what they give it | sources
const TABLE = `
bits||The notation for everything that follows: bytes, hex digits and fixed-size blocks.|One byte, two hex digits, a 16-byte block. Everything later is written this way.||1
xor|Exclusive OR|Bitwise addition mod 2, the operation that mixes a key into data in almost every cipher here.|You can write data as bits. XOR mixes those bits with a key, and the same key takes it out again.|bits/1=Bits|2
packet||How TCP, IP and link headers wrap your data, and what each router can see.|XOR turns your message into ciphertext C. Now C has to cross a network, and every router on the way can read what it carries.|xor/2=Ciphertext C|1
attacks||The passive and active attacks from the OSI security architecture.|Your packet passes through routers you do not control. Here is what an attacker at one of them can do.|packet/4=Your packet|x800,glossary,1
osi|Open Systems Interconnection|ITU-T X.800, the standard vocabulary of attacks, services and mechanisms.|You have seen the attacks. X.800 names the services that stop them, and the mechanisms that provide those services.|attacks/3=Attacks|x800,1
netmodel||The general model of two principals, an opponent and a shared secret.|Services so far are only names. This puts them to work: Alice, Bob, a shared secret and an opponent.|osi/2=Services|1
symmetric||Encryption where both sides share one secret key, and how attacks on it are classified.|The model needs a change that only the key can undo. XOR with a key is one, and symmetric ciphers grow from that idea.|netmodel/2=Shared secret,xor/2=XOR|2
caesar||A substitution cipher that shifts each letter by a fixed key.|The simplest symmetric cipher. The key is a number, and encryption shifts every letter by it.|symmetric/1=Secret key|2
playfair||A substitution cipher on pairs of letters, using a 5 × 5 key matrix.|Caesar falls because E is still the most common letter, only renamed. Playfair encrypts letters in pairs to hide that.|caesar/4=Letter counts|2
hill||A substitution cipher on blocks of m letters, using matrix multiplication mod 26.|Playfair mixes two letters at a time. Hill mixes any number of them, with a matrix as the key.|playfair/5=Letter pairs|2
vigenere||Polyalphabetic substitution, and the one-time pad as its limiting case.|Caesar uses one shift for the whole message. Vigenère changes the shift at every letter.|caesar/2=One shift|2
transpose||Ciphers that permute the positions of letters and leave the letters unchanged.|Caesar changes the letters and keeps their order. Transposition keeps the letters and changes their order.|caesar/2=The letters|2
stego||Hiding the existence of a message inside other data.|A cipher hides what a message says. Here you hide that there is a message at all, in the lowest bit of each byte.|bits/1=Lowest bit|2
modular||Arithmetic on remainders mod n, including which numbers have inverses.|Hill worked mod 26, and its key needed an inverse. This is the full theory of both.|hill/4=mod 26|4
primes||The sieve, unique factorisation and coprimality.|A number has an inverse mod n only if it shares no factor with n, and factors are made of primes.|modular/4=Inverses|8
euclid||Computing gcd without factoring, and finding modular inverses.|Finding a common factor by factoring is slow. Euclid finds it by dividing, and gives you the inverse too.|modular/4=Inverses,primes/3=gcd|4
groups||The algebraic structures that ciphers compute in.|Adding and multiplying mod n follow fixed rules. Name the rules once, and they work for bytes and curves too.|modular/2=mod n|4
field|Galois field ‹GF(2^n)›|Arithmetic on bytes in which every non-zero byte has an inverse.|AES needs every non-zero byte to have an inverse, but 256 is not prime. The answer is to treat bytes as polynomials and add with XOR.|groups/4=Field,xor/1=XOR|4,aes
fermat||Two theorems about powers mod n, and Euler’s totient function.|Take powers of a number mod a prime. They always come back to 1 at a known point, and RSA depends on that.|modular/3=mod n,primes/1=Primes|8
primality|Miller-Rabin test|A fast probabilistic test for whether a large number is prime.|Fermat gives a rule that every prime obeys. If a number breaks the rule, it is not prime.|fermat/2=Fermat’s rule|8
crt|Chinese remainder theorem (CRT)|Rebuilding a number from its remainders mod coprime moduli.|When ‹n = pq›, you can work mod p and mod q, which is faster, then join the two answers. Inverses do the joining.|euclid/4=Inverses|8
dlog||Primitive roots, and the difficulty of inverting modular exponentiation.|Powers mod p are quick to compute. Getting from the answer back to the exponent is hard, and Diffie-Hellman relies on it.|fermat/2=Powers mod p|8
blocks||How to build a strong cipher from many weak rounds: Shannon’s goals and the Feistel network.|Substitution and transposition are each weak alone. A block cipher repeats both for many rounds and adds the key with XOR.|caesar/2=Substitution,transpose/4=Transposition,xor/2=XOR|3
sdes|Simplified Data Encryption Standard|A teaching cipher with the structure of DES: 8-bit block, 10-bit key, 2 rounds.|The Feistel network again, with 8-bit blocks and 2 rounds, small enough to work out by hand.|blocks/3=Feistel round|3
des|Data Encryption Standard|The US standard block cipher from 1977: 64-bit block, 56-bit key, 16 Feistel rounds.|The same steps as S-DES, made larger: 64-bit blocks, eight S-boxes and 16 rounds.|sdes/6=The same round|des,3
triple|3DES, Triple Data Encryption Algorithm (TDEA)|DES applied three times to lengthen its key.|A 56-bit key can be found by trying them all. The quick repair was to run DES three times.|des/6=56-bit key|6,tdea
aes|Advanced Encryption Standard|The NIST standard block cipher since 2001 (Rijndael): 128-bit block, 128, 192 or 256-bit key.|DES has a short key and small blocks. AES keeps the S-box, drops the Feistel design, and does its arithmetic on bytes in ‹GF(2^8)›.|des/3=S-box,field/4=GF(2^8)|aes,5
expand||How AES turns one 16-byte key into 11 round keys.|Every AES round used its own round key. This is how all 11 come from the one key you supply.|aes/10=Round key|aes,5
blowfish||Schneier’s 64-bit Feistel cipher with key-dependent S-boxes and a variable key length.|Another Feistel cipher. DES has fixed S-boxes, and Blowfish makes its own from the key.|blocks/3=Feistel round|blowfish
rc5|Rivest Cipher 5|A parameterised cipher built from addition, XOR and data-dependent rotation.|Every cipher needs confusion. DES gets it from S-box tables. RC5 has none, and rotates bits by an amount the data decides.|blocks/5=Confusion|rfc2040
modes||ECB, CBC, CFB, OFB and CTR: how to encrypt data longer than one block.|AES encrypts 16 bytes and real messages are longer. A mode is the rule for joining the blocks, usually with XOR.|aes/12=One block,xor/2=XOR|modes,6
public||Encryption with two related keys, one public and one private.|With symmetric keys, both sides must already share a secret. Here each person has two keys and can publish one of them.|symmetric/1=Shared key|9
rsa|Rivest, Shamir and Adleman|The first widely used public-key algorithm, based on factoring.|RSA makes the two keys out of two primes. Euclid finds the private key, and Euler’s theorem is why it undoes the public one.|public/2=Key pair,fermat/4=Euler’s theorem,euclid/4=Inverse|9
keymgmt||Ways to distribute public keys, and to use them to distribute session keys.|RSA is safe only if the public key you hold really is Bob’s. Here is how you can be sure.|rsa/5=Public key|14
dh|Diffie-Hellman key exchange|Agreeing on a shared secret over a public channel, based on discrete logarithms.|Powers mod p are easy forwards and hard backwards. Two people can use that to agree on a secret key in public.|dlog/3=Hard to reverse|10
ec|Elliptic curve cryptography (ECC)|A group of points on a curve, where the discrete log problem is harder than mod p.|Diffie-Hellman works in any group where going backwards is hard. Points on a curve form one, and its keys are much shorter.|dh/5=Shared key,groups/1=Group|10,sizes
ecdh|Elliptic curve Diffie-Hellman (ECDH)|Key exchange with point multiplication in place of exponentiation.|The same exchange as Diffie-Hellman, with points on a curve in place of powers mod p.|dh/4=The exchange,ec/3=Curve points|10,ntu,basrah
ecelgamal||Public-key encryption of a point, using a one-time mask.|ECDH leaves both sides holding the same secret point. Add it to a message point, and the message is encrypted.|ecdh/4=Shared point|10,basrah
authfn||What message authentication must guarantee, and three ways to provide it.|Encryption keeps a message secret. It does not prove who sent it, or that nobody changed it on the way.|attacks/5=Modification,public/4=Private key|12
mac|Message authentication code|A short keyed tag that proves origin and integrity.|Of the three ways to authenticate, this is the direct one: a short tag that only someone with the key can make.|authfn/2=Authenticator|12
hash||Functions that map any input to a short digest, and the properties they need.|A MAC needs a key. A hash shrinks any message to a short digest with no key at all.|authfn/2=Hash function|11
hashsec||Birthday attacks, and how long a digest or a key must be.|A hash must resist three attacks. Now count how much work each attack takes.|hash/4=Three attacks|11,sha1
md5|Message Digest 5|Rivest’s 128-bit hash from 1991, now broken.|A real hash built the Merkle-Damgård way: one block at a time, each result feeding the next.|hash/5=Block by block|rfc1321
sha|Secure Hash Algorithm|The NIST hash family, traced here with SHA-512.|The same plan as MD5, with a longer digest and more rounds, because MD5 is broken.|md5/3=The same plan|sha,sha3,11
hmac|Hash-based message authentication code|The standard way to build a MAC from a hash function.|You need a tag, and you have a fast hash. HMAC mixes the key into the hash safely, by hashing twice.|mac/1=Tag,sha/6=SHA-512|rfc2104,12
cmac|Cipher-based message authentication code|A MAC built from a block cipher in CBC mode.|HMAC makes a tag from a hash. CMAC makes one from AES, by running CBC and keeping only the last block.|mac/1=Tag,modes/3=CBC,field/3=Multiply by x|rfc4493,cmac,12
signatures||What a digital signature must guarantee, and protocols that prove who is present.|With a MAC, Bob has the key too, so he could have made the tag himself. A signature uses a key that only Alice has.|mac/5=Shared key,public/4=Private key|13,15
rsasign||Signing a hash with the RSA private key.|Use the RSA key pair the other way round. Alice applies her private key to the hash, and anyone can check it with her public key.|rsa/5=Key pair,hash/1=Digest,signatures/1=Signature|13,dss5
elgsign||A signature scheme based on discrete logarithms, with a random value per signature.|RSA signatures are safe because factoring is hard. These are safe because discrete logs are hard.|dlog/3=Discrete log,signatures/1=Signature|13
schnorr||A discrete log signature in a small subgroup, with most work done in advance.|An ElGamal signature is as long as p. Schnorr works in a small subgroup, so the signature gets much shorter.|elgsign/2=Signature|13
dss|Digital Signature Standard and Digital Signature Algorithm|The NIST signature standard and its original algorithm.|DSA takes its equation from ElGamal and its small subgroup from Schnorr.|elgsign/2=Equation,schnorr/1=Subgroup|dss,dss5,13
ecdsa|Elliptic Curve Digital Signature Algorithm|DSA over an elliptic curve group.|DSA with curve points in place of powers mod p. The keys get much shorter for the same strength.|dss/3=DSA,ec/2=Point addition|dss5
kerberos||A trusted third-party service for authenticating users to servers, using only symmetric encryption.|In Needham-Schroeder, Alice carried a ticket to Bob. Kerberos turns that ticket into one login for a whole network.|signatures/4=Ticket,symmetric/1=Shared keys|rfc4120,15
x509||The standard format for public-key certificates, and how chains of them are verified.|An authority can sign a statement that says whose key this is. X.509 is the standard form of that statement.|keymgmt/4=Certificate,rsasign/2=Signature|rfc5280,rfc6960,14
firewall||What a firewall controls, and what it cannot.|Every packet shows its addresses and ports. A firewall reads them and decides what may enter.|packet/2=IP header|fw,22
fwtypes||Packet filters, stateful inspection, application proxies and circuit-level gateways.|You know what a firewall should control. The types differ in how much of the traffic they read.|firewall/2=What to control|fw,rfc1928,22
fwdesign||Three ways to place routers and a bastion host.|One firewall can fail. These designs combine the types you just saw, so an attacker must get past more than one.|fwtypes/1=Packet filter|22,fw10,fwcfg
set|Secure Electronic Transaction|A protocol for card payments that hides the card from the merchant and the order from the bank.|A card payment needs both: certificates to know who is who, and a signature that ties the order to the payment.|x509/2=Certificate,rsasign/2=Signature|set,glossary
ids|Intrusion detection system (IDS)|Detecting attackers who are already inside, and protecting password files.|A firewall misses some attacks. This is how you notice someone who got through.|firewall/3=What gets past|ids,20
viruses||Classes of malware, how viruses and worms spread, and DDoS attacks.|An intruder can also be a program. These are the kinds, and how each one spreads.|ids/1=Intruders|21,worm,reflect
counter||Virus scanners, sandboxed analysis and DDoS defences.|Each trick a virus uses to hide led to a new way of finding it.|viruses/5=Hiding tricks|21
trusted||Multilevel security, Bell-LaPadula and the reference monitor.|Scanners catch the programs they know. A trusted system limits the damage from one that nobody has seen.|viruses/1=Trojan horse|glossary,blp
coding||Buffer overflow, SQL injection and cross-site scripting, with their fixes.|Worms get in through bugs. These are the common ones, and how to write code without them.|viruses/6=Worm|cwe,owasp
owasp|Open Worldwide Application Security Project|Two ranked lists of common security failures.|You saw three bugs up close. These lists show where they rank among all the others.|coding/2=SQL injection|owasp,cwe
email||How e-mail travels, how it is attacked, and what services it needs.|E-mail passes through many servers, and each one is a place to read it, change it or fake it.|attacks/1=Attacks|18,mail
protect||General constructions for private, authenticated e-mail.|E-mail needs secrecy and proof of the sender. You already have the parts: RSA to send a key, and RSA to sign.|email/3=What it needs,rsa/6=Encrypt,rsasign/2=Sign|18,mail
pgp|Pretty Good Privacy|A complete e-mail security package with decentralised trust.|PGP is a real program that does the steps you just saw, in order.|protect/2=Envelope|rfc4880,18
smime|Secure/Multipurpose Internet Mail Extensions|The e-mail security standard built on X.509 certificates.|The same protection as PGP. The trust comes from certificates in place of friends’ signatures.|pgp/1=Same services,x509/4=Certificates|rfc8551,rfc2045,18
ipsec|IP Security|Security for every IP packet, below the applications.|PGP protects only e-mail. IPsec protects every packet, whichever program sent it.|packet/2=IP packet|rfc4301,19
ah|Authentication Header (AH)|The IPsec protocol for integrity and origin authentication.|IPsec needs proof that a packet was not changed. AH adds a header with an HMAC tag in it.|ipsec/2=IPsec,hmac/4=HMAC tag|rfc4302,19
esp|Encapsulating Security Payload (ESP)|The IPsec protocol for confidentiality, with optional integrity.|AH leaves the data readable. ESP encrypts it.|ah/2=Packet,modes/3=CBC|rfc4303,19
ike|Internet Key Exchange, with the Internet Security Association and Key Management Protocol|How IPsec peers authenticate and agree on keys.|AH and ESP need the same keys on both sides. IKE makes those keys with Diffie-Hellman.|dh/7=Diffie-Hellman,ipsec/3=SA|rfc2408,rfc2409,rfc2412,rfc7296
tlsrec|Secure Sockets Layer and Transport Layer Security|How TLS protects application data once keys exist.|TLS cuts your data into pieces. In TLS 1.2 with CBC, each piece gets an HMAC tag and is then encrypted.|hmac/4=HMAC tag,modes/3=CBC|rfc6101,rfc5246,rfc8996,16
handshake|Transport Layer Security (TLS) handshake|How a client and server authenticate and derive the keys that the record layer uses.|The record layer needs keys. In the handshake, a certificate proves who the server is and Diffie-Hellman makes the secret.|tlsrec/5=Keys needed,x509/3=Certificate,dh/7=Diffie-Hellman|rfc5246,rfc8446,16`;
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
          uses: uses
            ? uses.split(',').map((u) => (([at, gives]) => ({ id: at.split('/')[0], step: +at.split('/')[1], gives }))(u.split('=')))
            : [],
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
