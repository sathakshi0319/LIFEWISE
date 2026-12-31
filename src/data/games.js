export const GAME_LIST = [
  {
    id: 'patterns',
    title: 'Pattern Recognition',
    emoji: '🧩',
    description: 'Look at the pattern and find what comes next.',
    path: '/brain-games/patterns',
    tone: 'pink',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    emoji: '🃏',
    description: 'Flip the cards and find the matching pairs.',
    path: '/brain-games/memory',
    tone: 'purple',
  },
  {
    id: 'sorting',
    title: 'Sorting',
    emoji: '🧺',
    description: 'Put each picture into the right group.',
    path: '/brain-games/sorting',
    tone: 'orange',
  },
  {
    id: 'sequencing',
    title: 'Step Sequencing',
    emoji: '📋',
    description: 'Put everyday steps in the right order.',
    path: '/brain-games/sequencing',
    tone: 'teal',
  },
  {
    id: 'tracing',
    title: 'Letter & Number Tracing',
    emoji: '✏️',
    description: 'Trace letters and numbers with your finger.',
    path: '/brain-games/tracing',
    tone: 'green',
  },
  {
    id: 'listen-find',
    title: 'Listen and Find',
    emoji: '👂',
    description: 'Listen to the word and pick the right picture.',
    path: '/brain-games/listen-find',
    tone: 'blue',
  },
]

export const memoryPairs = [
  { name: 'Apple', emoji: '🍎' },
  { name: 'Ball', emoji: '⚽' },
  { name: 'Cat', emoji: '🐱' },
  { name: 'Dog', emoji: '🐶' },
  { name: 'Fish', emoji: '🐟' },
  { name: 'Star', emoji: '⭐' },
]

export const sortingRounds = [
  {
    id: 'food-groups',
    title: 'Fruits or Vegetables?',
    bins: [
      { id: 'fruits', label: 'Fruits', emoji: '🍎' },
      { id: 'vegetables', label: 'Vegetables', emoji: '🥕' },
    ],
    items: [
      { name: 'Apple', emoji: '🍎', bin: 'fruits' },
      { name: 'Banana', emoji: '🍌', bin: 'fruits' },
      { name: 'Orange', emoji: '🍊', bin: 'fruits' },
      { name: 'Grapes', emoji: '🍇', bin: 'fruits' },
      { name: 'Carrot', emoji: '🥕', bin: 'vegetables' },
      { name: 'Tomato', emoji: '🍅', bin: 'vegetables' },
      { name: 'Broccoli', emoji: '🥦', bin: 'vegetables' },
      { name: 'Potato', emoji: '🥔', bin: 'vegetables' },
    ],
  },
  {
    id: 'animals-things',
    title: 'Animals or Household Things?',
    bins: [
      { id: 'animals', label: 'Animals', emoji: '🐶' },
      { id: 'household', label: 'Household', emoji: '🏠' },
    ],
    items: [
      { name: 'Dog', emoji: '🐶', bin: 'animals' },
      { name: 'Cat', emoji: '🐱', bin: 'animals' },
      { name: 'Elephant', emoji: '🐘', bin: 'animals' },
      { name: 'Lion', emoji: '🦁', bin: 'animals' },
      { name: 'Chair', emoji: '🪑', bin: 'household' },
      { name: 'Book', emoji: '📘', bin: 'household' },
      { name: 'Clock', emoji: '🕒', bin: 'household' },
      { name: 'Cup', emoji: '☕', bin: 'household' },
    ],
  },
]

export const listenFindItems = [
  { name: 'Apple', emoji: '🍎' },
  { name: 'Ball', emoji: '⚽' },
  { name: 'Cat', emoji: '🐱' },
  { name: 'Dog', emoji: '🐶' },
  { name: 'Fish', emoji: '🐟' },
  { name: 'Carrot', emoji: '🥕' },
  { name: 'Chair', emoji: '🪑' },
  { name: 'Elephant', emoji: '🐘' },
]

export const TRACING_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export const TRACING_NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']
