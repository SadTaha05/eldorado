// Turns the numbers of the server into settings for ECharts. Only functions without side effects,
// so the unit tests can check them.
import { ORDER_STATUS } from '@/modules/orders/orderTexts'

// ECharts draws outside of our CSS, so it needs the colours as values. The same as in styles/tokens.css
const INK = '#10262b'
const INK_SOFT = '#4b6268'
const LINE = '#d3dedd'
export const SERIES_COLORS = ['#00809c', '#cf6f12'] // checked for colour blindness and contrast

const TEXT = { fontFamily: "'Hanken Grotesk Variable', sans-serif", fontSize: 13, color: INK_SOFT }
const NO_AXIS = { axisLine: { show: false }, axisTick: { show: false } }

// "2026-12-23" becomes "23 Dec"
export function dayLabel(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export function activityOption({ newItems, completedTrades }) {
  const line = (name, days, index) => ({
    name,
    type: 'line',
    data: days.map(({ count }) => count),
    symbol: 'circle',
    symbolSize: 8,
    showSymbol: false, // the points appear only near the pointer
    lineStyle: { width: 2.5 },
    itemStyle: { color: SERIES_COLORS[index], borderColor: '#fff', borderWidth: 2 },
    emphasis: { disabled: true },
  })

  return {
    textStyle: TEXT,
    grid: { top: 44, right: 12, bottom: 28, left: 34 },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 18, itemHeight: 4, itemGap: 24, textStyle: { ...TEXT, color: INK, fontSize: 14 } },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: INK_SOFT, width: 1 } },
      backgroundColor: INK,
      borderWidth: 0,
      padding: [10, 14],
      textStyle: { ...TEXT, color: '#fff', fontSize: 14 },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: newItems.map(({ date }) => dayLabel(date)),
      axisLine: { lineStyle: { color: LINE } },
      axisTick: { show: false },
      axisLabel: { ...TEXT, hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      minInterval: 1, // half an item does not exist
      axisLabel: TEXT,
      splitLine: { lineStyle: { color: LINE } },
    },
    series: [line('New items', newItems, 0), line('Completed trades', completedTrades, 1)],
  }
}

// Horizontal bars with the number at the end. The first row is the top one.
export function barsOption(rows) {
  return {
    textStyle: TEXT,
    grid: { top: 0, right: 40, bottom: 0, left: 0, containLabel: true },
    tooltip: { show: false }, // every bar already shows its number
    xAxis: { type: 'value', show: false },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rows.map(({ label }) => label),
      axisLabel: { ...TEXT, color: INK, fontSize: 14, margin: 14 },
      ...NO_AXIS,
    },
    series: [
      {
        type: 'bar',
        data: rows.map(({ count }) => count),
        barWidth: 18,
        itemStyle: { color: SERIES_COLORS[0], borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right', ...TEXT, color: INK, fontSize: 14, fontWeight: 700 },
        emphasis: { disabled: true },
      },
    ],
  }
}

export const categoryRows = (categories) => categories.map(({ name, count }) => ({ label: name, count }))

// The statuses in the order of the process, not in the order of the numbers
export const statusRows = (ordersByStatus) =>
  Object.entries(ORDER_STATUS).map(([status, { label }]) => ({ label, count: ordersByStatus[status] ?? 0 }))
