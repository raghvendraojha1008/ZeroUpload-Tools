/**
 * Pure TypeScript RFC 8949 CBOR & WebAuthn / Passkey Payload Debugger.
 * Decodes Hex, Base64, and Base64URL CBOR payloads, authenticatorData flags,
 * AAGUID, and COSE public keys into readable JSON/JWK.
 */

export function decodeFlexBytes(input: string): Uint8Array {
  const clean = input.trim()
  if (!clean) return new Uint8Array()
  // Hex
  const hexCandidate = clean.replace(/[\s:]/g, '')
  if (/^[0-9a-fA-F]+$/.test(hexCandidate) && hexCandidate.length % 2 === 0 && hexCandidate.length >= 2) {
    const out = new Uint8Array(hexCandidate.length / 2)
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hexCandidate.slice(i * 2, i * 2 + 2), 16)
    return out
  }
  // Base64 / Base64URL
  let b64 = clean.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '')
  while (b64.length % 4 !== 0) b64 += '='
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeCbor(bytes: Uint8Array): unknown {
  let offset = 0
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  function readUint(addl: number): number {
    if (addl < 24) return addl
    if (addl === 24) return bytes[offset++]
    if (addl === 25) {
      const v = view.getUint16(offset)
      offset += 2
      return v
    }
    if (addl === 26) {
      const v = view.getUint32(offset)
      offset += 4
      return v
    }
    if (addl === 27) {
      const hi = view.getUint32(offset)
      const lo = view.getUint32(offset + 4)
      offset += 8
      return hi * 2 ** 32 + lo
    }
    throw new Error(`Unsupported CBOR additional info: ${addl}`)
  }

  function readItem(): unknown {
    if (offset >= bytes.length) throw new Error('Unexpected end of CBOR input')
    const initial = bytes[offset++]
    const major = initial >> 5
    const addl = initial & 0x1f

    if (major === 0) return readUint(addl)
    if (major === 1) return -1 - readUint(addl)
    if (major === 2) {
      const len = readUint(addl)
      const slice = bytes.subarray(offset, offset + len)
      offset += len
      return slice
    }
    if (major === 3) {
      const len = readUint(addl)
      const slice = bytes.subarray(offset, offset + len)
      offset += len
      return new TextDecoder().decode(slice)
    }
    if (major === 4) {
      const len = readUint(addl)
      const arr: unknown[] = []
      for (let i = 0; i < len; i++) arr.push(readItem())
      return arr
    }
    if (major === 5) {
      const len = readUint(addl)
      const map: Record<string, unknown> = {}
      for (let i = 0; i < len; i++) {
        const k = readItem()
        const v = readItem()
        map[String(k)] = v
      }
      return map
    }
    if (major === 6) {
      const tag = readUint(addl)
      return { cborTag: tag, value: readItem() }
    }
    if (major === 7) {
      if (addl === 20) return false
      if (addl === 21) return true
      if (addl === 22) return null
      if (addl === 23) return undefined
      if (addl === 26) {
        const f = view.getFloat32(offset)
        offset += 4
        return f
      }
      if (addl === 27) {
        const f = view.getFloat64(offset)
        offset += 8
        return f
      }
    }
    throw new Error(`Unsupported CBOR major=${major} addl=${addl}`)
  }

  return readItem()
}

export function formatCborForJson(value: unknown): unknown {
  if (value instanceof Uint8Array) return `hex:${bytesToHex(value)}`
  if (Array.isArray(value)) return value.map(formatCborForJson)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = formatCborForJson(v)
    return out
  }
  return value
}

export interface DecodedAuthData {
  rpIdHashHex: string
  flags: {
    userPresent: boolean
    userVerified: boolean
    backupEligible: boolean
    backupState: boolean
    attestedCredentialData: boolean
    extensionData: boolean
  }
  signCount: number
  aaguid?: string
  credentialIdBase64Url?: string
  cosePublicKey?: Record<string, unknown>
  jwk?: Record<string, unknown>
}

function coseToJwk(cose: Record<string, unknown>): Record<string, unknown> | undefined {
  const kty = cose['1']
  const alg = cose['3']
  if (kty === 2 && cose['-2'] instanceof Uint8Array && cose['-3'] instanceof Uint8Array) {
    const crvMap: Record<number, string> = { 1: 'P-256', 2: 'P-384', 3: 'P-521' }
    return {
      kty: 'EC',
      crv: crvMap[Number(cose['-1'])] ?? 'P-256',
      alg,
      x: bytesToBase64Url(cose['-2']),
      y: bytesToBase64Url(cose['-3']),
    }
  }
  if (kty === 3 && cose['-1'] instanceof Uint8Array && cose['-2'] instanceof Uint8Array) {
    return {
      kty: 'RSA',
      alg,
      n: bytesToBase64Url(cose['-1']),
      e: bytesToBase64Url(cose['-2']),
    }
  }
  if (kty === 1 && cose['-2'] instanceof Uint8Array) {
    return {
      kty: 'OKP',
      crv: cose['-1'] === 6 ? 'Ed25519' : String(cose['-1']),
      alg,
      x: bytesToBase64Url(cose['-2']),
    }
  }
  return undefined
}

export function decodeAuthenticatorData(bytes: Uint8Array): DecodedAuthData {
  if (bytes.length < 37) throw new Error('authenticatorData must be at least 37 bytes')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const rpIdHashHex = bytesToHex(bytes.subarray(0, 32))
  const f = bytes[32]
  const flags = {
    userPresent: (f & 0x01) !== 0,
    userVerified: (f & 0x04) !== 0,
    backupEligible: (f & 0x08) !== 0,
    backupState: (f & 0x10) !== 0,
    attestedCredentialData: (f & 0x40) !== 0,
    extensionData: (f & 0x80) !== 0,
  }
  const signCount = view.getUint32(33)

  const result: DecodedAuthData = { rpIdHashHex, flags, signCount }
  if (flags.attestedCredentialData && bytes.length >= 55) {
    const aaguidBytes = bytes.subarray(37, 53)
    const hex = bytesToHex(aaguidBytes)
    result.aaguid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
    const credIdLen = view.getUint16(53)
    const credEnd = 55 + credIdLen
    if (bytes.length >= credEnd) {
      result.credentialIdBase64Url = bytesToBase64Url(bytes.subarray(55, credEnd))
      if (bytes.length > credEnd) {
        try {
          const cose = decodeCbor(bytes.subarray(credEnd)) as Record<string, unknown>
          result.cosePublicKey = formatCborForJson(cose) as Record<string, unknown>
          result.jwk = coseToJwk(cose)
        } catch {
          // ignore trailing extensions
        }
      }
    }
  }
  return result
}

export function decodeWebAuthnInput(input: string): Record<string, unknown> {
  const bytes = decodeFlexBytes(input)
  const decoded = decodeCbor(bytes)
  if (decoded && typeof decoded === 'object' && !Array.isArray(decoded)) {
    const record = decoded as Record<string, unknown>
    if (record.authData instanceof Uint8Array) {
      return {
        kind: 'WebAuthn AttestationObject',
        fmt: record.fmt,
        attStmt: formatCborForJson(record.attStmt),
        authData: decodeAuthenticatorData(record.authData),
      }
    }
  }
  return {
    kind: 'CBOR Payload',
    byteLength: bytes.length,
    decoded: formatCborForJson(decoded),
  }
}
