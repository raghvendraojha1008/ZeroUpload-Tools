/**
 * Pure TypeScript GitHub Actions (.github/workflows/*.yml) static security linter
 * detecting unpinned mutable tags, script-injection risks, pull_request_target hazards,
 * excessive permissions, and credential persistence leaks.
 */

export type GhaSeverity = 'high' | 'medium' | 'low'

export interface GhaFinding {
  id: string
  rule: string
  severity: GhaSeverity
  line: number
  excerpt: string
  explanation: string
  fix: string
}

export interface UnpinnedActionRef {
  line: number
  raw: string
  repo: string
  ref: string
  ghCliCommand: string
}

export interface GhaAuditReport {
  findings: GhaFinding[]
  unpinnedActions: UnpinnedActionRef[]
  score: number
  hasTopLevelPermissions: boolean
  usesPullRequestTarget: boolean
}

const SHA40_RE = /^[0-9a-f]{40}$/i

const DANGEROUS_EXPRESSION_RE =
  /\$\{\{\s*(github\.event\.(issue|pull_request|comment|discussion|review|head_commit|commits)|github\.head_ref)[^}]*\}\}/i

export function auditGithubActionsWorkflow(yaml: string): GhaAuditReport {
  const lines = yaml.replace(/\r\n/g, '\n').split('\n')
  const findings: GhaFinding[] = []
  const unpinnedActions: UnpinnedActionRef[] = []

  let hasTopLevelPermissions = false
  let hasWriteAll = false
  let usesPullRequestTarget = false
  let inRunBlock = false
  let runIndent = 0
  let currentUsesRepo = ''

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx]
    const trimmed = rawLine.trim()
    const lineNum = idx + 1
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = rawLine.length - rawLine.trimStart().length

    if (inRunBlock && indent <= runIndent && !trimmed.startsWith('|') && !trimmed.startsWith('>')) {
      inRunBlock = false
    }

    // Detect top-level permissions or write-all
    if (/^permissions\s*:/.test(rawLine)) {
      hasTopLevelPermissions = true
    }
    if (/^permissions\s*:\s*write-all\b/i.test(trimmed) || /\bpermissions\s*:\s*write-all\b/i.test(trimmed)) {
      hasWriteAll = true
      findings.push({
        id: `perm-write-all-${lineNum}`,
        rule: 'excessive-permissions',
        severity: 'high',
        line: lineNum,
        excerpt: trimmed,
        explanation: 'Granting permissions: write-all exposes repository contents, packages, and deployments if any step is compromised.',
        fix: 'Replace with minimal scopes such as `permissions: { contents: read }` and elevate only specific jobs.',
      })
    }

    if (/pull_request_target\b/.test(trimmed)) {
      usesPullRequestTarget = true
      findings.push({
        id: `prt-trigger-${lineNum}`,
        rule: 'pull-request-target',
        severity: 'medium',
        line: lineNum,
        excerpt: trimmed,
        explanation: 'pull_request_target runs in base-repo context with write tokens and secrets; checking out PR head code leads to pwn-request takeovers.',
        fix: 'Avoid checking out `github.event.pull_request.head.*` under `pull_request_target`, or switch to standard `pull_request`.',
      })
    }

    if (usesPullRequestTarget && /ref:\s*.*\b(pull_request\.head|head_ref)\b/i.test(trimmed)) {
      findings.push({
        id: `prt-head-checkout-${lineNum}`,
        rule: 'pwn-request-checkout',
        severity: 'high',
        line: lineNum,
        excerpt: trimmed,
        explanation: 'Checking out untrusted fork head code inside a `pull_request_target` workflow lets attackers execute arbitrary scripts with repo secrets.',
        fix: 'Remove PR head checkout under `pull_request_target` or move untrusted test steps to an unprivileged `pull_request` trigger.',
      })
    }

    // Detect unpinned third-party actions
    const usesMatch = /^(?:-\s+)?uses\s*:\s*(['"]?)([^\s'"#]+)\1/.exec(trimmed)
    if (usesMatch) {
      const target = usesMatch[2]
      currentUsesRepo = target
      if (!target.startsWith('./') && !target.startsWith('docker://')) {
        const atIdx = target.lastIndexOf('@')
        if (atIdx > 0) {
          const repoAndPath = target.slice(0, atIdx)
          const ref = target.slice(atIdx + 1)
          const ownerRepo = repoAndPath.split('/').slice(0, 2).join('/')
          if (!SHA40_RE.test(ref)) {
            const ghCliCommand = `gh api repos/${ownerRepo}/git/ref/tags/${ref} --jq '.object.sha' || gh api repos/${ownerRepo}/commits/${ref} --jq '.sha'`
            unpinnedActions.push({
              line: lineNum,
              raw: target,
              repo: ownerRepo,
              ref,
              ghCliCommand,
            })
            findings.push({
              id: `unpinned-${lineNum}`,
              rule: 'unpinned-action-sha',
              severity: 'high',
              line: lineNum,
              excerpt: trimmed,
              explanation: `Action "${target}" uses a mutable tag/branch ("@${ref}"), leaving builds exposed to supply-chain tag re-pointing attacks.`,
              fix: `Pin to full 40-char commit SHA: \`uses: ${repoAndPath}@<40-char-sha> # ${ref}\`.`,
            })
          }
        }
      }

      // Check actions/checkout persist-credentials
      if (/^actions\/checkout@/i.test(target)) {
        let hasPersistFalse = false
        for (let k = idx + 1; k < Math.min(lines.length, idx + 8); k++) {
          const ahead = lines[k]
          const aheadTrim = ahead.trim()
          if (!aheadTrim) continue
          const aheadIndent = ahead.length - ahead.trimStart().length
          if (aheadIndent <= indent && aheadTrim.startsWith('-')) break
          if (/persist-credentials\s*:\s*false\b/i.test(aheadTrim)) {
            hasPersistFalse = true
            break
          }
        }
        if (!hasPersistFalse) {
          findings.push({
            id: `persist-creds-${lineNum}`,
            rule: 'checkout-persist-credentials',
            severity: 'low',
            line: lineNum,
            excerpt: target,
            explanation: '`actions/checkout` persists the GITHUB_TOKEN inside `.git/config` by default, letting subsequent build scripts exfiltrate or push commits.',
            fix: 'Add `with: { persist-credentials: false }` under actions/checkout.',
          })
        }
      }
    } else if (/^(?:-\s+)?run\s*:/.test(trimmed)) {
      inRunBlock = true
      runIndent = indent
      const inlineMatch = DANGEROUS_EXPRESSION_RE.exec(trimmed)
      if (inlineMatch) {
        findings.push({
          id: `expr-inject-${lineNum}`,
          rule: 'script-injection',
          severity: 'high',
          line: lineNum,
          excerpt: inlineMatch[0],
          explanation: `Direct \`${inlineMatch[0]}\` interpolation inside \`run:\` allows shell command injection from untrusted PR titles, branches, or comments.`,
          fix: 'Bind untrusted values via a job/step `env:` variable (e.g. `UNTRUSTED_VAL: ${{ ... }}`) and reference `"$UNTRUSTED_VAL"` quoted in bash.',
        })
      }
    } else if (inRunBlock) {
      const blockMatch = DANGEROUS_EXPRESSION_RE.exec(trimmed)
      if (blockMatch) {
        findings.push({
          id: `expr-inject-${lineNum}`,
          rule: 'script-injection',
          severity: 'high',
          line: lineNum,
          excerpt: blockMatch[0],
          explanation: `Direct \`${blockMatch[0]}\` interpolation inside \`run:\` enables shell injection if an attacker crafts titles or branch names.`,
          fix: 'Move the expression into `env:` and expand via double-quoted `"$VAR"` in shell.',
        })
      }
    }
  }

  void currentUsesRepo

  if (!hasTopLevelPermissions && !hasWriteAll && yaml.trim().length > 0) {
    findings.unshift({
      id: 'missing-permissions',
      rule: 'missing-least-privilege-permissions',
      severity: 'medium',
      line: 1,
      excerpt: 'workflow root',
      explanation: 'No top-level `permissions:` block found. Older/misconfigured repos inherit broad read-write default GITHUB_TOKEN scopes.',
      fix: 'Add `permissions: { contents: read }` at workflow top level and grant write scopes only to explicit jobs.',
    })
  }

  const high = findings.filter((f) => f.severity === 'high').length
  const med = findings.filter((f) => f.severity === 'medium').length
  const low = findings.filter((f) => f.severity === 'low').length
  const score = Math.max(0, 100 - high * 20 - med * 10 - low * 5)

  return {
    findings,
    unpinnedActions,
    score,
    hasTopLevelPermissions,
    usesPullRequestTarget,
  }
}

export function buildShaResolverScript(unpinned: UnpinnedActionRef[]): string {
  if (unpinned.length === 0) return '# All actions are already pinned to 40-char commit SHAs.'
  const unique = Array.from(new Map(unpinned.map((u) => [u.raw, u])).values())
  return [
    '#!/usr/bin/env bash',
    '# Resolve mutable GitHub Action tags to immutable 40-char commit SHAs via GitHub CLI:',
    ...unique.map((u) => `echo "${u.raw} -> $(${u.ghCliCommand})"`),
  ].join('\n')
}
