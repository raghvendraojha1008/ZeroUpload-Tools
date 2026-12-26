import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Pick your static payload type',
    body: 'Choose URL, UPI payment link, Wi-Fi network, vCard contact card, or plain text. Every byte is embedded directly into the QR pixel grid — never via a redirect shortlink.',
  },
  {
    title: 'Tune error correction & contrast',
    body: 'Adjust ECC level (L, M, Q, H), quiet-zone margin, module style, or an optional center badge while checking the live camera scan-contrast meter.',
  },
  {
    title: 'Download crisp SVG or 300-DPI PNG',
    body: 'Export resolution-independent vector SVGs for print flyers and signage, or high-resolution PNGs for digital menus — zero watermarks, zero scan limits, zero expiry.',
  },
]

export const PRIVACY_INTRO =
  'Every static QR code generated here encodes your raw URL, Wi-Fi password, UPI VPA, or contact card directly inside the matrix on your device.'

export const PRIVACY_POINTS = [
  'Zero third-party tracking redirects — codes keep working forever even if this website disappears',
  'Wi-Fi passwords, private URLs, and personal phone numbers never leave your browser',
  'Free SVG vector export alongside print-ready high-resolution PNG download',
  'Zero sign-up, zero free-trial expiration dates, and zero scan caps',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why do "free" QR codes on other sites stop working after 14 days?',
    answer:
      'Many QR generators create "dynamic" codes by wrapping your link in their own redirect shorturl. Once the trial expires, they disable the redirect and demand a monthly subscription. Static QR Studio writes your true payload directly into the pixels so it can never expire.',
  },
  {
    question: 'Can I generate permanent UPI payment QR codes for shops or invoices?',
    answer:
      'Yes. Switch to the UPI tab, enter your UPI ID (VPA), payee name, optional fixed amount, and note. The resulting upi://pay QR works across PhonePe, Google Pay, Paytm, and BHIM forever with zero intermediary fees.',
  },
  {
    question: 'When should I choose Error Correction Level H vs M?',
    answer:
      'Level M (15% recovery) keeps QR codes compact and fast to scan on small receipts. Choose Level Q or H (up to 30% recovery) if you add a center badge or print outdoors where stickers may get scuffed.',
  },
  {
    question: 'Why does the tool warn me about foreground/background contrast?',
    answer:
      'Phone camera sensors rely on sharp luminance separation between dark modules and a bright background. Inverted colors or pastel foregrounds below 4.5:1 frequently fail to scan in dim indoor lighting.',
  },
]
