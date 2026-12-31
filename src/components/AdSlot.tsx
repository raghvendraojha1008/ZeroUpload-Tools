import { useEffect, useRef } from 'react'
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOT_BANNER,
  ADSENSE_SLOT_RAIL,
  MONETIZATION_FLAGS,
} from '../lib/site'
import { cn } from '../lib/cn'

interface AdSlotProps {
  variant: 'banner' | 'rail'
  className?: string
}

const SIZES = {
  banner: { height: 'min-h-[90px]', slot: ADSENSE_SLOT_BANNER },
  rail: { height: 'min-h-[250px]', slot: ADSENSE_SLOT_RAIL },
} as const

/**
 * Renders nothing at all until `MONETIZATION_FLAGS.adsEnabled` is true and an
 * AdSense client ID is configured, keeping all pages ad-free by default.
 */
export function AdSlot({ variant, className }: AdSlotProps) {
  const containerRef = useRef<HTMLModElement>(null)
  const size = SIZES[variant]
  const active = MONETIZATION_FLAGS.adsEnabled && Boolean(ADSENSE_CLIENT_ID)

  useEffect(() => {
    if (!active || !containerRef.current) return

    const scope = window as unknown as { adsbygoogle?: unknown[] }
    scope.adsbygoogle = scope.adsbygoogle ?? []
    scope.adsbygoogle.push({})
  }, [active])

  if (!active) return null

  return (
    <aside aria-label="Advertisement" className={cn(size.height, className)}>
      <ins
        ref={containerRef}
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={size.slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  )
}
