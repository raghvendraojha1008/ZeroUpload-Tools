import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, Lock, QrCode, Sparkles } from 'lucide-react'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { CopyButton } from '../components/CopyButton'
import { JsonLd } from '../components/FaqAccordion'
import { Panel } from '../components/Panel'
import { PipelineBar } from '../components/PipelineBar'
import { StatStrip } from '../components/StatStrip'
import { StepRoadmap } from '../components/StepRoadmap'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../components/ToolGuide'
import { ToolHeader } from '../components/ToolHeader'
import { FAQ_ITEMS, PRIVACY_INTRO, PRIVACY_POINTS, STEPS } from '../features/static-qr-studio/content'
import {
  contrastRatio,
  encodeQrMatrix,
  formatUpiUri,
  formatVCardPayload,
  formatWifiPayload,
  renderQrSvg,
  type QrEccLevel,
  type QrModuleStyle,
} from '../features/static-qr-studio/qr'
import { PAGE_META } from '../lib/pageMeta'
import { usePageMeta } from '../lib/usePageMeta'

type PayloadMode = 'url' | 'upi' | 'wifi' | 'vcard' | 'text'

const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)
const APP_SCHEMA = buildAppSchema({
  name: 'Permanent Static QR Studio',
  description:
    'Generate non-expiring static QR codes for URLs, UPI payments, Wi-Fi networks, and vCards locally with free SVG and 300-DPI PNG exports.',
  features: [
    '100% static ISO/IEC 18004 QR encoding with zero tracking redirects',
    'Dedicated URL, UPI Payment, Wi-Fi, vCard, and Plain Text builders',
    'Free SVG vector and high-DPI PNG exports with scan contrast checks',
  ],
})

