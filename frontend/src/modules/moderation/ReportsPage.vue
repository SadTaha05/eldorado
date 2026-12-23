<script setup>
// The list of reports. The oldest open report comes first.
import { ref } from 'vue'
import ReportDetails from './ReportDetails.vue'
import ListPages from '@/components/ListPages.vue'
import StateBlock from '@/components/StateBlock.vue'
import { REPORT_REASONS, REPORT_STATUS } from '@/modules/reports/reportTexts'
import { usePagedList } from '@/utils/usePagedList'
import { formatRelative } from '@/utils/format'

const { filter, page, result, isLoading, error, load, search } = usePagedList('/admin/reports', { status: 'OPEN' })
const selected = ref(null)

function afterDecision() {
  selected.value = null
  load()
}
</script>

<template>
  <header class="top">
    <h1>Reports</h1>
    <p class="muted">{{ result.openCount ?? 0 }} open</p>
  </header>

  <div class="filters">
    <el-select v-model="filter.status" :empty-values="[null]" :value-on-clear="null" aria-label="Status" @change="search">
      <el-option v-for="(status, value) in REPORT_STATUS" :key="value" :label="status.label" :value="value" />
      <el-option label="Every status" value="" />
    </el-select>
  </div>

  <StateBlock
    :loading="isLoading"
    :error="error"
    :empty="result.items.length === 0"
    :empty-title="filter.status === 'OPEN' ? 'No open reports' : 'No reports in this list'"
    :empty-text="filter.status === 'OPEN' ? 'Everything is answered.' : 'Choose another status.'"
    @retry="load"
  >
    <el-table :data="result.items">
      <el-table-column label="About" min-width="200">
        <template #default="{ row }">
          <el-button link type="primary" class="about" @click="selected = row">{{ row.target.name }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="Kind" width="80">
        <template #default="{ row }">{{ row.target.type === 'ITEM' ? 'Item' : 'User' }}</template>
      </el-table-column>
      <el-table-column label="Reason" min-width="210">
        <template #default="{ row }">{{ REPORT_REASONS[row.reasonType] }}</template>
      </el-table-column>
      <el-table-column label="Reported by" min-width="115">
        <template #default="{ row }">{{ row.reporter.name }}</template>
      </el-table-column>
      <el-table-column label="When" min-width="125">
        <template #default="{ row }">{{ formatRelative(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column v-if="!filter.status" label="Status" min-width="185">
        <template #default="{ row }">
          <el-tag :type="REPORT_STATUS[row.status].type" disable-transitions>{{ REPORT_STATUS[row.status].label }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Decision" width="100" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="selected = row">Open</el-button>
        </template>
      </el-table-column>
    </el-table>
    <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" />
  </StateBlock>

  <ReportDetails :report="selected" @close="afterDecision" />
</template>

<style scoped src="./moderation.css"></style>
<style scoped>
.about {
  height: auto;
  text-align: left;
  white-space: normal;
}
</style>
