<script setup>
// The first page of an admin: what must be done now, and how the platform is doing.
import { computed, onMounted, ref, watch } from 'vue'
import AppChart from './AppChart.vue'
import { activityOption, barsOption, categoryRows, dayLabel, statusRows } from './chartOptions'
import CountUp from '@/components/CountUp.vue'
import MapSurface from '@/components/MapSurface.vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'
import { useLiveStore } from '@/stores/live'
import { formatPrice } from '@/utils/format'

const PERIODS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

const days = ref(30)
const overview = ref(null)
const trends = ref(null)
const isLoading = ref(true)
const error = ref('')

let lastRequest = 0

async function load() {
  const thisRequest = ++lastRequest
  error.value = ''
  isLoading.value = !trends.value // later requests keep the old charts on the screen
  try {
    const answers = await Promise.all([
      http.get('/admin/stats/overview'),
      http.get('/admin/stats/trends', { params: { days: days.value } }),
    ])
    if (thisRequest !== lastRequest) return // the admin already chose another period
    ;[overview.value, trends.value] = answers
  } catch (failure) {
    if (thisRequest === lastRequest) error.value = failure.message
  } finally {
    if (thisRequest === lastRequest) isLoading.value = false
  }
}
onMounted(load)
watch(days, load)
useLiveStore().on('notification', load)

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

const tasks = computed(() => {
  const { waitingUsers, openReports, ordersByStatus } = overview.value
  const problems = ordersByStatus.DISPUTED ?? 0
  return [
    { count: waitingUsers, text: plural(waitingUsers, 'account waits', 'accounts wait') + ' for approval', path: '/admin/users' },
    { count: openReports, text: plural(openReports, 'report is', 'reports are') + ' open', path: '/admin/reports' },
    { count: problems, text: plural(problems, 'trade has', 'trades have') + ' a problem', path: '/admin/orders' },
  ].filter(({ count }) => count > 0)
})

const figures = computed(() => [
  { label: 'Approved students', value: overview.value.activeUsers },
  { label: 'Items on sale', value: overview.value.itemsOnSale },
  { label: 'Completed trades', value: overview.value.completedTrades },
  { label: 'Paid between students', value: Math.round(overview.value.tradedValue), format: formatPrice },
])

const charts = computed(() => {
  const { newItems, completedTrades, itemsByCategory } = trends.value
  const categories = categoryRows(itemsByCategory)
  const statuses = statusRows(overview.value.ordersByStatus)
  const toRows = (rows) => rows.map(({ label, count }) => [label, count])
  return {
    activity: {
      option: activityOption(trends.value),
      table: {
        columns: ['Day', 'New items', 'Completed trades'],
        rows: newItems.map(({ date, count }, index) => [dayLabel(date), count, completedTrades[index].count]),
      },
    },
    categories: { option: barsOption(categories), table: { columns: ['Category', 'Items'], rows: toRows(categories) } },
    statuses: { option: barsOption(statuses), table: { columns: ['Status', 'Orders'], rows: toRows(statuses) } },
  }
})
const barsHeight = (rows) => rows.length * 38
</script>

<template>
  <div class="dashboard">
    <h1>Dashboard</h1>

    <StateBlock :loading="isLoading" :error="error" @retry="load">
      <section class="tasks" aria-label="To do">
        <RouterLink v-for="task in tasks" :key="task.path" :to="task.path" class="tasks__link">{{ task.text }}</RouterLink>
        <p v-if="tasks.length === 0" class="tasks__done">Everything is done. No account, report or trade needs you.</p>
      </section>

      <MapSurface :lantern="[88, 20]">
        <dl class="figures">
          <div v-for="figure in figures" :key="figure.label">
            <dt>{{ figure.label }}</dt>
            <dd><CountUp :value="figure.value" :format="figure.format" /></dd>
          </div>
        </dl>
      </MapSurface>

      <section class="activity">
        <el-radio-group v-model="days" class="activity__period" aria-label="Period">
          <el-radio-button v-for="period in PERIODS" :key="period.value" :value="period.value">{{ period.label }}</el-radio-button>
        </el-radio-group>
        <AppChart title="New items and completed trades per day" v-bind="charts.activity" />
      </section>

      <div class="pair">
        <AppChart title="Items on sale by category" v-bind="charts.categories" :height="barsHeight(charts.categories.table.rows)" />
        <AppChart title="Orders by status" v-bind="charts.statuses" :height="barsHeight(charts.statuses.table.rows)" />
      </div>
    </StateBlock>
  </div>
</template>

<style scoped>
.dashboard {
  display: grid;
  gap: 2.25rem;
}

.tasks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.tasks__link {
  padding: 0.75rem 1.15rem;
  background: var(--sun);
  color: var(--ink);
  font-weight: 700;
  text-decoration: none;
  transition: background var(--quick);
}

.tasks__link:hover {
  background: var(--gold);
}

.tasks__done {
  color: var(--ink-soft);
}

.figures {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
  gap: 1.75rem 2rem;
  margin: 0;
  padding: clamp(1.5rem, 3vw, 2.5rem);
}

.figures div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
}

.figures dt {
  color: #c9dcdc;
}

.figures dd {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 1.4rem + 2.2vw, 3.5rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.activity {
  display: grid;
  gap: 1.75rem;
  padding-top: 0.5rem;
}

.pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 3rem;
}
</style>
