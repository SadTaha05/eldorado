// The time limits for reviews. Only calculations, no database, so they are easy to test.
export const DAYS_TO_REVIEW = 14
export const DAYS_TO_EDIT = 7

const DAY = 24 * 60 * 60 * 1000

const addDays = (date, days) => new Date(new Date(date).getTime() + days * DAY)

// Until when can the buyer and the seller write a review?
export const reviewUntil = (completedAt) => addDays(completedAt, DAYS_TO_REVIEW)

export function isReviewOpen(completedAt, now = new Date()) {
  return completedAt !== null && now <= reviewUntil(completedAt)
}

export function isEditOpen(createdAt, now = new Date()) {
  return now <= addDays(createdAt, DAYS_TO_EDIT)
}

// Counts how many reviews have 5, 4, 3, 2 and 1 stars, and the average with one decimal
export function summarize(ratings) {
  const stars = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  for (const rating of ratings) stars[rating] += 1

  const sum = ratings.reduce((total, rating) => total + rating, 0)
  const average = ratings.length ? Math.round((sum / ratings.length) * 10) / 10 : null
  return { count: ratings.length, average, stars }
}
