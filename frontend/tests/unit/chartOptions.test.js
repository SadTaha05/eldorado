import { describe, expect, it } from 'vitest'
import { activityOption, barsOption, categoryRows, dayLabel, statusRows } from '@/modules/dashboard/chartOptions'

describe('dashboard charts', () => {
  it('writes a day in the same way in every time zone', () => {
    expect(dayLabel('2026-12-01')).toBe('1 Dec')
    expect(dayLabel('2027-01-01')).toBe('1 Jan')
  })

  it('draws both lines on one axis, so they can be compared', () => {
    const days = [
      { date: '2026-12-22', count: 4 },
      { date: '2026-12-23', count: 2 },
    ]
    const option = activityOption({ newItems: days, completedTrades: days.map((day) => ({ ...day, count: 1 })) })
    expect(option.series.map(({ data }) => data)).toEqual([
      [4, 2],
      [1, 1],
    ])
    expect(Array.isArray(option.yAxis)).toBe(false)
    expect(option.xAxis.data).toEqual(['22 Dec', '23 Dec'])
  })

  it('never shows half an item on the axis', () => {
    expect(activityOption({ newItems: [], completedTrades: [] }).yAxis.minInterval).toBe(1)
  })

  it('shows every order status in the order of the process, also without orders', () => {
    const rows = statusRows({ COMPLETED: 31, PENDING: 2 })
    expect(rows).toHaveLength(7)
    expect(rows[0]).toEqual({ label: 'Waiting for the seller', count: 2 })
    expect(rows[1].count).toBe(0)
    expect(rows[3]).toEqual({ label: 'Complete', count: 31 })
  })

  it('puts the largest category at the top', () => {
    const option = barsOption(categoryRows([{ id: 1, name: 'Books', count: 4 }, { id: 2, name: 'Bikes', count: 2 }]))
    expect(option.yAxis.inverse).toBe(true)
    expect(option.yAxis.data).toEqual(['Books', 'Bikes'])
  })
})
