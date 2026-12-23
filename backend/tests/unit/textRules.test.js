// Unit tests for the text rules. Method: equivalence classes and boundary values.
import { describe, it, expect } from 'vitest'
import { englishText, idParam, isEnglishAlphabet, optionalEnglishText } from '../../src/utils/textRules.js'
import { itemText } from '../../src/validators/itemText.js'
import { likePattern } from '../../src/utils/likePattern.js'
import { shorten } from '../../src/services/notify.service.js'

const isValid = (schema, value) => schema.safeParse(value).success

describe('isEnglishAlphabet', () => {
  it.each(['Desk lamp', 'Café, 100% OK!', 'Größe 42 ¥30', 'Nice 🚲', ''])('accepts "%s"', (text) => {
    expect(isEnglishAlphabet(text)).toBe(true)
  })

  it.each(['台灯', 'lamp 灯', 'مصباح', 'лампа', 'λάμπα'])('refuses "%s"', (text) => {
    expect(isEnglishAlphabet(text)).toBe(false)
  })
})

describe('englishText with 3 to 80 characters', () => {
  it.each([
    [2, false],
    [3, true],
    [4, true],
    [79, true],
    [80, true],
    [81, false],
  ])('%i characters: %s', (length, expected) => {
    expect(isValid(itemText.title, 'x'.repeat(length))).toBe(expected)
  })

  it('counts without the spaces around the text', () => {
    expect(isValid(itemText.title, '  ab  ')).toBe(false)
    expect(englishText('Name', 2, 50).parse('  Amina ')).toBe('Amina')
  })

  it('names the field in the message', () => {
    expect(englishText('Reason', 5, 200).safeParse(undefined).error.issues[0].message).toBe('Reason is required.')
  })
})

describe('optionalEnglishText', () => {
  const rule = optionalEnglishText('About you', 300)

  it('turns an empty text into null', () => {
    expect(rule.parse('   ')).toBeNull()
    expect(rule.parse(null)).toBeNull()
    expect(rule.parse(undefined)).toBeUndefined()
  })

  it('checks the length and the alphabet', () => {
    expect(isValid(rule, 'x'.repeat(300))).toBe(true)
    expect(isValid(rule, 'x'.repeat(301))).toBe(false)
    expect(isValid(rule, '你好')).toBe(false)
  })
})

describe('idParam', () => {
  it.each([
    ['1', true],
    ['0', false],
    ['-1', false],
    ['1.5', false],
    ['abc', false],
    ['', false],
  ])('ID "%s": %s', (id, expected) => {
    expect(isValid(idParam, { id })).toBe(expected)
  })
})

describe('likePattern', () => {
  it('treats % and _ as normal characters', () => {
    expect(likePattern('100%_x')).toBe('%100\\%\\_x%')
  })
})

describe('shorten', () => {
  it.each([
    [254, 254],
    [255, 255],
    [256, 255],
    [1000, 255],
  ])('a text of %i characters gets %i', (length, expected) => {
    expect(shorten('x'.repeat(length))).toHaveLength(expected)
  })
})
