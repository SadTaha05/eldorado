// Unit tests for the rules of the form "Sell an item".
// Method: equivalence classes and boundary values. No database is needed.
import { describe, it, expect } from 'vitest'
import { sellItemSchema, shelfSchema, pictureOrderSchema } from '../../src/validators/sellItem.validator.js'
import { campusDate } from '../../src/utils/campusDate.js'

const GOOD_ITEM = {
  title: 'Desk lamp',
  description: 'A metal lamp with a long arm.',
  usageInfo: 'One year on my desk',
  categoryId: '4',
  meetupPointId: '1',
  condition: 'GOOD',
  price: '40',
  isNegotiable: 'true',
  availableUntil: '',
}

const check = (changes) => sellItemSchema.safeParse({ ...GOOD_ITEM, ...changes })
const wrongFields = (changes) => (check(changes).error?.issues ?? []).map((issue) => issue.path[0])

describe('types', () => {
  it('turns the text of a form into numbers, true/false and null', () => {
    expect(check({}).data).toMatchObject({ categoryId: 4, price: 40, isNegotiable: true, availableUntil: null })
  })

  it('also accepts the real types of a JSON request', () => {
    const json = { categoryId: 4, meetupPointId: 1, price: 40, isNegotiable: false, availableUntil: null }
    expect(check(json).data).toMatchObject(json)
  })
})

describe('price from 0 to 99,999.99', () => {
  it.each([
    ['-0.01', false],
    ['0', true],
    ['0.01', true],
    ['19.99', true],
    ['99999.99', true],
    ['100000', false],
    ['1.999', false],
    ['cheap', false],
    ['', false], // an empty field must never mean "free"
    [undefined, false],
    [null, false],
  ])('price %s: %s', (price, expected) => {
    expect(check({ price }).success).toBe(expected)
  })
})

describe('texts', () => {
  it.each([
    ['title', 2, false],
    ['title', 3, true],
    ['title', 80, true],
    ['title', 81, false],
    ['description', 9, false],
    ['description', 10, true],
    ['description', 2000, true],
    ['description', 2001, false],
    ['usageInfo', 2, false],
    ['usageInfo', 300, true],
    ['usageInfo', 301, false],
  ])('%s with %i characters: %s', (field, length, expected) => {
    expect(check({ [field]: 'x'.repeat(length) }).success).toBe(expected)
  })
})

describe('last day', () => {
  it('can be today or later, but not yesterday', () => {
    expect(check({ availableUntil: campusDate() }).success).toBe(true)
    expect(check({ availableUntil: campusDate(30) }).success).toBe(true)
    expect(wrongFields({ availableUntil: campusDate(-1) })).toEqual(['availableUntil'])
    expect(wrongFields({ availableUntil: '31.12.2026' })).toEqual(['availableUntil'])
    expect(wrongFields({ availableUntil: '2027-02-30' })).toEqual(['availableUntil'])
  })
})

describe('choices', () => {
  it('names every field that is missing', () => {
    const result = sellItemSchema.safeParse({})
    const fields = new Set(result.error.issues.map((issue) => issue.path[0]))
    expect([...fields].sort()).toEqual(
      ['categoryId', 'condition', 'description', 'isNegotiable', 'meetupPointId', 'price', 'title', 'usageInfo'].sort(),
    )
  })

  it('refuses unknown values', () => {
    expect(wrongFields({ condition: 'BROKEN' })).toEqual(['condition'])
    expect(wrongFields({ isNegotiable: 'maybe' })).toEqual(['isNegotiable'])
    expect(wrongFields({ categoryId: '0' })).toEqual(['categoryId'])
    expect(shelfSchema.safeParse({ status: 'SOLD' }).success).toBe(false)
    expect(pictureOrderSchema.safeParse({ imageIds: [] }).success).toBe(false)
    expect(pictureOrderSchema.safeParse({ imageIds: [1, 2, 3, 4, 5, 6, 7] }).success).toBe(false)
  })
})
