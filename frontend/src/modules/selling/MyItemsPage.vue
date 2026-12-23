<script setup>
// All own items, grouped by status.
import { computed, onMounted, ref } from 'vue'
import { deleteItem, hideItem, showItem } from './useOwnItem'
import PriceTag from '@/components/PriceTag.vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'
import { ITEM_STATUS, formatDate } from '@/utils/format'

const TABS = ['ON_SALE', 'RESERVED', 'SOLD', 'OFF_SHELF', 'REMOVED']

const items = ref([])
const activeTab = ref('ON_SALE')
const isLoading = ref(true)
const error = ref('')

const tabs = computed(() =>
  TABS.map((status) => ({ status, items: items.value.filter((item) => item.status === status) }))
    // An empty tab is only useful for "On sale"
    .filter((tab) => tab.items.length > 0 || tab.status === 'ON_SALE'),
)

async function load() {
  error.value = ''
  try {
    items.value = await http.get('/users/me/items')
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}
onMounted(load)

async function run(action, item) {
  if (!(await action(item))) return
  await load()
  // The last item of a tab has moved, so the tab does not exist any more
  if (!tabs.value.some((tab) => tab.status === activeTab.value)) activeTab.value = 'ON_SALE'
}

const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`
</script>

<template>
  <div class="page mine">
    <header class="mine__header">
      <h1>My items</h1>
      <RouterLink to="/sell" custom #="{ navigate }">
        <el-button type="primary" @click="navigate">Sell an item</el-button>
      </RouterLink>
    </header>

    <StateBlock
      :loading="isLoading"
      :error="error"
      :empty="items.length === 0"
      empty-title="You do not sell anything yet"
      empty-text="Take a photo of a thing you no longer need. It takes about three minutes."
      @retry="load"
    >
      <el-tabs v-model="activeTab">
        <el-tab-pane v-for="tab in tabs" :key="tab.status" :name="tab.status" :label="`${ITEM_STATUS[tab.status].label} (${tab.items.length})`">
          <p v-if="tab.items.length === 0" class="muted">Nothing is on sale at the moment.</p>

          <article v-for="item in tab.items" :key="item.id" class="row">
            <img v-if="item.coverUrl" :src="item.coverUrl" alt="" width="112" height="112" />
            <div class="row__text">
              <h2>
                <RouterLink v-if="item.status !== 'REMOVED'" :to="{ name: 'item', params: { id: item.id } }">{{ item.title }}</RouterLink>
                <template v-else>{{ item.title }}</template>
              </h2>
              <PriceTag :price="item.price" />
              <p class="muted">
                {{ count(item.viewCount, 'view') }}, {{ count(item.savedCount, 'save') }}, published {{ formatDate(item.createdAt) }}
              </p>
              <p v-if="item.requestCount" class="row__requests">{{ count(item.requestCount, 'open request') }}</p>
            </div>
            <div v-if="['ON_SALE', 'OFF_SHELF'].includes(item.status)" class="row__buttons">
              <RouterLink :to="{ name: 'edit-item', params: { id: item.id } }" custom #="{ navigate }">
                <el-button @click="navigate">Edit</el-button>
              </RouterLink>
              <el-button v-if="item.status === 'ON_SALE'" @click="run(hideItem, item)">Take off</el-button>
              <el-button v-else @click="run(showItem, item)">Put back</el-button>
              <el-button @click="run(deleteItem, item)">Delete</el-button>
            </div>
          </article>
        </el-tab-pane>
      </el-tabs>
    </StateBlock>
  </div>
</template>

<style scoped>
.mine {
  max-width: 1000px;
}

.mine__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.row {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.25rem 0;
  border-bottom: 1px solid var(--line);
}

.row img {
  flex: none;
  width: 112px;
  height: 112px;
  background: var(--mist);
  object-fit: cover;
}

.row__text {
  display: grid;
  flex: 1;
  justify-items: start;
  gap: 0.35rem;
  min-width: 0;
}

.row h2 {
  font-size: 1.15rem;
  overflow-wrap: anywhere;
}

.row__requests {
  color: var(--clay);
  font-weight: 700;
}

.row__buttons {
  display: flex;
  gap: 0.5rem;
}

.row__buttons .el-button {
  margin: 0;
}

@media (max-width: 720px) {
  .row {
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
  }

  .row img {
    width: 84px;
    height: 84px;
  }

  .row__buttons {
    flex-basis: 100%;
  }
}
</style>
