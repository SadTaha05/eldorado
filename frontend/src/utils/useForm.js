// Shared behaviour of all forms: one request at a time, and errors next to the fields.
import { reactive, ref, watch } from 'vue'

export function useForm(initialValues) {
  const values = reactive({ ...initialValues })
  const errors = ref({})
  const generalError = ref('')
  const isSending = ref(false)

  // A correction removes the error of this field at once
  for (const field of Object.keys(initialValues)) {
    watch(
      () => values[field],
      () => delete errors.value[field],
    )
  }

  // Runs the request. Returns true when it worked.
  async function submit(request) {
    if (isSending.value) return false // protects against a double click
    isSending.value = true
    errors.value = {}
    generalError.value = ''

    try {
      await request(values)
      return true
    } catch (failure) {
      errors.value = failure.fields ?? {}
      if (Object.keys(errors.value).length === 0) generalError.value = failure.message
      return false
    } finally {
      isSending.value = false
    }
  }

  function reset(newValues) {
    Object.assign(values, initialValues, newValues)
    errors.value = {}
    generalError.value = ''
  }

  return { values, errors, generalError, isSending, submit, reset }
}
