import { describe, expect, it } from 'vitest'
import { addMessages, dayTitle, groupByDay } from '@/modules/chat/messageGroups'


const NOW = new Date(2026, 11, 23, 15, 0)


describe('dayTitle', () => {
  it.each([
    [new Date(2026, 11, 23, 0, 0), 'Today'],
    [new Date(2026, 11, 22, 23, 59), 'Yesterday'],
    [new Date(2026, 11, 21, 23, 59), '21 Dec 2026'],
  ])('%s is %s', (date, title) => {
    expect(dayTitle(date, NOW)).toBe(title)
  })
})


describe('groupByDay', () => {
  it('puts messages of one day together and keeps their order', () => {
    const messages = [
      { id: 1, createdAt: new Date(2026, 11, 22, 9) },
      { id: 2, createdAt: new Date(2026, 11, 22, 20) },
      { id: 3, createdAt: new Date(2026, 11, 23, 8) },
    ]
    const groups = groupByDay(messages, NOW)
    expect(groups.map(({ title }) => title)).toEqual(['Yesterday', 'Today'])
    expect(groups[0].messages.map(({ id }) => id)).toEqual([1, 2])
  })


  it('has no group without messages', () => {
    expect(groupByDay([], NOW)).toEqual([])
  })
})


describe('addMessages', () => {
  it('shows a message only once, even when it comes twice', () => {
    expect(addMessages([{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }])).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }])
  })


  it('puts older messages at the beginning', () => {
    expect(addMessages([{ id: 8 }], [{ id: 5 }, { id: 6 }]).map(({ id }) => id)).toEqual([5, 6, 8])
  })
})
