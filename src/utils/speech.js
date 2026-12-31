const DEFAULT_LANG = 'en-IN'

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  )
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel()
  }
}

export function speak(message, { lang = DEFAULT_LANG, rate = 0.85 } = {}) {
  if (!isSpeechSupported() || !message) return false

  const speech = new SpeechSynthesisUtterance(message)
  speech.lang = lang
  speech.rate = rate

  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(speech)
  return true
}
