<script setup>
// Side panel for one report: read it, act on the item or the user, then close it with a note.
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { removeItem } from './removeItem'
import { REPORT_REASONS, REPORT_STATUS } from '@/modules/reports/reportTexts'
import { http } from '@/api/http'
import { askReason } from '@/utils/dialogs'
import { ITEM_STATUS, formatDateTime } from '@/utils/format'

const props = defineProps({ report: { type: Object, default: null } })
const emit = defineEmits(['close'])

const current = ref(null) // the newest state of the report
const target = computed(() => current.value.target)
const isUnfinished = computed(() => ['OPEN', 'IN_REVIEW'].includes(current.value.status))
const canRemoveItem = computed(() => target.value.type === 'ITEM' && ['ON_SALE', 'RESERVED', 'OFF_SHELF'].includes(target.value.status))
const canBlockUser = computed(() => target.value.user.status === 'ACTIVE')

async function setStatus(body) {
  try {
    const answer = await http.put(`/admin/reports/${current.value.id}`, body)
    current.value = { ...current.value, ...answer }
    return true
  } catch (failure) {
    ElMessage.error(failure.message)
    return false
  }
}

// Opening a new report means that an admin works on it. The author cannot change it any more.
watch(
  () => props.report,
  (report) => {
    if (!report) return
    current.value = report
    if (report.status === 'OPEN') setStatus({ status: 'IN_REVIEW' })
  },
)

async function remove() {
  if (await removeItem({ id: target.value.id, title: target.value.name })) target.value.status = 'REMOVED'
}

async function block() {
  const { user } = target.value
  const reason = await askReason({
    title: `Block ${user.name}?`,
    text: 'The user is logged out at once and all items are hidden. Write the reason.',
    button: 'Block user',
  })
  if (!reason) return
  try {
    await http.put(`/admin/users/${user.id}`, { status: 'BLOCKED', reason })
    user.status = 'BLOCKED'
    ElMessage.success(`${user.name} is blocked.`)
  } catch (failure) {
    ElMessage.error(failure.message)
  }
}

async function closeReport(status) {
  const isResolved = status === 'RESOLVED'
  const note = await askReason({
    title: isResolved ? 'Close: action taken' : 'Close without action',
    text: `Write a short answer for ${current.value.reporter.name}.`,
    button: 'Close report',
    isDanger: false,
  })
  if (note && (await setStatus({ status, note }))) {
    ElMessage.success('Report closed. The author gets a message.')
    emit('close')
  }
}
</script>

<template>
  <el-drawer :model-value="report !== null" title="Report" size="min(480px, 100vw)" @close="$emit('close')">
    <div v-if="current" class="details">
      <el-tag :type="REPORT_STATUS[current.status].type" disable-transitions>{{ REPORT_STATUS[current.status].label }}</el-tag>

      <section>
        <h2>{{ REPORT_REASONS[current.reasonType] }}</h2>
        <p class="details__text">{{ current.description }}</p>
        <p class="muted">{{ current.reporter.name }}, {{ formatDateTime(current.createdAt) }}</p>
      </section>

      <section class="target">
        <img v-if="target.coverUrl" :src="target.coverUrl" alt="" width="72" height="72" />
        <div>
          <RouterLink v-if="target.type === 'ITEM'" :to="{ name: 'item', params: { id: target.id } }" target="_blank">
            {{ target.name }}
          </RouterLink>
          <p v-if="target.type === 'ITEM'" class="muted">{{ ITEM_STATUS[target.status].label }}</p>
          <p>
            {{ target.type === 'ITEM' ? 'Seller:' : 'User:' }}
            <RouterLink :to="{ name: 'profile', params: { id: target.user.id } }" target="_blank">{{ target.user.name }}</RouterLink>
            <span v-if="target.user.status === 'BLOCKED'" class="muted"> (blocked)</span>
          </p>
        </div>
      </section>

      <template v-if="isUnfinished">
        <section class="step">
          <h3>1. Act, if it is necessary</h3>
          <div class="step__buttons">
            <el-button v-if="target.type === 'ITEM'" :disabled="!canRemoveItem" @click="remove">Remove item</el-button>
            <el-button :disabled="!canBlockUser" @click="block">Block {{ target.user.name }}</el-button>
          </div>
        </section>
        <section class="step">
          <h3>2. Answer and close</h3>
          <div class="step__buttons">
            <el-button type="primary" @click="closeReport('RESOLVED')">Action taken</el-button>
            <el-button @click="closeReport('DISMISSED')">No action needed</el-button>
          </div>
        </section>
      </template>
      <section v-else>
        <h3>Answer</h3>
        <p class="details__text">{{ current.adminNote }}</p>
        <p v-if="current.admin" class="muted">{{ current.admin.name }}, {{ formatDateTime(current.closedAt) }}</p>
      </section>
    </div>
  </el-drawer>
</template>

<style scoped>
.details {
  display: grid;
  justify-items: start;
  gap: 1.5rem;
}

.details h2 {
  margin-bottom: 0.5rem;
  font-size: var(--text-large);
}

.details h3 {
  font-size: 1.1rem;
}

.details__text {
  margin-bottom: 0.35rem;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.target {
  display: flex;
  gap: 1rem;
  width: 100%;
  padding: 1rem;
  background: var(--mist);
}

.target img {
  flex: none;
  width: 72px;
  height: 72px;
  object-fit: cover;
}

.step {
  display: grid;
  gap: 0.6rem;
}

.step__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.step__buttons .el-button {
  margin: 0;
}
</style>
