import { useEffect, useState } from 'react'

/**
 * SSR-safe localStorage-backed state hook.
 * Renders `defaultValue` during SSG prerender so HTML stays deterministic,
 * then hydrates from localStorage on mount and persists subsequent edits.
 */
export function usePersistedState<T>(key: string, defaultValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(defaultValue)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) {
        setState(JSON.parse(raw) as T)
      }
    } catch {
      /* ignore storage read errors */
    } finally {
      setHydrated(true)
    }
  }, [key])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* ignore quota / private mode errors */
    }
  }, [key, state, hydrated])

  return [state, setState]
}
