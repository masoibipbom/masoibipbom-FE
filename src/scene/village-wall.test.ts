import { describe, expect, it } from 'vitest'
import { nearRiver } from './forest-layout'
import { distanceToRoads, PATH_HALF_WIDTH } from './village-path'
import { FOREST_LAYOUT, VILLAGE_LAYOUT, VILLAGE_ROADS } from './village-plan'
import { GATE, GATE_HALF_WIDTH, PANEL_WIDTH, WALL_RADIUS, wallPanels } from './village-wall'

const panels = wallPanels()

describe('hàng rào và cổng làng', () => {
  it('bao quanh mọi nhà, cây và lều của làng', () => {
    for (const { x, z } of [...VILLAGE_LAYOUT, ...FOREST_LAYOUT]) {
      expect(Math.hypot(x, z)).toBeLessThan(WALL_RADIUS - 0.5)
    }
  })

  it('chừa lối cho sông và cổng', () => {
    for (const { x, z } of panels) {
      expect(nearRiver(x, z, 0)).toBe(false)
      expect(Math.hypot(x - GATE.x, z - GATE.z)).toBeGreaterThan(GATE_HALF_WIDTH)
    }
  })

  it('chỉ hở ở cổng và hai chỗ sông chảy qua', () => {
    const angles = panels.map(({ x, z }) => Math.atan2(z, x)).sort((one, two) => one - two)
    const gaps = angles.filter((angle, index) => {
      const next = angles[index + 1] ?? (angles[0] ?? 0) + Math.PI * 2
      return (next - angle) * WALL_RADIUS > PANEL_WIDTH * 1.5
    })
    expect(gaps).toHaveLength(3)
  })

  it('đường gạch đi qua giữa cổng và không đâm vào hàng rào', () => {
    expect(distanceToRoads(VILLAGE_ROADS, GATE.x, GATE.z)).toBeLessThan(0.3)
    for (const { x, z } of panels) {
      expect(distanceToRoads(VILLAGE_ROADS, x, z)).toBeGreaterThan(PATH_HALF_WIDTH + 1)
    }
  })
})
