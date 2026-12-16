import { describe, expect, it } from 'vitest'
import { circleRadius, type PropKind } from './layout'
import { nearPath, PATH_HALF_WIDTH, pathPose, pathRibbon } from './village-path'
import { FOREST_LAYOUT, VILLAGE_LAYOUT, VILLAGE_PATH } from './village-plan'

const radii = VILLAGE_PATH.points.map((point) => Math.hypot(point.x, point.z))
const distanceTo = (x: number, z: number) =>
  Math.min(...VILLAGE_PATH.points.map((point) => Math.hypot(point.x - x, point.z - z)))

describe('đường gạch trong làng', () => {
  it('đi ngang trước cửa mọi ngôi nhà', () => {
    for (const house of VILLAGE_LAYOUT.filter((prop) => prop.kind === 'house')) {
      expect(distanceTo(house.x, house.z)).toBeLessThan(1.8)
    }
  })

  it('uốn lượn ra vào nhiều lần chứ không phải vòng tròn', () => {
    const middle = (Math.max(...radii) + Math.min(...radii)) / 2
    const crossings = radii.filter((radius, index) => {
      const next = radii[(index + 1) % radii.length] ?? radius
      return radius < middle !== next < middle
    })
    expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(3)
    expect(crossings.length).toBeGreaterThanOrEqual(8)
  })

  it('không lấn chỗ ngồi quanh lửa khi phòng đủ 15 người', () => {
    const seatsEdge = circleRadius(15) + 1.8 + 0.6
    expect(Math.min(...radii) - PATH_HALF_WIDTH).toBeGreaterThan(seatsEdge)
  })

  it('không đè lên nhà, giếng, đèn, xe kéo, ghế và cây', () => {
    const reach: Readonly<Record<PropKind, number>> = {
      house: 0.6,
      tree: 0.3,
      rock: 0.4,
      lantern: 0.2,
      fence: 0.1,
      cart: 0.5,
      bench: 0.2,
      well: 0.7,
    }
    for (const prop of VILLAGE_LAYOUT) {
      expect(distanceTo(prop.x, prop.z), `${prop.kind} ${prop.x} ${prop.z}`).toBeGreaterThan(
        PATH_HALF_WIDTH + reach[prop.kind],
      )
    }
    for (const prop of FOREST_LAYOUT) {
      expect(nearPath(VILLAGE_PATH, prop.x, prop.z, 0.3), prop.model).toBe(false)
    }
  })
})

describe('pathPose', () => {
  it('đi hết một vòng thì về chỗ cũ, mặt hướng theo chiều đi', () => {
    const start = pathPose(VILLAGE_PATH, 3, 1, 0)
    const again = pathPose(VILLAGE_PATH, 3 + VILLAGE_PATH.length, 1, 0)
    const ahead = pathPose(VILLAGE_PATH, 3.1, 1, 0)
    expect(again.x).toBeCloseTo(start.x)
    expect(again.z).toBeCloseTo(start.z)
    expect(
      (ahead.x - start.x) * Math.sin(start.heading) + (ahead.z - start.z) * Math.cos(start.heading),
    ).toBeGreaterThan(0.08)
  })

  it('hai người đi ngược chiều tránh nhau về hai phía', () => {
    const one = pathPose(VILLAGE_PATH, 5, 1, 0.36)
    const other = pathPose(VILLAGE_PATH, VILLAGE_PATH.length - 5, -1, 0.36)
    expect(Math.hypot(one.x - other.x, one.z - other.z)).toBeCloseTo(0.72, 1)
  })
})

describe('pathRibbon', () => {
  it('mọi tam giác ngửa mặt lên trời', () => {
    const { positions, index } = pathRibbon(VILLAGE_PATH, 2.4)
    const at = (vertex: number) => ({
      x: positions[vertex * 3] ?? 0,
      z: positions[vertex * 3 + 2] ?? 0,
    })
    for (let offset = 0; offset < index.length; offset += 3) {
      const a = at(index[offset] ?? 0)
      const b = at(index[offset + 1] ?? 0)
      const c = at(index[offset + 2] ?? 0)
      expect((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)).toBeGreaterThan(0)
    }
  })
})
