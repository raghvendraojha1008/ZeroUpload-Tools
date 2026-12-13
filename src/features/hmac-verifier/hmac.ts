export type HmacAlgorithm = 'SHA-256' | 'SHA-512' | 'SHA-384' | 'SHA-1'
export type WebhookPreset = 'generic' | 'github' | 'stripe' | 'shopify'

export interface HmacResult {
  hex: string
  base64: string
  formattedHeader: string
  signedPayload: string
}

function bufToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function bufToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

export async function computeHmac(
  secret: string,
  payload: string,
  algorithm: HmacAlgorithm,
  preset: WebhookPreset,
  stripeTimestamp = '1700000000',
): Promise<HmacResult> {
  if (typeof window === 'undefined' || !window.crypto?.subtle || !secret) {
    return { hex: '', base64: '', formattedHeader: '', signedPayload: payload }
  }

  const signedPayload = preset === 'stripe' ? `${stripeTimestamp}.${payload}` : payload
  const effectiveAlg: HmacAlgorithm =
    preset === 'github' || preset === 'stripe' || preset === 'shopify' ? 'SHA-256' : algorithm

  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: effectiveAlg },
    false,
    ['sign'],
  )

  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(signedPayload))
  const hex = bufToHex(sig)
  const base64 = bufToBase64(sig)

  let formattedHeader = hex
  if (preset === 'github') formattedHeader = `sha256=${hex}`
  else if (preset === 'stripe') formattedHeader = `t=${stripeTimestamp},v1=${hex}`
  else if (preset === 'shopify') formattedHeader = base64

  return { hex, base64, formattedHeader, signedPayload }
}

/** Constant-time string comparison for signature verification. */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export function verifySignature(expected: HmacResult, candidate: string, preset: WebhookPreset): boolean {
  const clean = candidate.trim()
  if (!clean) return false

  if (preset === 'stripe') {
    const v1Match = clean.match(/v1=([0-9a-f]+)/i)
    const target = v1Match ? v1Match[1].toLowerCase() : clean.toLowerCase()
    return constantTimeEqual(expected.hex.toLowerCase(), target)
  }

  if (preset === 'github') {
    const stripped = clean.replace(/^sha256=/i, '').toLowerCase()
    return constantTimeEqual(expected.hex.toLowerCase(), stripped)
  }

  if (preset === 'shopify') {
    return constantTimeEqual(expected.base64, clean)
  }

  return (
    constantTimeEqual(expected.hex.toLowerCase(), clean.toLowerCase()) ||
    constantTimeEqual(expected.base64, clean)
  )
}
