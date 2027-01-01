import { Link } from 'react-router-dom'
import { TOOLS } from '../lib/tools'
import { Logo } from './Logo'

const POPULAR_TOOL_IDS = [
  'dpdp-ready',
  'pii-shield',
  'pdf-toolkit',
  'pdf-table-to-csv',
  'invoice-generator',
  'gst-vat-calculator',
  'mcp-config-generator',
  'static-qr-studio',
  'ats-resume-builder',
  'accessibility-auditor',
] as const

export function Footer() {
  const byId = new Map(TOOLS.map((t) => [t.id, t]))
  const popularTools = POPULAR_TOOL_IDS.map((id) => byId.get(id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t),
  )

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Link to="/" className="inline-block transition hover:opacity-90">
            <Logo size="sm" />
          </Link>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            Fast, clean, free developer utilities that run 100% in your browser. No servers, no
            cloud uploads, no tracking.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-[13px] sm:grid-cols-4 sm:gap-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Popular Tools
            </p>
            <ul className="mt-3 space-y-2">
              {popularTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.href}
                    className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/"
                  className="font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-cyan-400 dark:hover:text-cyan-300"
                >
                  All {TOOLS.length} tools →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Categories
            </p>
            <ul className="mt-3 space-y-2">
              {(['Data', 'Security', 'Finance', 'Dev', 'Text'] as const).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/tools/${cat.toLowerCase()}`}
                    className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    {cat} Tools
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Guarantees
            </p>
            <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-400">
              <li>Client-side only</li>
              <li>No account needed</li>
              <li>No file size limit</li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Legal &amp; About
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  to="/about"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  About us
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Terms of service
                </Link>
              </li>
              <li>
                <a
                  href="https://ledgerlint.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 transition hover:underline dark:text-emerald-400"
                >
                  LedgerLint (GST Tools) ↗
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CleanDevTools. Free forever.</p>
          <p>Built with React, Vite &amp; Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  )
}
