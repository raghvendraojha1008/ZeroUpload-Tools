export interface PdfDiffLine {
  type: 'same' | 'added' | 'removed'
  text: string
}

export interface PdfDiffOptions {
  ignoreWhitespace: boolean
  ignoreCase: boolean
  ignorePageNumbers: boolean
}

export const DEFAULT_PDF_DIFF_OPTIONS: PdfDiffOptions = {
  ignoreWhitespace: true,
  ignoreCase: false,
  ignorePageNumbers: true,
}

function normalizeLine(line: string, opts: PdfDiffOptions): string {
  let out = line
  if (opts.ignoreWhitespace) out = out.replace(/\s+/g, ' ').trim()
  if (opts.ignoreCase) out = out.toLowerCase()
  return out
}

function isPageNumberLine(line: string): boolean {
  return /^(?:page\s*)?\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(line.trim())
}

export function diffLineArrays(
  rawLeft: string[],
  rawRight: string[],
  opts: PdfDiffOptions = DEFAULT_PDF_DIFF_OPTIONS,
): { lines: PdfDiffLine[]; added: number; removed: number; unchanged: number } {
  const left = opts.ignorePageNumbers ? rawLeft.filter((l) => !isPageNumberLine(l)) : rawLeft
  const right = opts.ignorePageNumbers ? rawRight.filter((l) => !isPageNumberLine(l)) : rawRight

  const n = left.length
  const m = right.length
  // Guard DP matrix size for huge docs
  if (n * m > 400_000) {
    const rightSet = new Set(right.map((l) => normalizeLine(l, opts)))
    const leftSet = new Set(left.map((l) => normalizeLine(l, opts)))
    const lines: PdfDiffLine[] = []
    let added = 0
    let removed = 0
    let unchanged = 0
    for (const l of left) {
      if (rightSet.has(normalizeLine(l, opts))) {
        lines.push({ type: 'same', text: l })
        unchanged++
      } else {
        lines.push({ type: 'removed', text: l })
        removed++
      }
    }
    for (const r of right) {
      if (!leftSet.has(normalizeLine(r, opts))) {
        lines.push({ type: 'added', text: r })
        added++
      }
    }
    return { lines, added, removed, unchanged }
  }

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (normalizeLine(left[i], opts) === normalizeLine(right[j], opts)) {
        dp[i][j] = 1 + dp[i + 1][j + 1]
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const lines: PdfDiffLine[] = []
  let i = 0
  let j = 0
  let added = 0
  let removed = 0
  let unchanged = 0

  while (i < n && j < m) {
    if (normalizeLine(left[i], opts) === normalizeLine(right[j], opts)) {
      lines.push({ type: 'same', text: right[j] })
      unchanged++
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'removed', text: left[i] })
      removed++
      i++
    } else {
      lines.push({ type: 'added', text: right[j] })
      added++
      j++
    }
  }
  while (i < n) {
    lines.push({ type: 'removed', text: left[i++] })
    removed++
  }
  while (j < m) {
    lines.push({ type: 'added', text: right[j++] })
    added++
  }

  return { lines, added, removed, unchanged }
}
