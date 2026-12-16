import { describe, expect, it } from 'vitest'
import { circleRadius, type PropKind } from './layout'
import { allRoads, distanceToRoads, PATH_HALF_WIDTH, roadRibbon, type Road } from './village-path'
import { FOREST_LAYOUT, VILLAGE_LAYOUT, VILLAGE_ROADS } from './village-plan'

const roads = allRoads(VILLAGE_ROADS)
const houses = VILLAGE_LAYOUT.filter((prop) => prop.kind === 'house')
const radius = (point: { x: number; z: number }) => Math.hypot(point.x, point.z)
const gap = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z)
const ends = (road: Road) => [road[0], road[road.length - 1]].flatMap((point) => point ?? [])

describe('đường gạch trong làng', () => {
  it('mỗi ngôi nhà có một đầu đường tới tận cửa', () => {
    const doors = roads.flatMap(ends)
    for (const house of houses) {
      expect(Math.min(...doors.map((door) => gap(door, house)))).toBeLessThan(1)
    }
  })

  it('đường chính không khép vòng, hai đầu là hai nhà ngoài cùng', () => {
    const [from, to] = ends(VILLAGE_ROADS.trunk)
    expect(from && to ? gap(from, to) : 0).toBeGreaterThan(8)
    expect(VILLAGE_ROADS.branches).toHaveLength(houses.length - 2)
  })

  it('đường chính uốn lượn ra vào', () => {
    const radii = VILLAGE_ROADS.trunk.map(radius)
    const turns = radii.filter((value, index) => {
      const before = radii[index - 1]
      const after = radii[index + 1]
      return before !== undefined && after !== undefined && value < before === value < after
    })
    expect(turns.length).toBeGreaterThanOrEqual(6)
    expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(2)
  })

  it('mỗi nhánh bắt đầu ngay trên đường chính', () => {
    for (const branch of VILLAGE_ROADS.branches) {
      const [start] = ends(branch)
      const distances = VILLAGE_ROADS.trunk.map((point) => (start ? gap(point, start) : Infinity))
      expect(Math.min(...distances)).toBeLessThan(0.3)
    }
  })

  it('không lấn chỗ ngồi quanh lửa khi phòng đủ 15 người', () => {
    const closest = Math.min(...roads.flat().map(radius))
    expect(closest - PATH_HALF_WIDTH).toBeGreaterThan(circleRadius(15) + 1.8 + 0.5)
  })

  it('không đè lên giếng, đèn, xe kéo, ghế, hàng rào, cây và đá', () => {
    const reach: Readonly<Record<Exclude<PropKind, 'house'>, number>> = {
      tree: 0.3,
      rock: 0.4,
      lantern: 0.2,
      fence: 0.1,
      cart: 0.5,
      bench: 0.2,
      well: 0.7,
    }
    for (const prop of VILLAGE_LAYOUT) {
      if (prop.kind !== 'house') {
        expect(
          distanceToRoads(VILLAGE_ROADS, prop.x, prop.z),
          `${prop.kind} ${prop.x} ${prop.z}`,
        ).toBeGreaterThan(PATH_HALF_WIDTH + reach[prop.kind])
      }
    }
    for (const prop of FOREST_LAYOUT) {
      expect(distanceToRoads(VILLAGE_ROADS, prop.x, prop.z), prop.model).toBeGreaterThan(
        PATH_HALF_WIDTH + 0.3,
      )
    }
  })

  it('đường chính không chui qua nhà', () => {
    for (const house of houses) {
      for (const point of VILLAGE_ROADS.trunk.slice(12, -12)) {
        expect(gap(point, house), `nhà ${house.x} ${house.z}`).toBeGreaterThan(1.35)
      }
    }
  })
})

describe('roadRibbon', () => {
  it('mọi tam giác ngửa mặt lên trời, đường không bị gấp', () => {
    const { positions, index } = roadRibbon(roads, 2.4)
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
