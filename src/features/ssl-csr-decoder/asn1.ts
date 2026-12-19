/**
 * Pure TypeScript PEM + ASN.1 DER parser for X.509 Certificates and PKCS#10 CSRs.
 * Zero external crypto libraries — parses TLV structures directly in browser memory.
 */

export interface Asn1Node {
  tagClass: number
  constructed: boolean
  tagNumber: number
  bytes: Uint8Array
  children: Asn1Node[]
}

export interface DecodedSslInfo {
  kind: 'X.509 Certificate' | 'PKCS#10 CSR'
  subject: Record<string, string>
  issuer?: Record<string, string>
  serialNumber?: string
  validFrom?: string
  validTo?: string
  daysRemaining?: number
  signatureAlgorithm: string
  publicKeyAlgorithm: string
  keyBits?: number
  sanList: string[]
}

const OID_NAMES: Record<string, string> = {
  '2.5.4.3': 'CN',
  '2.5.4.6': 'C',
  '2.5.4.7': 'L',
  '2.5.4.8': 'ST',
  '2.5.4.10': 'O',
  '2.5.4.11': 'OU',
  '1.2.840.113549.1.9.1': 'emailAddress',
  '1.2.840.113549.1.1.1': 'RSA',
  '1.2.840.113549.1.1.5': 'sha1WithRSAEncryption',
  '1.2.840.113549.1.1.11': 'sha256WithRSAEncryption',
  '1.2.840.113549.1.1.12': 'sha384WithRSAEncryption',
  '1.2.840.113549.1.1.13': 'sha512WithRSAEncryption',
  '1.2.840.10045.2.1': 'EC (Elliptic Curve)',
  '1.2.840.10045.3.1.7': 'P-256 (prime256v1)',
  '1.3.132.0.34': 'P-384 (secp384r1)',
  '1.3.132.0.35': 'P-521 (secp521r1)',
  '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256',
  '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384',
  '1.3.101.112': 'Ed25519',
  '2.5.29.17': 'subjectAltName',
  '1.2.840.113549.1.9.14': 'extensionRequest',
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/\s+/g, '')
  const bin = atob(clean)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function readDerNode(buf: Uint8Array, offset: number): { node: Asn1Node; next: number } {
  if (offset >= buf.length) throw new Error('Unexpected end of DER input')
  const first = buf[offset++]
  const tagClass = (first >> 6) & 0x03
  const constructed = (first & 0x20) !== 0
  let tagNumber = first & 0x1f
  if (tagNumber === 0x1f) {
    tagNumber = 0
    while (offset < buf.length) {
      const b = buf[offset++]
      tagNumber = (tagNumber << 7) | (b & 0x7f)
      if ((b & 0x80) === 0) break
    }
  }

  if (offset >= buf.length) throw new Error('Truncated DER length')
  const lenByte = buf[offset++]
  let length = 0
  if ((lenByte & 0x80) === 0) {
    length = lenByte
  } else {
    const numOctets = lenByte & 0x7f
    if (numOctets === 0 || numOctets > 4) throw new Error('Unsupported DER length encoding')
    for (let i = 0; i < numOctets; i++) {
      if (offset >= buf.length) throw new Error('Truncated DER multi-byte length')
      length = (length << 8) | buf[offset++]
    }
  }

  if (offset + length > buf.length) throw new Error('DER element exceeds buffer length')
  const bytes = buf.subarray(offset, offset + length)
  const children: Asn1Node[] = []

  if (constructed) {
    let childOffset = 0
    while (childOffset < bytes.length) {
      const res = readDerNode(bytes, childOffset)
      children.push(res.node)
      childOffset = res.next
    }
  }

  return {
    node: { tagClass, constructed, tagNumber, bytes, children },
    next: offset + length,
  }
}

function decodeOid(bytes: Uint8Array): string {
  if (bytes.length === 0) return ''
  const first = bytes[0]
  const parts: number[] = [Math.floor(first / 40), first % 40]
  let val = 0
  for (let i = 1; i < bytes.length; i++) {
    const b = bytes[i]
    val = (val << 7) | (b & 0x7f)
    if ((b & 0x80) === 0) {
      parts.push(val)
      val = 0
    }
  }
  return parts.join('.')
}

