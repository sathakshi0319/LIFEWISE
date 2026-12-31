const STORAGE_KEY = 'lifewiseProgress'
const GAMES_KEY = 'lifewiseGames'

function readStringList(key) {
  try {
    const raw = window.localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function writeStringList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // Storage may be unavailable (private mode or quota); progress stays in memory.
  }
}

export function readProgress() {
  return readStringList(STORAGE_KEY)
}

export function writeProgress(list) {
  writeStringList(STORAGE_KEY, list)
}

export function readCompletedGames() {
  return readStringList(GAMES_KEY)
}

export function writeCompletedGames(list) {
  writeStringList(GAMES_KEY, list)
}
