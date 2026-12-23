import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useForm } from '@/utils/useForm'

const failure = (fields, message = 'Please check the form.') => Object.assign(new Error(message), { fields })

describe('useForm', () => {
  it('shows the errors of the server next to the fields', async () => {
    const form = useForm({ title: '' })
    const worked = await form.submit(() => Promise.reject(failure({ title: 'Too short' })))
    expect(worked).toBe(false)
    expect(form.errors.value).toEqual({ title: 'Too short' })
    expect(form.generalError.value).toBe('')
  })

  it('shows a general error when no field is wrong', async () => {
    const form = useForm({ title: '' })
    await form.submit(() => Promise.reject(failure({}, 'The server does not answer.')))
    expect(form.generalError.value).toBe('The server does not answer.')
  })

  it('removes the error of a field as soon as the user corrects it', async () => {
    const form = useForm({ title: '', price: '' })
    await form.submit(() => Promise.reject(failure({ title: 'Too short', price: 'Missing' })))
    form.values.title = 'Desk lamp'
    await nextTick()
    expect(form.errors.value).toEqual({ price: 'Missing' })
  })

  it('sends only one request after a double click', async () => {
    const form = useForm({ title: 'Lamp' })
    const request = vi.fn(() => new Promise((done) => setTimeout(done, 10)))
    const [first, second] = await Promise.all([form.submit(request), form.submit(request)])
    expect([first, second]).toEqual([true, false])
    expect(request).toHaveBeenCalledTimes(1)
  })
})
