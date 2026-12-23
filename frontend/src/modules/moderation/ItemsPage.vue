<script setup>
// Admins see every item here, also hidden and sold ones. They can correct or remove it.
import { ref } from 'vue'
import ItemTextDialog from './ItemTextDialog.vue'
import { removeItem } from './removeItem'
import ListPages from '@/components/ListPages.vue'
import StateBlock from '@/components/StateBlock.vue'
import { usePagedList } from '@/utils/usePagedList'
import { isPhone } from '@/utils/screen'
import { ITEM_STATUS, formatDate, formatPrice } from '@/utils/format'

const { filter, page, result, isLoading, error, load, search } = usePagedList('/admin/items', { keyword: '', status: '' })
const edited = ref(null)

const canChange = (item) => ['ON_SALE', 'RESERVED', 'OFF_SHELF'].includes(item.status)

async function remove(item) {
  if (await removeItem(item)) await load()
}

function afterSave() {
  edited.value = null
  load()
}
</script>

<template>
  <header class="top">
    <h1>Items</h1>
    <p class="muted">{{ result.total }} in this list</p>
  </header>

  <div class="filters">
    <form class="filters__search" @submit.prevent="search">
      <el-input v-model="filter.keyword" placeholder="Title of the item" aria-label="Title of the item" clearable @clear="search" />
      <el-button native-type="submit">Search</el-button>
    </form>
    <el-select v-model="filter.status" :empty-values="[null]" :value-on-clear="null" aria-label="Status" @change="search">
      <el-option label="Every status" value="" />
      <el-option v-for="(status, value) in ITEM_STATUS" :key="value" :label="status.label" :value="value" />
    </el-select>
  </div>

  <StateBlock
    :loading="isLoading"
    :error="error"
    :empty="result.items.length === 0"
    empty-title="No items in this list"
    empty-text="Choose another status or change the search text."
    @retry="load"
  >
    <el-table :data="result.items">
      <el-table-column label="Item" min-width="260">
        <template #default="{ row }">
          <RouterLink class="item" :to="{ name: 'item', params: { id: row.id } }">
            <img v-if="row.coverUrl" :src="row.coverUrl" alt="" width="48" height="48" />
            {{ row.title }}
          </RouterLink>
        </template>
      </el-table-column>
      <el-table-column label="Price" width="90">
        <template #default="{ row }">{{ formatPrice(row.price) }}</template>
      </el-table-column>
      <el-table-column label="Seller" min-width="110">
        <template #default="{ row }">
          <RouterLink :to="{ name: 'profile', params: { id: row.seller.id } }">{{ row.seller.name }}</RouterLink>
        </template>
      </el-table-column>
      <el-table-column label="Status" min-width="170">
        <template #default="{ row }">
          <el-tag :type="ITEM_STATUS[row.status].type" disable-transitions>{{ ITEM_STATUS[row.status].label }}</el-tag>
          <RouterLink v-if="row.openReports" to="/admin/reports" class="reported">
            {{ row.openReports }} open {{ row.openReports === 1 ? 'report' : 'reports' }}
          </RouterLink>
        </template>
      </el-table-column>
      <el-table-column label="Published" min-width="115">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="Decision" :width="isPhone ? 105 : 170" fixed="right">
        <template #default="{ row }">
          <div v-if="canChange(row)" class="decision">
            <el-button size="small" @click="edited = row">Correct</el-button>
            <el-button size="small" @click="remove(row)">Remove</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" />
  </StateBlock>

  <ItemTextDialog :item="edited" @close="edited = null" @saved="afterSave" />
</template>

<style scoped src="./moderation.css"></style>
<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  line-height: 1.35;
}

.item img {
  flex: none;
  width: 48px;
  height: 48px;
  object-fit: cover;
}

.reported {
  display: block;
  margin-top: 0.25rem;
  color: var(--clay);
  font-size: var(--text-small);
}

.decision {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.decision .el-button {
  margin: 0;
}
</style>
