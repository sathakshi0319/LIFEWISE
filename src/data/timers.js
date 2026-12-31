export const timers = [
  {
    id: 'hands',
    title: 'Handwashing',
    emoji: '🧼',
    seconds: 20,
    finishMessage: 'Great job! Your hands are clean.',
    prompts: [
      { at: 0, text: 'Wet your hands with clean water.' },
      { at: 5, text: 'Add some soap.' },
      { at: 10, text: 'Rub your palms and fingers.' },
      { at: 15, text: 'Rinse with clean water.' },
    ],
  },
  {
    id: 'teeth',
    title: 'Brushing Teeth',
    emoji: '🪥',
    seconds: 120,
    finishMessage: 'Great brushing! Your teeth are clean.',
    prompts: [
      { at: 0, text: 'Brush the top left teeth.' },
      { at: 30, text: 'Brush the top right teeth.' },
      { at: 60, text: 'Brush the bottom left teeth.' },
      { at: 90, text: 'Brush the bottom right teeth.' },
    ],
  },
]
