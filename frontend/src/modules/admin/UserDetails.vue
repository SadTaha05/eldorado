<script setup>
// Side panel with one user and the history of all admin decisions
import { ref, watch } from 'vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'
import { countryName } from '@/utils/countries'
import { formatDateTime } from '@/utils/format'

const props = defineProps({ userId: { type: Number, default: null } })
defineEmits(['close'])

const ACTION_LABELS = {
  APPROVE_USER: 'Approved',
  REJECT_USER: 'Rejected',
  BLOCK_USER: 'Blocked',
  UNBLOCK_USER: 'Unblocked',
  EDIT_USER: 'Edited',
}

const user = ref(null)
const error = ref('')

async function load() {
  user.value = null
  error.value = ''
  if (!props.userId) return
  try {
    user.value = await http.get(`/admin/users/${props.userId}`)
  } catch (failure) {
    error.value = failure.message
  }
}

watch(() => props.userId, load)
</script>

<template>
  <el-drawer :model-value="userId !== null" title="User details" size="min(440px, 100vw)" @close="$emit('close')">
    <StateBlock :loading="!user && !error" :error="error" @retry="load">
      <h2>{{ user.name }}</h2>
      <p class="muted">{{ user.email }}</p>
      <p v-if="user.studentId">Student ID {{ user.studentId }}, {{ countryName(user.homeCountry) }}</p>
      <p v-if="user.bio">{{ user.bio }}</p>

      <h3 class="history-title">Decisions</h3>
      <p v-if="user.history.length === 0" class="muted">No decision yet.</p>
      <el-timeline v-else>
        <el-timeline-item v-for="entry in user.history" :key="entry.id" :timestamp="formatDateTime(entry.createdAt)">
          <strong>{{ ACTION_LABELS[entry.action] }}</strong> by {{ entry.adminName }}
          <p class="muted">{{ entry.reason }}</p>
        </el-timeline-item>
      </el-timeline>
    </StateBlock>
  </el-drawer>
</template>

<style scoped>
.history-title {
  margin: 2rem 0 1rem;
}
</style>
