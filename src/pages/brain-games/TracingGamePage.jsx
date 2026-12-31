import { useEffect, useRef, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import { TRACING_LETTERS, TRACING_NUMBERS } from '../../data/games.js'
import { useProgress } from '../../hooks/useProgress.js'

const SIZE = 480
const SUCCESS_TARGET = 3
const COVERAGE_THRESHOLD = 0.45

const INITIAL_FEEDBACK = {
  text: 'Trace the shape with your finger or mouse.',
  tone: 'neutral',
}

function getFont(char) {
  const fontSize = char.length > 1 ? 220 : 330
  return `bold ${fontSize}px "Comic Sans MS", "Segoe UI", Arial, sans-serif`
}

export default function TracingGamePage() {
  const { completeGame } = useProgress()
  const [mode, setMode] = useState('letters')
  const [charIndex, setCharIndex] = useState(0)
  const [successCount, setSuccessCount] = useState(0)
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)

  const guideCanvasRef = useRef(null)
  const drawCanvasRef = useRef(null)
  const maskRef = useRef(null)
  const drawingRef = useRef(false)
  const drawnRef = useRef(false)
  const lastPointRef = useRef(null)

  const chars = mode === 'letters' ? TRACING_LETTERS : TRACING_NUMBERS
  const char = chars[charIndex]

  useEffect(() => {
    const guideCanvas = guideCanvasRef.current
    const drawCanvas = drawCanvasRef.current
    if (!guideCanvas || !drawCanvas || finished) return

    const guideCtx = guideCanvas.getContext('2d')
    const drawCtx = drawCanvas.getContext('2d')
    guideCtx.clearRect(0, 0, SIZE, SIZE)
    drawCtx.clearRect(0, 0, SIZE, SIZE)
    drawnRef.current = false

    const font = getFont(char)

    guideCtx.font = font
    guideCtx.textAlign = 'center'
    guideCtx.textBaseline = 'middle'
    guideCtx.lineWidth = 8
    guideCtx.strokeStyle = '#8fbfa4'
    guideCtx.setLineDash([16, 12])
    guideCtx.strokeText(char, SIZE / 2, SIZE / 2)

    let mask = maskRef.current
    if (!mask) {
      mask = document.createElement('canvas')
      mask.width = SIZE
      mask.height = SIZE
      maskRef.current = mask
    }
    const maskCtx = mask.getContext('2d')
    maskCtx.clearRect(0, 0, SIZE, SIZE)
    maskCtx.font = font
    maskCtx.textAlign = 'center'
    maskCtx.textBaseline = 'middle'
    maskCtx.fillStyle = '#000000'
    maskCtx.fillText(char, SIZE / 2, SIZE / 2)
  }, [char, finished])

  useEffect(() => {
    return () => {
      drawingRef.current = false
    }
  }, [])

  const getPoint = (event) => {
    const canvas = drawCanvasRef.current
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) * SIZE) / rect.width,
      y: ((event.clientY - rect.top) * SIZE) / rect.height,
    }
  }

  const measureCoverage = () => {
    const drawCanvas = drawCanvasRef.current
    const mask = maskRef.current
    if (!drawCanvas || !mask) return 0

    const drawData = drawCanvas
      .getContext('2d')
      .getImageData(0, 0, SIZE, SIZE).data
    const maskData = mask.getContext('2d').getImageData(0, 0, SIZE, SIZE).data

    let maskTotal = 0
    let covered = 0
    for (let y = 0; y < SIZE; y += 2) {
      for (let x = 0; x < SIZE; x += 2) {
        const index = (y * SIZE + x) * 4
        if (maskData[index + 3] > 60) {
          maskTotal += 1
          if (drawData[index + 3] > 30) covered += 1
        }
      }
    }
    return maskTotal > 0 ? covered / maskTotal : 0
  }

  const handlePointerDown = (event) => {
    if (finished) return
    const canvas = drawCanvasRef.current
    if (!canvas) return

    event.preventDefault()
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId)
      } catch {
        // Ignore pointer capture failures (e.g. synthetic events).
      }
    }

    const ctx = canvas.getContext('2d')
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#2f7d5b'

    const point = getPoint(event)
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    ctx.lineTo(point.x + 0.1, point.y + 0.1)
    ctx.stroke()

    drawingRef.current = true
    drawnRef.current = true
    lastPointRef.current = point
  }

  const handlePointerMove = (event) => {
    if (!drawingRef.current || finished) return
    const canvas = drawCanvasRef.current
    if (!canvas) return

    event.preventDefault()
    const point = getPoint(event)
    const last = lastPointRef.current
    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    lastPointRef.current = point
  }

  const handlePointerUp = (event) => {
    if (!drawingRef.current) return
    drawingRef.current = false
    lastPointRef.current = null

    if (event.currentTarget.releasePointerCapture) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore pointer capture failures.
      }
    }

    if (!drawnRef.current || finished) return

    const coverage = measureCoverage()
    if (coverage < COVERAGE_THRESHOLD) {
      setFeedback({
        text: 'Good try! Trace more of the dotted shape.',
        tone: 'hint',
      })
      return
    }

    const nextSuccess = successCount + 1
    if (nextSuccess >= SUCCESS_TARGET) {
      setSuccessCount(SUCCESS_TARGET)
      completeGame('tracing')
      setFeedback({ text: 'Wonderful tracing! ⭐', tone: 'success' })
      setFinished(true)
    } else {
      setSuccessCount(nextSuccess)
      setFeedback({
        text: `Great tracing! ${SUCCESS_TARGET - nextSuccess} more to finish.`,
        tone: 'success',
      })
      setCharIndex((prev) => (prev + 1) % chars.length)
    }
  }

  const resetCanvasFeedback = () => {
    setFeedback(INITIAL_FEEDBACK)
  }

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setCharIndex(0)
    setSuccessCount(0)
    resetCanvasFeedback()
  }

  const handlePrev = () => {
    setCharIndex((prev) => (prev - 1 + chars.length) % chars.length)
    resetCanvasFeedback()
  }

  const handleNext = () => {
    setCharIndex((prev) => (prev + 1) % chars.length)
    resetCanvasFeedback()
  }

  const handleRestart = () => {
    setCharIndex(0)
    setSuccessCount(0)
    setFinished(false)
    resetCanvasFeedback()
  }

  if (finished) {
    return (
      <GameShell
        title="Letter & Number Tracing"
        emoji="✏️"
        subtitle="Trace letters and numbers with your finger."
      >
        <CompletionPanel
          title="You are a tracing star! 🎉"
          message="Great job tracing! You can practise more letters and numbers any time."
          onRestart={handleRestart}
          restartLabel="Trace Again"
        />
      </GameShell>
    )
  }

  return (
    <GameShell
      title="Letter & Number Tracing"
      emoji="✏️"
      subtitle="Trace letters and numbers with your finger."
    >
      <section className="lesson-card" aria-label="Tracing game">
        <div className="chip-row" role="group" aria-label="Choose tracing type">
          <button
            type="button"
            className="chip"
            aria-pressed={mode === 'letters'}
            onClick={() => handleModeChange('letters')}
          >
            🔤 Letters
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={mode === 'numbers'}
            onClick={() => handleModeChange('numbers')}
          >
            🔢 Numbers
          </button>
        </div>

        <p className="tracing-title">
          Trace the {mode === 'letters' ? 'letter' : 'number'}:{' '}
          <strong>{char}</strong>
        </p>

        <div className="tracing-stage">
          <canvas
            ref={guideCanvasRef}
            width={SIZE}
            height={SIZE}
            className="tracing-canvas tracing-canvas--guide"
            aria-hidden="true"
          />
          <canvas
            ref={drawCanvasRef}
            width={SIZE}
            height={SIZE}
            className="tracing-canvas tracing-canvas--draw"
            aria-label={`Tracing area for ${char}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>

        <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

        <div className="lesson-actions">
          <button type="button" className="btn btn--secondary" onClick={handlePrev}>
            ⬅️ Previous
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleNext}>
            Next ➡️
          </button>
        </div>

        <p className="tracing-progress">
          Traced: {successCount} of {SUCCESS_TARGET}
        </p>
      </section>
    </GameShell>
  )
}
