/**
 * Replaces common Unicode characters outside Type1 WinAnsi encoding so `pdf-lib`
 * standard fonts never throw when embedding user-supplied text.
 * @param {string} text
 * @returns {string}
 */
export function sanitizeWinAnsi(text) {
  const mapped = text
    .replace(/[\u2192\u2794]/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u20B9/g, 'INR ')
    .replace(/[\u2713\u2714\u2705]/g, '[OK]')
    .replace(/[\u2715\u2716\u274C]/g, '[X]')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')

  let safe = ''
  for (const ch of mapped) {
    const code = ch.charCodeAt(0)
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa0 && code <= 0xff) ||
      code === 0x2013 ||
      code === 0x2014 ||
      code === 0x2022 ||
      code === 0x20ac
    ) {
      safe += ch
    }
  }
  return safe
}
