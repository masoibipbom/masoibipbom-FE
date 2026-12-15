import { describe, expect, it } from 'vitest'
import {
  GROUND_RADIUS,
  MOUNTAIN_COUNT,
  MOUNTAIN_MIN_RADIUS,
  mountainRange,
  TIERS,
} from './mountain-layout'

const pieces = mountainRange(20261215)

describe('mountainRange', () => {
  it('cố định theo seed', () => {
    expect(mountainRange(20261215)).toEqual(pieces)
  })

  it('mỗi ngọn có các tầng nhỏ dần chồng lên nhau và ba sườn dốc', () => {
    const tall = pieces.filter((piece) => piece.model === 'block-grass-large-tall')
    expect(tall).toHaveLength(MOUNTAIN_COUNT * TIERS.length)
    for (let index = 0; index < MOUNTAIN_COUNT; index += 1) {
      const tiers = tall.slice(index * TIERS.length, (index + 1) * TIERS.length)
      tiers.forEach((tier, level) => {
        const below = tiers[level - 1]
        if (below) {
          expect(tier.scale).toBeLessThan(below.scale)
          expect(tier.y).toBeCloseTo(below.y + 2 * below.scale)
        } else {
          expect(tier.y).toBe(0)
        }
      })
    }
    expect(pieces.filter((piece) => piece.model === 'block-grass-large-slope-steep')).toHaveLength(
      MOUNTAIN_COUNT * 3,
    )
  })

  it('núi nằm ở vành xa, trong mặt đất', () => {
    for (const piece of pieces) {
      const radius = Math.hypot(piece.x, piece.z)
      expect(radius).toBeGreaterThan(MOUNTAIN_MIN_RADIUS - 15)
      expect(radius).toBeLessThan(GROUND_RADIUS)
    }
  })

  it('sườn dốc thấp dần ra phía ngoài khối cao', () => {
    const tall = pieces.filter((piece) => piece.model === 'block-grass-large-tall' && piece.y === 0)
    const slopes = pieces.filter((piece) => piece.model === 'block-grass-large-slope-steep')
    slopes.forEach((slope, index) => {
      const peak = tall[Math.floor(index / 3)]
      if (!peak) {
        throw new Error('thiếu khối cao')
      }
      const dx = slope.x - peak.x
      const dz = slope.z - peak.z
      expect(Math.sin(slope.rotation)).toBeCloseTo(dx / Math.hypot(dx, dz))
      expect(Math.cos(slope.rotation)).toBeCloseTo(dz / Math.hypot(dx, dz))
    })
  })
})
