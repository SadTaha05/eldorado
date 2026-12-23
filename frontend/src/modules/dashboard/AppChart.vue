<script>
// Only the parts of ECharts that we use, so the file stays small
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'

echarts.use([BarChart, LineChart, GridComponent, LegendComponent, TooltipComponent, SVGRenderer])
</script>

<script setup>
// A chart with a title. The same numbers are also there as a table, for screen readers and exact values.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { prefersLessMotion } from '@/utils/motion'

const props = defineProps({
  title: { type: String, required: true },
  option: { type: Object, required: true },
  height: { type: Number, default: 280 },
  // { columns: ['Day', 'Items'], rows: [['1 Dec', 4]] }
  table: { type: Object, required: true },
})

const isTable = ref(false)
const place = ref(null)
let chart = null

const resizer = new ResizeObserver(() => chart?.resize())

onMounted(() => {
  chart = echarts.init(place.value, null, { renderer: 'svg' })
  resizer.observe(place.value)
  draw()
})
onBeforeUnmount(() => {
  resizer.disconnect()
  chart?.dispose()
})
watch(() => props.option, draw)

function draw() {
  chart.setOption({ ...props.option, animation: !prefersLessMotion(), animationDuration: 900, animationEasing: 'cubicOut' })
}
</script>

<template>
  <figure class="chart">
    <figcaption>
      <h2>{{ title }}</h2>
      <el-button link type="primary" :aria-pressed="isTable" @click="isTable = !isTable">
        {{ isTable ? 'Show as chart' : 'Show as table' }}
      </el-button>
    </figcaption>
    <div v-show="!isTable" ref="place" :style="{ height: `${height}px` }" aria-hidden="true"></div>
    <div class="chart__table" :class="{ 'chart__table--hidden': !isTable }" tabindex="-1">
      <table>
        <thead>
          <tr>
            <th v-for="column in table.columns" :key="column" scope="col">{{ column }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in table.rows" :key="row[0]">
            <td v-for="(value, index) in row" :key="index">{{ value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </figure>
</template>

<style scoped>
.chart {
  min-width: 0;
  margin: 0;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  margin-bottom: 1.25rem;
}

.chart h2 {
  font-size: 1.4rem;
}

.chart__table {
  max-height: 340px;
  overflow: auto;
}

/* Screen readers can always read the table */
.chart__table--hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.5rem 0.75rem 0.5rem 0;
  border-bottom: 1px solid var(--line);
  text-align: left;
}

th {
  position: sticky;
  top: 0;
  background: var(--paper);
}

td:not(:first-child),
th:not(:first-child) {
  font-variant-numeric: tabular-nums;
  text-align: right;
}
</style>
