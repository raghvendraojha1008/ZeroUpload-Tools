export interface ProtoField {
  fieldNumber: number
  wireType: number
  wireTypeName: string
  value: unknown
}

const WIRE_NAMES: Record<number, string> = {
  0: 'varint',
  1: '64-bit',
  2: 'length-delimited',
  5: '32-bit',
}

export function parseBytesInput(raw: string): Uint8Array {
  const clean = raw.trim()
  if (!clean) return new Uint8Array(0)

  const hexCandidate = clean.replace(/^0x/i, '').replace(/[\s:,-]+/g, '')
  if (/^[0-9a-fA-F]+$/.test(hexCandidate) && hexCandidate.length % 2 === 0) {
    const out = new Uint8Array(hexCandidate.length / 2)
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hexCandidate.slice(i * 2, i * 2 + 2), 16)
    }
    return out
  }

  // Fallback to Base64 / URL-safe Base64
  const b64 = clean.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '')
  const bin = atob(b64)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

function readVarint(bytes: Uint8Array, offset: number): { value: bigint; nextOffset: number } {
  let result = 0n
  let shift = 0n
  let idx = offset
  while (idx < bytes.length) {
    const byte = bytes[idx++]
    result |= BigInt(byte & 0x7f) << shift
    if ((byte & 0x80) === 0) {
      return { value: result, nextOffset: idx }
    }
    shift += 7n
    if (shift > 70n) throw new Error('Malformed varint')
  }
  throw new Error('Unexpected end of buffer while reading varint')
}

function isPrintableUtf8(bytes: Uint8Array): string | null {
  try {
    const str = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    // Reject control characters other than tab/newline
    if (/^[\x20-\x7e\t\r\n\u00a0-\uffff]*$/.test(str)) return str
    return null
  } catch {
    return null
  }
}

export function decodeProtobufWire(bytes: Uint8Array, depth = 0): ProtoField[] {
  if (depth > 8) throw new Error('Max nesting depth reached')
  const fields: ProtoField[] = []
  let offset = 0

  while (offset < bytes.length) {
    const tag = readVarint(bytes, offset)
    offset = tag.nextOffset
    const fieldNumber = Number(tag.value >> 3n)
    const wireType = Number(tag.value & 7n)
    if (fieldNumber <= 0) throw new Error(`Invalid field number ${fieldNumber}`)

    if (wireType === 0) {
      const val = readVarint(bytes, offset)
      offset = val.nextOffset
      fields.push({
        fieldNumber,
        wireType,
        wireTypeName: WIRE_NAMES[wireType],
        value: val.value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(val.value) : val.value.toString(),
      })
    } else if (wireType === 1) {
      if (offset + 8 > bytes.length) throw new Error('Truncated 64-bit field')
      const dv = new DataView(bytes.buffer, bytes.byteOffset + offset, 8)
      const val = dv.getBigUint64(0, true)
      offset += 8
      fields.push({
        fieldNumber,
        wireType,
        wireTypeName: WIRE_NAMES[wireType],
        value: val <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(val) : val.toString(),
      })
    } else if (wireType === 2) {
      const len = readVarint(bytes, offset)
      offset = len.nextOffset
      const byteLen = Number(len.value)
      if (byteLen < 0 || offset + byteLen > bytes.length) throw new Error('Truncated length-delimited field')
      const slice = bytes.subarray(offset, offset + byteLen)
      offset += byteLen

      let decodedValue: unknown = null
      if (slice.length > 0) {
        try {
          const nested = decodeProtobufWire(slice, depth + 1)
          if (nested.length > 0) decodedValue = nested
        } catch {
          decodedValue = null
        }
      }
      if (decodedValue === null) {
        const text = isPrintableUtf8(slice)
        decodedValue = text !== null ? text : `0x${Array.from(slice, (b) => b.toString(16).padStart(2, '0')).join('')}`
      }

      fields.push({
        fieldNumber,
        wireType,
        wireTypeName: WIRE_NAMES[wireType],
        value: decodedValue,
      })
    } else if (wireType === 5) {
      if (offset + 4 > bytes.length) throw new Error('Truncated 32-bit field')
      const dv = new DataView(bytes.buffer, bytes.byteOffset + offset, 4)
      const u32 = dv.getUint32(0, true)
      offset += 4
      fields.push({
        fieldNumber,
        wireType,
        wireTypeName: WIRE_NAMES[wireType],
        value: u32,
      })
    } else {
      throw new Error(`Unsupported wire type ${wireType}`)
    }
  }

  return fields
}
