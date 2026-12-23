<script setup>
// Admins approve new accounts here, block or unblock users, and open one account to edit it.
import { onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import StateBlock from '@/components/StateBlock.vue'
import UserDetails from './UserDetails.vue'
import { http } from '@/api/http'
import { countryName } from '@/utils/countries'
import { formatDate } from '@/utils/format'

const STATUSES = [
  { value: 'PENDING', label: 'Waiting for approval' },
  { value: 'ACTIVE', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'BLOCKED', label: 'Blocked' },
  { value: '', label: 'All' },
]
const statusLabel = (value) => STATUSES.find((status) => status.value === value)?.label ?? 'Closed'
const TAG_TYPES = { PENDING: 'warning', ACTIVE: 'success', REJECTED: 'danger', BLOCKED: 'danger', CLOSED: 'info' }

const filter = reactive({ status: 'PENDING', keyword: '', page: 1 })
const result = ref({ items: [], total: 0, pageSize: 10, pendingCount: 0 })
const isLoading = ref(true)
const error = ref('')
const selectedId = ref(null)

async function load() {
  error.value = ''
  isLoading.value = true
  try {
    result.value = await http.get('/admin/users', {
      params: { status: filter.status || undefined, keyword: filter.keyword || undefined, page: filter.page },
    })
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}

function search() {
  if (filter.page === 1) load()
  else filter.page = 1 // the watcher below loads the list
}

watch(() => filter.status, search)
watch(() => filter.page, load)
onMounted(load)

async function changeStatus(user, body, successText) {
  try {
    await http.put(`/admin/users/${user.id}`, body)
    ElMessage.success(successText)
    selectedId.value = null
    await load()
  } catch (failure) {
    ElMessage.error(failure.message)
  }
}

const approve = (user) => changeStatus(user, { status: 'ACTIVE' }, `${user.name} is approved.`)
const unblock = (user) => changeStatus(user, { status: 'ACTIVE' }, `${user.name} can use El Dorado again.`)

async function askReason(user, { title, text, button, status, successText }) {
  const answer = await ElMessageBox.prompt(text, title, {
    confirmButtonText: button,
    cancelButtonText: 'Cancel',
    confirmButtonClass: 'el-button--danger',
    inputValidator: (value) => (value ?? '').trim().length >= 5 || 'Please write at least 5 characters.',
  }).catch(() => null) // the admin pressed "Cancel"
  if (answer) await changeStatus(user, { status, reason: answer.value.trim() }, successText)
}

const reject = (user) =>
  askReason(user, {
    title: `Reject ${user.name}?`,
    text: 'Write the reason. The user reads it and can correct the data.',
    button: 'Reject account',
    status: 'REJECTED',
    successText: `${user.name} is rejected.`,
  })

const block = (user) =>
  askReason(user, {
    title: `Block ${user.name}?`,
    text: 'The user is logged out at once and all items are hidden. Write the reason.',
    button: 'Block user',
    status: 'BLOCKED',
    successText: `${user.name} is blocked.`,
  })
</script>

<template>
  <header class="top">
    <h1>Users</h1>
    <p class="muted">{{ result.pendingCount }} waiting for approval</p>
  </header>

  <div class="filters">
    <el-radio-group v-model="filter.status" aria-label="Status">
      <el-radio-button v-for="status in STATUSES" :key="status.value" :value="status.value">{{ status.label }}</el-radio-button>
    </el-radio-group>
    <form class="filters__search" @submit.prevent="search">
      <el-input v-model="filter.keyword" placeholder="Name or email" aria-label="Name or email" clearable @clear="search" />
      <el-button native-type="submit">Search</el-button>
    </form>
  </div>

  <StateBlock
    :loading="isLoading"
    :error="error"
    :empty="result.items.length === 0"
    empty-title="No users in this list"
    empty-text="Choose another status or change the search text."
    @retry="load"
  >
    <el-table :data="result.items">
      <el-table-column label="Name" min-width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="selectedId = row.id">{{ row.name }}</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="email" label="Email" min-width="200" />
      <el-table-column label="Student ID" min-width="140">
        <template #default="{ row }">{{ row.studentId ?? 'Admin' }}</template>
      </el-table-column>
      <el-table-column label="Home country" min-width="130">
        <template #default="{ row }">{{ countryName(row.homeCountry) }}</template>
      </el-table-column>
      <el-table-column label="Joined" min-width="115">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column v-if="!filter.status" label="Status" min-width="160">
        <template #default="{ row }">
          <el-tag :type="TAG_TYPES[row.status]" disable-transitions>{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Decision" min-width="180" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 'PENDING'">
            <el-button type="primary" size="small" @click="approve(row)">Approve</el-button>
            <el-button size="small" @click="reject(row)">Reject</el-button>
          </template>
          <el-button v-else-if="row.status === 'REJECTED'" size="small" @click="approve(row)">Approve</el-button>
          <el-button v-else-if="row.status === 'BLOCKED'" size="small" @click="unblock(row)">Unblock</el-button>
          <el-button v-else-if="row.status === 'ACTIVE' && row.role === 'user'" size="small" @click="block(row)">Block</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-if="result.total > result.pageSize"
      v-model:current-page="filter.page"
      class="pages"
      layout="prev, pager, next"
      :page-size="result.pageSize"
      :total="result.total"
    />
  </StateBlock>

  <UserDetails :user-id="selectedId" @close="selectedId = null" @changed="load" />
</template>

<style scoped>
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 1.25rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  margin: 1.5rem 0;
}

.filters__search {
  display: flex;
  gap: 0.5rem;
}

.pages {
  margin-top: 1.5rem;
}
</style>