export function StaticQrStudio() {
  usePageMeta(PAGE_META.staticQrStudio)

  const [mode, setMode] = useState<PayloadMode>('url')
  const [urlValue, setUrlValue] = useState('')
  const [textValue, setTextValue] = useState('')

  // UPI
  const [upiPa, setUpiPa] = useState('')
  const [upiPn, setUpiPn] = useState('')
  const [upiAm, setUpiAm] = useState('')
  const [upiTn, setUpiTn] = useState('')

  // Wi-Fi
  const [wifiSsid, setWifiSsid] = useState('')
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA')
  const [wifiPass, setWifiPass] = useState('')
  const [wifiHidden, setWifiHidden] = useState(false)

  // vCard
  const [vcName, setVcName] = useState('')
  const [vcOrg, setVcOrg] = useState('')
  const [vcTitle, setVcTitle] = useState('')
  const [vcPhone, setVcPhone] = useState('')
  const [vcEmail, setVcEmail] = useState('')
  const [vcUrl, setVcUrl] = useState('')

  // Visual config
  const [ecc, setEcc] = useState<QrEccLevel>('M')
  const [quietZone, setQuietZone] = useState(4)
  const [moduleStyle, setModuleStyle] = useState<QrModuleStyle>('square')
  const [fgColor, setFgColor] = useState('#0f172a')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [badgeText, setBadgeText] = useState('')

  const payload = useMemo(() => {
    if (mode === 'url') return urlValue.trim()
    if (mode === 'text') return textValue.trim()
    if (mode === 'upi') {
      return formatUpiUri({ pa: upiPa, pn: upiPn, am: upiAm, tn: upiTn, cu: 'INR' })
    }
    if (mode === 'wifi') {
      return formatWifiPayload({
        ssid: wifiSsid,
        encryption: wifiEnc,
        password: wifiPass,
        hidden: wifiHidden,
      })
    }
    return formatVCardPayload({
      fullName: vcName,
      org: vcOrg,
      title: vcTitle,
      phone: vcPhone,
      email: vcEmail,
      url: vcUrl,
    })
  }, [
    mode,
    urlValue,
    textValue,
    upiPa,
    upiPn,
    upiAm,
    upiTn,
    wifiSsid,
    wifiEnc,
    wifiPass,
    wifiHidden,
    vcName,
    vcOrg,
    vcTitle,
    vcPhone,
    vcEmail,
    vcUrl,
  ])

  const hasPayload = payload.length > 0

  const effectiveEcc: QrEccLevel = badgeText.trim() && (ecc === 'L' || ecc === 'M') ? 'Q' : ecc

  const encoded = useMemo(() => {
    if (!hasPayload) return { matrix: null, svg: '', error: null }
    try {
      const matrix = encodeQrMatrix(payload, effectiveEcc)
      const svg = renderQrSvg(matrix, {
        quietZone,
        fgColor,
        bgColor,
        moduleStyle,
        badgeText,
        sizePx: 600,
      })
      return { matrix, svg, error: null }
    } catch (err: unknown) {
      return {
        matrix: null,
        svg: '',
        error: err instanceof Error ? err.message : 'Unable to encode payload',
      }
    }
  }, [hasPayload, payload, effectiveEcc, quietZone, fgColor, bgColor, moduleStyle, badgeText])

  const contrast = useMemo(() => contrastRatio(fgColor, bgColor), [fgColor, bgColor])
  const lowContrast = contrast < 4.5

  const handleLoadSample = () => {
    if (mode === 'url') setUrlValue('https://cleandevtools.com/tools/static-qr-studio')
    else if (mode === 'upi') {
      setUpiPa('studio.payments@okaxis')
      setUpiPn('Northstar Design Studio')
      setUpiAm('1500')
      setUpiTn('Invoice INV-2026-09')
    } else if (mode === 'wifi') {
      setWifiSsid('StudioGuest_5G')
      setWifiEnc('WPA')
      setWifiPass('CoffeeAndCode2026')
      setWifiHidden(false)
    } else if (mode === 'vcard') {
      setVcName('Alex Rivera')
      setVcOrg('Northstar Telemetry')
      setVcTitle('Lead Systems Architect')
      setVcPhone('+1 555 234 8910')
      setVcEmail('alex@example.com')
      setVcUrl('https://example.com')
    } else {
      setTextValue('WIFI-BACKUP-KEY: 98F2-44C1-B019')
    }
  }

  const handleClear = () => {
    setUrlValue('')
    setTextValue('')
    setUpiPa('')
    setUpiPn('')
    setUpiAm('')
    setUpiTn('')
    setWifiSsid('')
    setWifiPass('')
    setVcName('')
    setVcOrg('')
    setVcTitle('')
    setVcPhone('')
    setVcEmail('')
    setVcUrl('')
    setBadgeText('')
  }

  const downloadSvg = () => {
    if (!encoded.svg) return
    const blob = new Blob([encoded.svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `static-qr-${mode}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadPng = () => {
    if (!encoded.svg) return
    const img = new Image()
    const svgBlob = new Blob([encoded.svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1200
      canvas.height = 1200
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1200, 1200)
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return
          const pngUrl = URL.createObjectURL(pngBlob)
          const a = document.createElement('a')
          a.href = pngUrl
          a.download = `static-qr-${mode}-1200px.png`
          a.click()
          URL.revokeObjectURL(pngUrl)
        }, 'image/png')
      }
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd id="static-qr-app-schema" data={APP_SCHEMA} />
      <JsonLd id="static-qr-faq-schema" data={FAQ_SCHEMA} />

      <Breadcrumbs items={[{ label: 'Tools', to: '/' }, { label: 'Static QR Studio' }]} />

      <ToolHeader
        title="Permanent Static"
        highlight="QR Studio"
        description="Build 100% static QR codes for URLs, UPI payments, Wi-Fi cards, and vContacts that never expire, never redirect through a paywall, and export free SVG + PNG locally."
        badges={[
          { icon: QrCode, label: 'SVG + 1200px PNG' },
          { icon: Lock, label: 'Zero tracking redirects' },
        ]}
      />

      <div className="mt-6 space-y-4">
        <StepRoadmap
          steps={[
            { label: '1. Choose type & enter payload', active: !hasPayload, done: hasPayload },
            { label: '2. Tune ECC, margin & contrast', active: hasPayload && !encoded.matrix, done: Boolean(encoded.matrix) },
            { label: '3. Export SVG or PNG', active: Boolean(encoded.matrix), done: false },
          ]}
        />

        <Panel
          title="Step 1 · Payload Type & Content"
          icon={QrCode}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Load Sample
              </button>
              {hasPayload ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        >
          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                ['url', 'Website URL'],
                ['upi', 'UPI Payment'],
                ['wifi', 'Wi-Fi Login'],
                ['vcard', 'vCard Contact'],
                ['text', 'Plain Text'],
              ] as Array<[PayloadMode, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  mode === key
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'url' ? (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Destination URL (encoded verbatim, never wrapped in a tracking redirect)
              </span>
              <input
                type="url"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://yourdomain.com/menu"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          ) : null}

          {mode === 'upi' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  UPI ID / VPA *
                </span>
                <input
                  value={upiPa}
                  onChange={(e) => setUpiPa(e.target.value)}
                  placeholder="merchant@okicici"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Payee / Business Name
                </span>
                <input
                  value={upiPn}
                  onChange={(e) => setUpiPn(e.target.value)}
                  placeholder="Acme Studio"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Fixed Amount (INR, optional)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={upiAm}
                  onChange={(e) => setUpiAm(e.target.value)}
                  placeholder="Leave blank to let payer type amount"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Payment Note (optional)
                </span>
                <input
                  value={upiTn}
                  onChange={(e) => setUpiTn(e.target.value)}
                  placeholder="Invoice #204"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          ) : null}

          {mode === 'wifi' ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Network Name (SSID) *
                </span>
                <input
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="OfficeGuest_5G"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Security
                </span>
                <select
                  value={wifiEnc}
                  onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (No Password)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Password
                </span>
                <input
                  value={wifiPass}
                  disabled={wifiEnc === 'nopass'}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Network password"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          ) : null}

          {mode === 'vcard' ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={vcName}
                onChange={(e) => setVcName(e.target.value)}
                placeholder="Full Name *"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={vcOrg}
                onChange={(e) => setVcOrg(e.target.value)}
                placeholder="Company / Organization"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={vcTitle}
                onChange={(e) => setVcTitle(e.target.value)}
                placeholder="Role / Title"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={vcPhone}
                onChange={(e) => setVcPhone(e.target.value)}
                placeholder="Phone Number"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={vcEmail}
                onChange={(e) => setVcEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                value={vcUrl}
                onChange={(e) => setVcUrl(e.target.value)}
                placeholder="Website URL"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ) : null}

          {mode === 'text' ? (
            <textarea
              rows={3}
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="Paste any UTF-8 text, backup code, or crypto address..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
            />
          ) : null}
        </Panel>

        {hasPayload ? (
          <>
            {encoded.matrix ? (
              <StatStrip
                items={[
                  {
                    label: 'QR Version',
                    value: `V${encoded.matrix.version} (${encoded.matrix.size}×${encoded.matrix.size})`,
                  },
                  { label: 'Error Correction', value: `Level ${effectiveEcc}` },
                  {
                    label: 'Scan Contrast',
                    value: `${contrast.toFixed(1)}:1`,
                    tone: lowContrast ? 'warn' : 'ok',
                    icon: lowContrast ? AlertTriangle : CheckCircle2,
                  },
                  { label: 'Payload Size', value: `${new TextEncoder().encode(payload).length} B` },
                ]}
              />
            ) : null}

            {encoded.error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {encoded.error}
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Panel title="Step 2 · Style, Error Correction & Contrast" icon={QrCode}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Error Correction Level
                      </span>
                      <select
                        value={ecc}
                        onChange={(e) => setEcc(e.target.value as QrEccLevel)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="L">L (7% — Most compact)</option>
                        <option value="M">M (15% — Balanced default)</option>
                        <option value="Q">Q (25% — Good with badges)</option>
                        <option value="H">H (30% — Outdoor/scuff safe)</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Module Shape
                      </span>
                      <select
                        value={moduleStyle}
                        onChange={(e) => setModuleStyle(e.target.value as QrModuleStyle)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="square">Crisp Square (Fastest scan)</option>
                        <option value="rounded">Rounded Tiles</option>
                        <option value="dots">Circular Dots</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Foreground Color
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                        />
                        <input
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                        />
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Background Color
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-0.5 dark:border-slate-700"
                        />
                        <input
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                        />
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Quiet Zone Border ({quietZone} modules)
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={8}
                        value={quietZone}
                        onChange={(e) => setQuietZone(Number(e.target.value))}
                        className="w-full accent-emerald-600"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Center Label Badge (optional)
                      </span>
                      <input
                        value={badgeText}
                        maxLength={10}
                        onChange={(e) => setBadgeText(e.target.value)}
                        placeholder="e.g. PAY / MENU"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </label>
                  </div>

                  {lowContrast ? (
                    <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                      Contrast is {contrast.toFixed(1)}:1. Use at least 4.5:1 dark-on-light contrast so camera sensors decode reliably under indoor light.
                    </p>
                  ) : null}

                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <span className="font-semibold uppercase tracking-wider text-slate-400">
                      Encoded static payload:{' '}
                    </span>
                    <span className="break-all">{payload}</span>
                  </div>
                </Panel>
              </div>

              <div className="lg:col-span-6">
                <Panel
                  title="Step 3 · Live Preview & Free Vector Export"
                  action={
                    encoded.svg ? (
                      <div className="flex flex-wrap gap-2">
                        <CopyButton value={encoded.svg} label="Copy SVG" />
                        <CopyButton value={payload} label="Copy Payload" />
                      </div>
                    ) : null
                  }
                >
                  {encoded.svg ? (
                    <div className="flex flex-col items-center gap-4">
                      <div
                        className="w-full max-w-[280px] overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 [&>svg]:h-auto [&>svg]:w-full"
                        dangerouslySetInnerHTML={{ __html: encoded.svg }}
                      />
                      <div className="flex w-full flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={downloadSvg}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                        >
                          <Download className="h-4 w-4" />
                          Download Vector SVG
                        </button>
                        <button
                          type="button"
                          onClick={downloadPng}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          <Download className="h-4 w-4" />
                          Download 1200px PNG
                        </button>
                      </div>
                    </div>
                  ) : null}
                </Panel>
              </div>
            </div>

            <PipelineBar
              targets={[
                { label: 'Print Sheet Grid Maker', to: '/tools/print-sheet-maker', payload: '' },
                { label: 'Optimize Vector SVG', to: '/tools/svg-optimizer', payload: encoded.svg },
              ]}
            />
          </>
        ) : null}
      </div>

      <ToolGuide
        howToTitle="How to Create Permanent Static QR Codes Without Expiration"
        howToIntro="Encode URLs, UPI links, Wi-Fi logins, and digital business cards straight into scannable vector QR pixels inside your browser."
        steps={STEPS}
        privacyIntro={PRIVACY_INTRO}
        privacyPoints={PRIVACY_POINTS}
        faqTitle="Static QR Studio Questions"
        faqIntro="Why static codes beat redirect trials for printed signage, menus, and payment standees."
        faqs={FAQ_ITEMS}
        toolId="static-qr-studio"
        category="Dev"
      />
    </div>
  )
}
