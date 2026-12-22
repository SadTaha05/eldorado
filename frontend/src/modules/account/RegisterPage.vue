<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AuthFrame from './AuthFrame.vue'
import IdentityFields from './IdentityFields.vue'
import { useForm } from '@/utils/useForm'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const session = useSessionStore()
const { values, errors, generalError, isSending, submit } = useForm({
  email: '',
  password: '',
  name: '',
  studentId: '',
  homeCountry: '',
  isInternationalStudent: false,
})

async function register() {
  if (await submit(session.register)) {
    ElMessage.success('Account created.')
    router.push('/account')
  }
}
</script>

<template>
  <AuthFrame title="Create account">
    <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />

    <el-form label-position="top" size="large" :disabled="isSending" @submit.prevent="register">
      <el-form-item label="Display name" :error="errors.name" for="name">
        <el-input id="name" v-model="values.name" autocomplete="name" maxlength="50" placeholder="Other students see this name" />
      </el-form-item>
      <el-form-item label="Email" :error="errors.email" for="email">
        <el-input id="email" v-model="values.email" type="email" autocomplete="email" maxlength="100" />
      </el-form-item>
      <el-form-item label="Password" :error="errors.password" for="password">
        <el-input
          id="password"
          v-model="values.password"
          type="password"
          show-password
          autocomplete="new-password"
          maxlength="64"
          placeholder="8 or more characters, with a letter and a digit"
        />
      </el-form-item>
      <IdentityFields v-model:student-id="values.studentId" v-model:home-country="values.homeCountry" :errors="errors" />
      <el-form-item :error="errors.isInternationalStudent">
        <el-checkbox v-model="values.isInternationalStudent" class="confirm">
          I am an international student of the university.
        </el-checkbox>
      </el-form-item>
      <el-button class="button-gold" native-type="submit" :loading="isSending">Create account</el-button>
    </el-form>

    <p>Already have an account? <RouterLink to="/login">Log in</RouterLink></p>

    <template #side>
      <h2>Only international students trade here</h2>
      <ol class="steps">
        <li>You create an account with your student ID.</li>
        <li>An admin checks it and approves you.</li>
        <li>You buy and sell on campus.</li>
      </ol>
      <p class="privacy">Other users never see your email, student ID or home country.</p>
    </template>
  </AuthFrame>
</template>

<style scoped>
.confirm {
  height: auto;
  white-space: normal;
}

.steps {
  display: grid;
  gap: 0.75rem;
  max-width: 42ch;
  margin: 1.25rem 0 1.5rem;
  padding-left: 1.4rem;
}

.steps li::marker {
  color: var(--gold);
  font-family: var(--font-display);
  font-weight: 800;
}

.privacy {
  max-width: 42ch;
  color: #c4d8d9;
}
</style>
