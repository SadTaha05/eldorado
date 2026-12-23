<script setup>
// The last section of the account page. It asks for the password, because there is no way back.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useForm } from '@/utils/useForm'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const router = useRouter()
const isOpen = ref(false)
const { values, errors, generalError, isSending, submit, reset } = useForm({ password: '' })

function open() {
  reset()
  isOpen.value = true
}

async function close() {
  if (!(await submit(session.closeAccount))) return
  isOpen.value = false
  await router.push('/')
  ElMessage.success('Your account is closed. Goodbye and good luck!')
}
</script>

<template>
  <section class="close">
    <div>
      <h2>Close account</h2>
      <p class="muted">For students who leave the university. Your personal data is deleted and your items disappear.</p>
    </div>
    <el-button type="danger" plain @click="open">Close my account</el-button>

    <el-dialog v-model="isOpen" title="Close your account?" append-to-body>
      <el-form label-position="top" :disabled="isSending" @submit.prevent="close">
        <p class="close__text">
          Your name, email, student ID, picture and items are deleted. This cannot be undone. Old reviews stay, but without your
          name.
        </p>
        <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
        <el-form-item label="Your password" :error="errors.password" for="close-password">
          <el-input id="close-password" v-model="values.password" type="password" show-password autocomplete="current-password" />
        </el-form-item>
        <div class="close__buttons">
          <el-button @click="isOpen = false">Keep my account</el-button>
          <el-button type="danger" native-type="submit" :loading="isSending" :disabled="!values.password">Close account</el-button>
        </div>
      </el-form>
    </el-dialog>
  </section>
</template>

<style scoped>
.close {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 2rem;
  border-top: 1px solid var(--line);
}

.close h2 {
  margin-bottom: 0.25rem;
  font-size: var(--text-large);
}

.close__text {
  margin-bottom: 1rem;
}

.close__buttons {
  display: flex;
  justify-content: flex-end;
}
</style>
