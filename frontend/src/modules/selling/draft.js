// Keeps the text of an unfinished form in the browser tab.
// If the login ends or the page is reloaded, the user does not lose the text.
const KEY = 'eldorado.sell-draft'

export function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

export function saveDraft(values) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(values))
  } catch {
    // The browser does not allow storage. The form still works.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing to do
  }
}
