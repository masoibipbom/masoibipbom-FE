import { describe, expect, it } from 'vitest'
import {
  FLIP_SECS,
  cardArtUrl,
  cardLift,
  cardRotation,
  easeInOut,
  flipProgress,
  titleLayout,
  titleScale,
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

describe('titleLayout', () => {
  it('đặt chữ nhích lên trên tâm dải tên của thẻ đang nằm giữa khung', () => {
    const layout = titleLayout(3, 32, 6)
    expect(layout.cardShare).toBeCloseTo(3 / (12 * Math.tan((16 * Math.PI) / 180)))
    const cardBottom = (1 - layout.cardShare) / 2
    expect(layout.bottomShare).toBeCloseTo(cardBottom + layout.cardShare * 0.145)
  })

  it('không vượt quá khung khi thẻ to hơn tầm nhìn', () => {
    const layout = titleLayout(10, 32, 1)
    expect(layout.cardShare).toBe(1)
    expect(layout.bottomShare).toBeCloseTo(0.145)
  })
})

describe('cardArtUrl', () => {
  it('trỏ tới ảnh thẻ trong public/cards theo id vai', () => {
    expect(cardArtUrl('back')).toBe('/cards/back.webp')
    expect(cardArtUrl('werewolf')).toBe('/cards/werewolf.webp')
    expect(cardArtUrl('cupid')).toBe('/cards/cupid.webp')
  })
})

describe('titleScale', () => {
  it('giữ nguyên tên ngắn và thu nhỏ tên dài', () => {
    expect(titleScale('Sói')).toBe(1)
    expect(titleScale('Phù thủy')).toBe(1)
    expect(titleScale('Người nuôi gấu')).toBeCloseTo(0.66)
  })
})
