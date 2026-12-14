import { describe, expect, it } from 'vitest'
import {
  FLIP_SECS,
  cardArtUrl,
  cardLift,
  cardRotation,
  easeInOut,
  fitFontSize,
  flipProgress,
} from './role-card'

describe('flipProgress', () => {
  it('lật hết trong FLIP_SECS và không vượt đích', () => {
    expect(flipProgress(0, 1, FLIP_SECS / 2)).toBeCloseTo(0.5)
    expect(flipProgress(0.8, 1, FLIP_SECS)).toBe(1)
    expect(flipProgress(0.3, 0, FLIP_SECS)).toBe(0)
  })
})

describe('cardRotation', () => {
  it('úp là 0, ngửa là nửa vòng, đi qua giữa đúng lúc nửa chừng', () => {
    expect(cardRotation(0)).toBe(0)
    expect(cardRotation(1)).toBeCloseTo(Math.PI)
    expect(cardRotation(0.5)).toBeCloseTo(Math.PI / 2)
    expect(easeInOut(-1)).toBe(0)
    expect(easeInOut(2)).toBe(1)
  })

  it('thẻ nhấc lên giữa lúc lật rồi hạ xuống', () => {
    expect(cardLift(0)).toBe(0)
    expect(cardLift(1)).toBeCloseTo(0)
    expect(cardLift(0.5)).toBeGreaterThan(0.3)
  })
})

describe('fitFontSize', () => {
  const measure = (text: string, size: number) => text.length * size * 0.6

  it('giữ cỡ chữ khi vừa, thu nhỏ khi tên dài, không nhỏ hơn mức tối thiểu', () => {
    expect(fitFontSize('Sói', 400, 96, 40, measure)).toBe(96)
    expect(measure('Phù thủy', fitFontSize('Phù thủy', 400, 96, 40, measure))).toBeLessThanOrEqual(
      400,
    )
    expect(fitFontSize('Một cái tên rất rất dài', 100, 96, 40, measure)).toBe(40)
  })
})

describe('cardArtUrl', () => {
  it('trỏ tới ảnh thẻ trong public/cards theo id vai', () => {
    expect(cardArtUrl('back')).toBe('/cards/back.webp')
    expect(cardArtUrl('werewolf')).toBe('/cards/werewolf.webp')
    expect(cardArtUrl('cupid')).toBe('/cards/cupid.webp')
  })
})
