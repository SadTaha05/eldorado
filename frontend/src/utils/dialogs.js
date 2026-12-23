// The two questions that the website asks again and again.
import { ElMessageBox } from 'element-plus'

// "Are you sure?" Returns true or false.
export function confirmAction({ title, text, button, keep = 'Cancel' }) {
  return ElMessageBox.confirm(text, title, {
    confirmButtonText: button,
    cancelButtonText: keep,
    confirmButtonClass: 'el-button--danger',
  }).then(
    () => true,
    () => false,
  )
}

// Asks for a reason. Returns the text, or null when the user pressed "Cancel".
export function askReason({ title, text, button, min = 5, max = 150, isDanger = true }) {
  return ElMessageBox.prompt(text, title, {
    confirmButtonText: button,
    cancelButtonText: 'Cancel',
    confirmButtonClass: isDanger ? 'el-button--danger' : '',
    inputType: 'textarea',
    inputValidator: (value) => {
      const length = (value ?? '').trim().length
      if (length < min) return `Please write at least ${min} characters.`
      return length <= max || `Please write at most ${max} characters.`
    },
  }).then(
    ({ value }) => value.trim(),
    () => null,
  )
}
