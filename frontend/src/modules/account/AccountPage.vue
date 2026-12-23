<script setup>
import { computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import CloseAccount from './CloseAccount.vue'
import IdentityFields from './IdentityFields.vue'
import ProfileForm from './ProfileForm.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { useForm } from '@/utils/useForm'
import { useSessionStore } from '@/stores/session'
import { countryName } from '@/utils/countries'
import { formatDate } from '@/utils/format'

const session = useSessionStore()
const user = computed(() => session.user)

const STATUS_TEXT = {
  PENDING: {
    title: 'Waiting for approval',
    text: 'An admin compares your student ID and home country with the information from the university. You can look around until then.',
  },
  ACTIVE: { title: 'Approved', text: 'You can buy and sell on El Dorado.' },
  REJECTED: { title: 'Not approved', text: 'Please correct your data and ask again.' },
}
const status = computed(() => STATUS_TEXT[user.value.status])

const approval = useForm({ studentId: '', homeCountry: '' })
const password = useForm({ currentPassword: '', newPassword: '' })

onMounted(async () => {
  // The approval may have changed since the last visit
  await session.refresh().catch(() => {})
  if (user.value?.status === 'REJECTED') {
    approval.reset({ studentId: user.value.studentId, homeCountry: user.value.homeCountry })
  }
})

async function askAgain() {
  if (await approval.submit(session.askAgain)) ElMessage.success('Sent. An admin will check your account again.')
}

async function changePassword() {
  if (await password.submit(session.changePassword)) {
    password.reset()
    ElMessage.success('Password changed. Other devices are logged out.')
  }
}
</script>

<template>
  <div v-if="user" class="page account">
    <header class="account__header">
      <UserAvatar :name="user.name" :url="user.avatarUrl" :size="72" />
      <div>
        <h1>{{ user.name }}</h1>
        <p class="muted">Member since {{ formatDate(user.createdAt) }}</p>
      </div>
    </header>

    <section v-if="!session.isAdmin" class="status" :class="`status--${user.status.toLowerCase()}`">
      <h2>{{ status.title }}</h2>
      <p>{{ status.text }}</p>
      <p v-if="user.rejectionReason"><strong>Reason:</strong> {{ user.rejectionReason }}</p>

      <el-form
        v-if="user.status === 'REJECTED'"
        class="status__form"
        label-position="top"
        :disabled="approval.isSending.value"
        @submit.prevent="askAgain"
      >
        <el-alert
          v-if="approval.generalError.value"
          :title="approval.generalError.value"
          type="error"
          show-icon
          :closable="false"
        />
        <IdentityFields
          v-model:student-id="approval.values.studentId"
          v-model:home-country="approval.values.homeCountry"
          :errors="approval.errors.value"
        />
        <el-button type="primary" native-type="submit" :loading="approval.isSending.value">Ask for approval again</el-button>
      </el-form>
    </section>

    <div class="account__columns">
      <ProfileForm v-if="!session.isAdmin" />

      <div class="account__column">
        <section>
          <h2>Private data</h2>
          <p class="muted">Only you and the admins can see this.</p>
          <dl class="data">
            <dt>Email</dt>
            <dd>{{ user.email }}</dd>
            <template v-if="user.studentId">
              <dt>Student ID</dt>
              <dd>{{ user.studentId }}</dd>
              <dt>Home country</dt>
              <dd>{{ countryName(user.homeCountry) }}</dd>
            </template>
          </dl>
        </section>

        <section>
          <h2>Change password</h2>
          <el-form label-position="top" :disabled="password.isSending.value" @submit.prevent="changePassword">
            <el-alert
              v-if="password.generalError.value"
              :title="password.generalError.value"
              type="error"
              show-icon
              :closable="false"
            />
            <el-form-item label="Current password" :error="password.errors.value.currentPassword" for="currentPassword">
              <el-input
                id="currentPassword"
                v-model="password.values.currentPassword"
                type="password"
                show-password
                autocomplete="current-password"
              />
            </el-form-item>
            <el-form-item label="New password" :error="password.errors.value.newPassword" for="newPassword">
              <el-input
                id="newPassword"
                v-model="password.values.newPassword"
                type="password"
                show-password
                autocomplete="new-password"
                maxlength="64"
              />
            </el-form-item>
            <el-button
              type="primary"
              native-type="submit"
              :loading="password.isSending.value"
              :disabled="!password.values.currentPassword || !password.values.newPassword"
            >
              Change password
            </el-button>
          </el-form>
        </section>
      </div>
    </div>

    <CloseAccount v-if="!session.isAdmin" />
  </div>
</template>

<style scoped>
.account {
  display: grid;
  gap: 2.5rem;
  max-width: 960px;
}

.account__header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.status {
  display: grid;
  gap: 0.5rem;
  padding: 1.5rem 1.75rem;
  border-left: 8px solid var(--gold);
  background: var(--gold-pale);
}

.status--active {
  border-color: var(--leaf);
  background: #e5f1e9;
}

.status--rejected {
  border-color: var(--clay);
  background: #f9e6e1;
}

.status h2 {
  font-size: var(--text-large);
}

.status__form {
  max-width: 420px;
  margin-top: 1rem;
}

.account__columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 3rem;
}

.account__column {
  display: grid;
  align-content: start;
  gap: 2.5rem;
}

.account__columns h2 {
  margin-bottom: 0.5rem;
  font-size: var(--text-large);
}

.data {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.75rem 1.5rem;
  margin: 1.25rem 0 0;
}

.data dt {
  color: var(--ink-soft);
}

.data dd {
  margin: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}
</style>
