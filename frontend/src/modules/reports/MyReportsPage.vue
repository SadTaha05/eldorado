<script setup>
// Users see here what happened with their reports.
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import ReportDialog from './ReportDialog.vue'
import StateBlock from '@/components/StateBlock.vue'
import { REPORT_REASONS, REPORT_STATUS } from './reportTexts'
import { http } from '@/api/http'
import { confirmAction } from '@/utils/dialogs'
import { formatDate } from '@/utils/format'

const reports = ref([])
const isLoading = ref(true)
const error = ref('')
const edited = ref(null)
const isDialogOpen = ref(false)

async function load() {
  isLoading.value = true
  error.value = ''
  try {
    reports.value = await http.get('/reports/mine')
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}
onMounted(load)

function edit(report) {
  edited.value = report
  isDialogOpen.value = true
}

async function withdraw(report) {
  const isSure = await confirmAction({
    title: 'Withdraw this report?',
    text: 'The report is deleted, and no admin will look at it.',
    button: 'Withdraw report',
    keep: 'Keep it',
  })
  if (!isSure) return
  try {
    await http.delete(`/reports/${report.id}`)
    ElMessage.success('Report withdrawn.')
  } catch (failure) {
    ElMessage.error(failure.message)
  }
  await load()
}
</script>

<template>
  <div class="page reports">
    <h1>My reports</h1>

    <StateBlock
      :loading="isLoading"
      :error="error"
      :empty="reports.length === 0"
      empty-title="You have not reported anything"
      empty-text="If an item or a user breaks the rules, use the link &quot;Report this item&quot; or &quot;Report this user&quot;."
      @retry="load"
    >
      <article v-for="report in reports" :key="report.id" class="report">
        <header class="report__header">
          <h2>{{ report.target.name }}</h2>
          <el-tag :type="REPORT_STATUS[report.status].type" disable-transitions>{{ REPORT_STATUS[report.status].label }}</el-tag>
        </header>
        <p>
          <strong>{{ REPORT_REASONS[report.reasonType] }}</strong>
          <span class="muted"> on {{ formatDate(report.createdAt) }}</span>
        </p>
        <p class="report__text">{{ report.description }}</p>
        <p v-if="report.adminNote" class="report__answer"><strong>Answer of the admin:</strong> {{ report.adminNote }}</p>
        <div v-if="report.status === 'OPEN'">
          <el-button size="small" @click="edit(report)">Edit</el-button>
          <el-button size="small" @click="withdraw(report)">Withdraw</el-button>
        </div>
      </article>
    </StateBlock>

    <ReportDialog v-model="isDialogOpen" :report="edited" :name="edited?.target.name ?? ''" @saved="load" />
  </div>
</template>

<style scoped>
.reports {
  display: grid;
  gap: 1.5rem;
  max-width: 840px;
}

.report {
  display: grid;
  gap: 0.6rem;
  padding: 1.5rem 0;
  border-top: 1px solid var(--line);
}

.report__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
}

.report__header h2 {
  font-size: var(--text-large);
}

.report__text {
  overflow-wrap: anywhere;
}

.report__answer {
  padding: 0.75rem 1rem;
  background: var(--mist);
}
</style>
