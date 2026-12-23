// Knows who is logged in. Every component can read it.
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { http, tokenStorage } from '@/api/http'
import { forgetAnswers } from '@/api/knownAnswers'

export const useSessionStore = defineStore('session', () => {
  const user = ref(null)
  let restoring = null

  const isLoggedIn = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.role === 'admin')
  // Only approved international students can trade
  const canTrade = computed(() => user.value?.role === 'user' && user.value.status === 'ACTIVE')

  function start({ token, user: account }) {
    tokenStorage.set(token)
    forgetAnswers()
    user.value = account
  }

  function clear() {
    tokenStorage.clear()
    forgetAnswers()
    user.value = null
  }

  async function refresh() {
    user.value = await http.get('/users/me')
  }

  // After a page reload the token is still in the browser, so we load the account again.
  function restore() {
    restoring ??= tokenStorage.get() ? refresh().catch(() => {}) : Promise.resolve()
    return restoring
  }

  const login = async (form) => start(await http.post('/auth/login', form))
  const register = async (form) => start(await http.post('/auth/register', form))
  const changePassword = async (form) => start(await http.put('/users/me/password', form))

  async function saveProfile(form) {
    user.value = await http.put('/users/me', form)
  }

  async function saveAvatar(file) {
    const form = new FormData()
    form.append('avatar', file)
    user.value = await http.put('/users/me/avatar', form)
  }

  async function removeAvatar() {
    await http.delete('/users/me/avatar')
    await refresh()
  }

  async function closeAccount(form) {
    await http.post('/users/me/close', form)
    clear()
  }

  async function askAgain(form) {
    user.value = await http.put('/users/me/approval', form)
  }

  async function logout() {
    try {
      await http.post('/auth/logout')
    } finally {
      clear()
    }
  }

  return {
    user,
    isLoggedIn,
    isAdmin,
    canTrade,
    clear,
    refresh,
    restore,
    login,
    register,
    logout,
    changePassword,
    askAgain,
    saveProfile,
    saveAvatar,
    removeAvatar,
    closeAccount,
  }
})
