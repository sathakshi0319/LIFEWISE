import { useCallback, useEffect, useMemo, useState } from 'react'
import { ProgressContext } from './progressContext.js'
import {
  readCompletedGames,
  readProgress,
  writeCompletedGames,
  writeProgress,
} from '../utils/progress.js'

const BRAIN_GAMES_SECTION = 'Brain Games'
const GAMES_REQUIRED = 4

export default function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState(readProgress)
  const [completedGames, setCompletedGames] = useState(readCompletedGames)

  const markComplete = useCallback((section) => {
    setCompleted((prev) => {
      if (prev.includes(section)) return prev
      const next = [...prev, section]
      writeProgress(next)
      return next
    })
  }, [])

  const completeGame = useCallback((gameId) => {
    setCompletedGames((prev) => {
      if (prev.includes(gameId)) return prev
      const next = [...prev, gameId]
      writeCompletedGames(next)
      return next
    })
  }, [])

  useEffect(() => {
    if (completedGames.length >= GAMES_REQUIRED) {
      markComplete(BRAIN_GAMES_SECTION)
    }
  }, [completedGames, markComplete])

  const resetProgress = useCallback(() => {
    writeProgress([])
    writeCompletedGames([])
    setCompleted([])
    setCompletedGames([])
  }, [])

  const value = useMemo(() => {
    const isComplete = (section) => completed.includes(section)
    const isGameComplete = (gameId) => completedGames.includes(gameId)
    return {
      completed,
      completedGames,
      markComplete,
      completeGame,
      resetProgress,
      isComplete,
      isGameComplete,
    }
  }, [completed, completedGames, markComplete, completeGame, resetProgress])

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  )
}
