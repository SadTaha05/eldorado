// Finds a drawing for a category. Admins can add and rename categories, so we look at the words.
const drawings = import.meta.glob('@/assets/categories/*.svg', { eager: true, import: 'default', query: '?url' })

const WORDS = [
  ['books', /book|study|course|notes/i],
  ['electronics', /electr|computer|phone|audio/i],
  ['kitchen', /kitchen|cook|dish/i],
  ['dorm', /dorm|furniture|room|lamp/i],
  ['bikes', /bike|transport|scooter/i],
  ['sports', /sport|hobb|music|game/i],
  ['clothes', /cloth|bag|shoe|wear/i],
]

export function drawingName(categoryName) {
  return WORDS.find(([, words]) => words.test(categoryName))?.[0] ?? 'other'
}

export function categoryArt(categoryName) {
  const name = drawingName(categoryName)
  return Object.entries(drawings).find(([path]) => path.endsWith(`/${name}.svg`))?.[1]
}