function decodeString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes)
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase()
}

function parseName(nameSeq: Asn1Node): Record<string, string> {
  const out: Record<string, string> = {}
  for (const rdnSet of nameSeq.children) {
    for (const attrSeq of rdnSet.children) {
      if (attrSeq.children.length >= 2) {
        const oid = decodeOid(attrSeq.children[0].bytes)
        const key = OID_NAMES[oid] ?? oid
        const val = decodeString(attrSeq.children[1].bytes)
        out[key] = out[key] ? `${out[key]}, ${val}` : val
      }
    }
  }
  return out
}

function parseAsn1Time(node: Asn1Node): Date | null {
  const raw = decodeString(node.bytes)
  // UTCTime: YYMMDDHHMMSSZ
  const utc = raw.match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/)
  if (utc) {
    const yy = Number(utc[1])
    const year = yy >= 50 ? 1900 + yy : 2000 + yy
    return new Date(Date.UTC(year, Number(utc[2]) - 1, Number(utc[3]), Number(utc[4]), Number(utc[5]), Number(utc[6])))
  }
  // GeneralizedTime: YYYYMMDDHHMMSSZ
  const gen = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/)
  if (gen) {
    return new Date(
      Date.UTC(Number(gen[1]), Number(gen[2]) - 1, Number(gen[3]), Number(gen[4]), Number(gen[5]), Number(gen[6])),
    )
  }
  return null
}

function parseSanExtension(extBytes: Uint8Array): string[] {
  const sans: string[] = []
  try {
    const { node } = readDerNode(extBytes, 0)
    for (const item of node.children) {
      if (item.tagClass === 2 && item.tagNumber === 2) {
        sans.push(`DNS:${decodeString(item.bytes)}`)
      } else if (item.tagClass === 2 && item.tagNumber === 7 && item.bytes.length === 4) {
        sans.push(`IP:${Array.from(item.bytes).join('.')}`)
      } else if (item.tagClass === 2 && item.tagNumber === 1) {
        sans.push(`Email:${decodeString(item.bytes)}`)
      }
    }
  } catch {
    // Ignore malformed SAN extension
  }
  return sans
}

function parseSpki(spki: Asn1Node): { algo: string; bits?: number } {
  const algSeq = spki.children[0]
  const oid = algSeq?.children[0] ? decodeOid(algSeq.children[0].bytes) : ''
  const algoName = OID_NAMES[oid] ?? oid
  const bitString = spki.children[1]?.bytes
  let bits: number | undefined
  if (bitString && bitString.length > 1) {
    if (oid === '1.2.840.113549.1.1.1') {
      // RSA SubjectPublicKey BIT STRING wraps SEQUENCE { modulus INTEGER, exponent INTEGER }
      try {
        const rsaSeq = readDerNode(bitString.subarray(1), 0).node
        const modBytes = rsaSeq.children[0]?.bytes
        if (modBytes) {
          const significant = modBytes[0] === 0 ? modBytes.length - 1 : modBytes.length
          bits = significant * 8
        }
      } catch {
        // ignore
      }
    } else if (oid === '1.2.840.10045.2.1' && algSeq.children[1]) {
      const curveOid = decodeOid(algSeq.children[1].bytes)
      const curveName = OID_NAMES[curveOid]
      if (curveName?.includes('256')) bits = 256
      else if (curveName?.includes('384')) bits = 384
      else if (curveName?.includes('521')) bits = 521
    }
  }
  return { algo: algoName, bits }
}

