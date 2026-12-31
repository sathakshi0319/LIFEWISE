import { useEffect, useRef, useState } from 'react'
import Feedback from '../../components/Feedback.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { scheduleGroups } from '../../data/schedule.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const STORAGE_KEY = 'lifewiseDaySchedule'
const TOTAL_ITEMS = scheduleGroups.reduce(
  (sum, group) => sum + group.items.length,
  0,
)

function getTodayKey() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function loadChecked(todayKey) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.date !== todayKey) return []
    return Array.isArray(parsed.checkedIds)
      ? parsed.checkedIds.filter((id) => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

export default function LifeSkillsSchedulePage() {
  const [dayKey, setDayKey] = useState(getTodayKey)
  const [checkedIds, setCheckedIds] = useState(() => loadChecked(getTodayKey()))
  const prevAllDoneRef = useRef(false)
  const speechSupported = isSpeechSupported()

  const allDone = checkedIds.length === TOTAL_ITEMS

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ date: dayKey, checkedIds }),
      )
    } catch {
      // Storage may be unavailable; the checklist still works during this visit.
    }
  }, [dayKey, checkedIds])

  useEffect(() => {
    const intervalId = setInterval(() => {
      const today = getTodayKey()
      if (today !== dayKey) {
        setDayKey(today)
        setCheckedIds([])
      }
    }, 30000)
    return () => clearInterval(intervalId)
  }, [dayKey])

  useEffect(() => {
    if (allDone && !prevAllDoneRef.current && speechSupported) {
      speak('Great job! You finished your whole day plan!')
    }
    prevAllDoneRef.current = allDone
  }, [allDone, speechSupported])

  useEffect(() => stopSpeaking, [])

  const toggleItem = (item) => {
    setCheckedIds((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id],
    )
  }

  const handleReset = () => {
    stopSpeaking()
    setCheckedIds([])
  }

  return (
    <>
      <LessonProgress
        label={`My Day: ${checkedIds.length} of ${TOTAL_ITEMS} jobs done`}
        current={checkedIds.length}
        total={TOTAL_ITEMS}
      />

      <div className="schedule-groups">
        {scheduleGroups.map((group) => (
          <section
            key={group.id}
            className={`lesson-card schedule-group schedule-group--${group.id}`}
            aria-label={`${group.title} plan`}
          >
            <h3>
              <span aria-hidden="true">{group.emoji}</span> {group.title}
            </h3>
            <div className="schedule-items">
              {group.items.map((item) => {
                const checked = checkedIds.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`schedule-item${checked ? ' is-checked' : ''}`}
                    aria-pressed={checked}
                    onClick={() => toggleItem(item)}
                  >
                    <span className="schedule-item__emoji" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="schedule-item__label">{item.label}</span>
                    <span className="schedule-item__check" aria-hidden="true">
                      {checked ? '✅' : '⬜'}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <Feedback tone={allDone ? 'success' : 'neutral'}>
        {allDone
          ? 'Great job! You finished your whole day plan! 🌟'
          : 'Tap each job when you have finished it.'}
      </Feedback>

      <div className="lesson-actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={handleReset}
          disabled={checkedIds.length === 0}
        >
          Reset Today
        </button>
      </div>
    </>
  )
}
