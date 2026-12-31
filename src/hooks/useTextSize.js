import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'lifewiseTextSize'
const MIN = 14
const MAX = 26
const DEFAULT = 16

function readSize() {
  try {
    const raw = Number(window.localStorage.getItem(STORAGE_KEY))
    if (Number.isFinite(raw) && raw >= MIN && raw <= MAX) return raw
  } catch {
    // Storage unavailable; fall back to the default size.
  }
  return DEFAULT
}

export function applyStoredTextSize() {
  if (typeof document === 'undefined') return
  document.documentElement.style.fontSize = `${readSize()}px`
}

export function useTextSize() {
  const [size, setSize] = useState(readSize)

  useEffect(() => {
    document.documentElement.style.fontSize = `${size}px`
    try {
      window.localStorage.setItem(STORAGE_KEY, String(size))
    } catch {
      // Ignore storage failures.
    }
  }, [size])

  const changeTextSize = useCallback((delta) => {
    setSize((prev) => Math.max(MIN, Math.min(MAX, prev + delta)))
  }, [])

  return {
    size,
    changeTextSize,
    canIncrease: size < MAX,
    canDecrease: size > MIN,
  }
}
