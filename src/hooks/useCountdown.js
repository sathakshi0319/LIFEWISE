import { useCallback, useEffect, useRef, useState } from 'react'

export function useCountdown(totalSeconds) {
  const [remaining, setRemaining] = useState(totalSeconds)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const endTimeRef = useRef(null)
  const remainingRef = useRef(totalSeconds)
  const intervalRef = useRef(null)

  useEffect(() => {
    remainingRef.current = remaining
  }, [remaining])

  useEffect(() => {
    if (!running) return undefined

    endTimeRef.current = Date.now() + remainingRef.current * 1000
    intervalRef.current = setInterval(() => {
      const next = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      )
      remainingRef.current = next
      setRemaining(next)
      if (next <= 0) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        setRunning(false)
        setFinished(true)
      }
    }, 250)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [running])

  const start = useCallback(() => {
    setRunning(true)
  }, [])

  const pause = useCallback(() => {
    setRunning(false)
  }, [])

  const reset = useCallback(() => {
    setRunning(false)
    setFinished(false)
    remainingRef.current = totalSeconds
    setRemaining(totalSeconds)
  }, [totalSeconds])

  return { remaining, running, finished, start, pause, reset }
}
