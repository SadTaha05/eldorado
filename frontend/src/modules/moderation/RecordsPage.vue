<script setup>
// Who decided what, when and why. Nobody can change these records.
import ListPages from '@/components/ListPages.vue'
import StateBlock from '@/components/StateBlock.vue'
import { usePagedList } from '@/utils/usePagedList'
import { formatDateTime } from '@/utils/format'

const ACTION_LABELS = {
  APPROVE_USER: 'Approved a user',
  REJECT_USER: 'Rejected a user',
  BLOCK_USER: 'Blocked a user',
  UNBLOCK_USER: 'Unblocked a user',
  EDIT_USER: 'Changed a user',
  EDIT_ITEM: 'Corrected an item',
  REMOVE_ITEM: 'Removed an item',
  HIDE_REVIEW: 'Hid a review',
  SHOW_REVIEW: 'Showed a review again',
}

const { filter, page, result, isLoading, error, load, search } = usePagedList('/admin/actions', { action: '' })
const linkTo = ({ type, id }) => ({ name: type === 'ITEM' ? 'item' : 'profile', params: { id } })
</script>

<template>
  <header class="top">
    <h1>Records</h1>
    <p class="muted">Every decision of an admin. Nobody can change this list.</p>
  </header>

  <div class="filters">
    <el-select v-model="filter.action" :empty-values="[null]" :value-on-clear="null" aria-label="Kind of decision" @change="search">
      <el-option label="Every decision" value="" />
      <el-option v-for="(label, value) in ACTION_LABELS" :key="value" :label="label" :value="value" />
    </el-select>
  </div>

  <StateBlock
    :loading="isLoading"
    :error="error"
    :empty="result.items.length === 0"
    empty-title="No records of this kind"
    empty-text="Choose another kind of decision."
    @retry="load"
  >
    <el-table :data="result.items">
      <el-table-column label="When" min-width="165">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="Decision" min-width="150">
        <template #default="{ row }">{{ ACTION_LABELS[row.action] }}</template>
      </el-table-column>
      <el-table-column label="About" min-width="180">
        <template #default="{ row }">
          <RouterLink :to="linkTo(row.target)">{{ row.target.name }}</RouterLink>
        </template>
      </el-table-column>
      <el-table-column prop="reason" label="Reason" min-width="260" />
      <el-table-column label="Admin" min-width="140">
        <template #default="{ row }">{{ row.admin.name }}</template>
      </el-table-column>
    </el-table>
    <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" />
  </StateBlock>
</template>

<style scoped src="./moderation.css"></style>
