// The server can be far away, then every request takes a moment.
// This file remembers the last answers of public pages. A page shows the known answer at once
// and replaces it as soon as the fresh answer arrives, so nobody sees old data for long.
import { http } from './http'

const MOST = 40
const answers = new Map()

function keyOf(path, params = {}) {
  const used = Object.entries(params).filter(([, value]) => value !== undefined && value !== null)
  return `${path}?${new URLSearchParams(used.sort())}`
}

// The last answer, or null
export function recall(path, params) {
  return answers.get(keyOf(path, params)) ?? null
}

// Always asks the server, and remembers what it says
export async function fetchAndRemember(path, params) {
  const key = keyOf(path, params)
  try {
    const answer = await http.get(path, { params })
    answers.delete(key) // the newest answer moves to the end of the list
    answers.set(key, answer)
    if (answers.size > MOST) answers.delete(answers.keys().next().value)
    return answer
  } catch (error) {
    // For example, the item was deleted. Without a connection, the old answer is still useful.
    if (error.status >= 400 && error.status < 500) answers.delete(key)
    throw error
  }
}

// The next person on this computer must not see what the last one saw
export function forgetAnswers() {
  answers.clear()
}
