<script setup>
import { useRoute, useRouter } from 'vue-router'
import AuthFrame from './AuthFrame.vue'
import { useForm } from '@/utils/useForm'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const { values, errors, generalError, isSending, submit } = useForm({ email: '', password: '' })

// Only addresses inside this website are allowed, so nobody can build a trap link.
function targetPath() {
  const { redirect } = route.query
  const isInternal = typeof redirect === 'string' && /^\/(?![/\\])/.test(redirect)
  return isInternal ? redirect : '/'
}

async function login() {
  if (await submit(session.login)) router.push(targetPath())
}
</script>

<template>
  <AuthFrame title="Log in">
    <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />

    <el-form label-position="top" size="large" :disabled="isSending" @submit.prevent="login">
      <el-form-item label="Email" :error="errors.email" for="email">
        <el-input id="email" v-model="values.email" type="email" autocomplete="email" maxlength="100" />
      </el-form-item>
      <el-form-item label="Password" :error="errors.password" for="password">
        <el-input id="password" v-model="values.password" type="password" show-password autocomplete="current-password" />
      </el-form-item>
      <el-button
        class="button-gold"
        native-type="submit"
        :loading="isSending"
        :disabled="!values.email || !values.password"
      >
        Log in
      </el-button>
    </el-form>

    <p>New here? <RouterLink to="/register">Create account</RouterLink></p>

    <template #side>
      <h2>Your next find is waiting</h2>
      <p class="side-text">Look at new items, answer buyers, and plan where to meet on campus.</p>
    </template>
  </AuthFrame>
</template>

<style scoped>
.side-text {
  max-width: 38ch;
  margin-top: 0.75rem;
}
</style>
