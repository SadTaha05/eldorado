// Turns a search text into a safe pattern for SQL LIKE.
// Without this, a visitor who types % or _ would find everything.
export function likePattern(text) {
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`
}
