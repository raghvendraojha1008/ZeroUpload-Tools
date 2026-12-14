import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TOOLS, type Tool } from './tools'

const STORAGE_KEY = 'cdt-recent-tools'
const MAX_RECENT = 4

function readRecentIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useTrackRecentTool() {
  const { pathname } = useLocation()

  useEffect(() => {
    const match = TOOLS.find((t) => t.href === pathname)
    if (!match) return
    try {
      const next = [match.id, ...readRecentIds().filter((id) => id !== match.id)].slice(0, MAX_RECENT)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* localStorage unavailable */
    }
  }, [pathname])
}

export function useRecentTools(): Tool[] {
  const [ids, setIds] = useState<string[]>([])

  useEffect(() => {
    setIds(readRecentIds())
  }, [])

  return ids
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is Tool => Boolean(t))
}