export function decodePemSsl(pem: string): DecodedSslInfo {
  const trimmed = pem.trim()
  if (!trimmed) throw new Error('Paste a PEM-encoded X.509 Certificate or CSR')

  const isCsr = /BEGIN (NEW )?CERTIFICATE REQUEST/.test(trimmed)
  const isCert = /BEGIN CERTIFICATE-/.test(trimmed)
  if (!isCsr && !isCert) {
    throw new Error('Missing PEM header (-----BEGIN CERTIFICATE----- or -----BEGIN CERTIFICATE REQUEST-----)')
  }

  const body = trimmed
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .trim()

  const der = base64ToBytes(body)
  const root = readDerNode(der, 0).node
  if (root.children.length < 3) throw new Error('Invalid ASN.1 structure')

  if (isCsr) {
    const cri = root.children[0]
    const sigAlgSeq = root.children[1]
    const sigOid = sigAlgSeq?.children[0] ? decodeOid(sigAlgSeq.children[0].bytes) : ''
    const subjectNode = cri.children[1]
    const spkiNode = cri.children[2]
    const spki = spkiNode ? parseSpki(spkiNode) : { algo: 'Unknown' }
    const sanList: string[] = []

    // Attributes [0] IMPLICIT SET OF Attribute
    const attrs = cri.children.find((c) => c.tagClass === 2 && c.tagNumber === 0)
    if (attrs) {
      for (const attr of attrs.children) {
        const oid = attr.children[0] ? decodeOid(attr.children[0].bytes) : ''
        if (oid === '1.2.840.113549.1.9.14' && attr.children[1]?.children[0]) {
          for (const ext of attr.children[1].children[0].children) {
            const extOid = ext.children[0] ? decodeOid(ext.children[0].bytes) : ''
            if (extOid === '2.5.29.17') {
              const octets = ext.children[ext.children.length - 1]?.bytes
              if (octets) sanList.push(...parseSanExtension(octets))
            }
          }
        }
      }
    }

    return {
      kind: 'PKCS#10 CSR',
      subject: subjectNode ? parseName(subjectNode) : {},
      signatureAlgorithm: OID_NAMES[sigOid] ?? sigOid,
      publicKeyAlgorithm: spki.algo,
      keyBits: spki.bits,
      sanList,
    }
  }

  // X.509 Certificate: SEQUENCE { tbsCertificate, signatureAlgorithm, signatureValue }
  const tbs = root.children[0]
  const sigAlgSeq = root.children[1]
  const sigOid = sigAlgSeq?.children[0] ? decodeOid(sigAlgSeq.children[0].bytes) : ''

  let idx = 0
  if (tbs.children[0]?.tagClass === 2 && tbs.children[0]?.tagNumber === 0) {
    idx = 1 // skip explicit [0] version
  }

  const serialNode = tbs.children[idx++]
  idx++ // skip inner signature alg
  const issuerNode = tbs.children[idx++]
  const validityNode = tbs.children[idx++]
  const subjectNode = tbs.children[idx++]
  const spkiNode = tbs.children[idx++]

  const validFromDate = validityNode?.children[0] ? parseAsn1Time(validityNode.children[0]) : null
  const validToDate = validityNode?.children[1] ? parseAsn1Time(validityNode.children[1]) : null
  const daysRemaining = validToDate
    ? Math.ceil((validToDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : undefined

  const spki = spkiNode ? parseSpki(spkiNode) : { algo: 'Unknown' }
  const sanList: string[] = []
  const extWrapper = tbs.children.find((c) => c.tagClass === 2 && c.tagNumber === 3)
  if (extWrapper?.children[0]) {
    for (const ext of extWrapper.children[0].children) {
      const extOid = ext.children[0] ? decodeOid(ext.children[0].bytes) : ''
      if (extOid === '2.5.29.17') {
        const octets = ext.children[ext.children.length - 1]?.bytes
        if (octets) sanList.push(...parseSanExtension(octets))
      }
    }
  }

  return {
    kind: 'X.509 Certificate',
    subject: subjectNode ? parseName(subjectNode) : {},
    issuer: issuerNode ? parseName(issuerNode) : {},
    serialNumber: serialNode ? bytesToHex(serialNode.bytes) : undefined,
    validFrom: validFromDate?.toISOString(),
    validTo: validToDate?.toISOString(),
    daysRemaining,
    signatureAlgorithm: OID_NAMES[sigOid] ?? sigOid,
    publicKeyAlgorithm: spki.algo,
    keyBits: spki.bits,
    sanList,
  }
}
