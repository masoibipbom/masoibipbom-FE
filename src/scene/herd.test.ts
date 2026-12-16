import { describe, expect, it } from 'vitest'
import { animalPose, CHICKEN_RANGE, HERD, type Species } from './herd'
import { circleRadius } from './layout'
import { distanceToRoads, PATH_HALF_WIDTH } from './village-path'
import { FOREST_LAYOUT, VILLAGE_LAYOUT, VILLAGE_ROADS } from './village-plan'
import { WALL_RADIUS } from './village-wall'

const REACH: Readonly<Record<Species, number>> = {
  cow: 0.9,
  horse: 0.9,
  chicken: CHICKEN_RANGE + 0.2,
}
const everyone = (['cow', 'horse', 'chicken'] as const).flatMap((species) =>
  HERD[species].map((animal) => ({ species, animal, reach: REACH[species] * animal.scale })),
)

describe('đàn gia súc', () => {
  it('đứng trong hàng rào, ngoài vòng ngồi và không chắn đường gạch', () => {
    for (const { animal, reach } of everyone) {
      const radius = Math.hypot(animal.x, animal.z)
      expect(radius + reach).toBeLessThan(WALL_RADIUS - 1)
      expect(radius - reach).toBeGreaterThan(circleRadius(15) + 2)
      expect(distanceToRoads(VILLAGE_ROADS, animal.x, animal.z)).toBeGreaterThan(
        PATH_HALF_WIDTH + reach,
      )
    }
  })

  it('không đứng đè lên nhà, cây hay vật khác', () => {
    for (const { animal, reach, species } of everyone) {
      for (const prop of [...VILLAGE_LAYOUT, ...FOREST_LAYOUT.filter((item) => item.castShadow)]) {
        expect(
          Math.hypot(prop.x - animal.x, prop.z - animal.z),
          `${species} ${animal.x} ${animal.z}`,
        ).toBeGreaterThan(reach + 0.4)
      }
    }
  })

  it('bò và ngựa không đứng chồng lên nhau', () => {
    const large = [...HERD.cow, ...HERD.horse]
    large.forEach((one, index) => {
      for (const other of large.slice(index + 1)) {
        expect(Math.hypot(one.x - other.x, one.z - other.z)).toBeGreaterThan(1.4)
      }
    })
  })

  it('lúc cúi ăn lúc ngẩng đầu, không nhảy giật giữa hai khung hình', () => {
    for (const { species, animal } of everyone) {
      const poses = Array.from({ length: 900 }, (_, frame) =>
        animalPose(species, animal, frame / 30),
      )
      const nods = poses.map(({ nod }) => nod)
      expect(Math.min(...nods)).toBeLessThan(0.1)
      expect(Math.max(...nods)).toBeGreaterThan(0.6)
      const jumps = poses.slice(1).map((pose, index) => {
        const before = poses[index] ?? pose
        return {
          move: Math.hypot(pose.x - before.x, pose.z - before.z),
          nod: Math.abs(pose.nod - before.nod),
        }
      })
      expect(Math.max(...jumps.map(({ move }) => move))).toBeLessThan(0.05)
      expect(Math.max(...jumps.map(({ nod }) => nod))).toBeLessThan(0.35)
    }
  })
})
