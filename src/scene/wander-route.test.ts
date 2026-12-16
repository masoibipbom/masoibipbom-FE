import { describe, expect, it } from 'vitest'
import { alongBridge, nearRiver, walkHeight } from './forest-layout'
import { distanceToRoads, PATH_HALF_WIDTH } from './village-path'
import { VILLAGE_LAYOUT, VILLAGE_ROADS, WALKING_ROUTE } from './village-plan'
import { atGate } from './village-wall'
import { WANDERERS, wandererPose } from './wander-route'

describe('wandererPose', () => {
  const moments = Array.from({ length: 1600 }, (_, index) => index * 0.5)

  it('luôn đi trên mặt đường', () => {
    for (const { x, z } of WALKING_ROUTE) {
      if (walkHeight(x, z) === 0) {
        expect(distanceToRoads(VILLAGE_ROADS, x, z)).toBeLessThan(PATH_HALF_WIDTH)
      }
    }
  })

  it('ghé trước cửa mọi ngôi nhà', () => {
    for (const house of VILLAGE_LAYOUT.filter((prop) => prop.kind === 'house')) {
      const closest = Math.min(
        ...WALKING_ROUTE.map((point) => Math.hypot(point.x - house.x, point.z - house.z)),
      )
      expect(closest).toBeGreaterThan(1.3)
      expect(closest).toBeLessThan(2.4)
    }
  })

  it('không ai đâm vào ai', () => {
    for (const time of moments) {
      const poses = WANDERERS.map((wanderer) => wandererPose(WALKING_ROUTE, wanderer, time))
      poses.forEach((one, index) => {
        for (const other of poses.slice(index + 1)) {
          expect(Math.hypot(one.x - other.x, one.z - other.z)).toBeGreaterThan(0.6)
        }
      })
    }
  })

  it('lâu lâu có một, hai người qua cầu ra ngoài cổng', () => {
    const outside = moments.map(
      (time) =>
        WANDERERS.filter((wanderer) => {
          const { x, z } = wandererPose(WALKING_ROUTE, wanderer, time)
          return z < atGate(0, 0).z && Math.abs(x - atGate(0, 0).x) < 4
        }).length,
    )
    expect(Math.max(...outside)).toBeGreaterThan(0)
    expect(Math.max(...outside)).toBeLessThanOrEqual(2)
    expect(outside.filter((count) => count === 0).length).toBeGreaterThan(outside.length / 4)
  })

  it('qua sông thì đi trên mặt cầu, không lội nước', () => {
    const crossing = WALKING_ROUTE.filter(({ x, z }) => nearRiver(x, z, 0))
    expect(crossing.length).toBeGreaterThan(0)
    for (const { x, z } of crossing) {
      expect(walkHeight(x, z)).toBeGreaterThan(0.05)
    }
    const top = alongBridge(0)
    expect(walkHeight(top.x, top.z)).toBeGreaterThan(0.5)
    expect(walkHeight(0, 0)).toBe(0)
  })

  it('mỗi người lúc đi lúc dừng, khi dừng thì chỉ nép vào lề rồi đứng yên', () => {
    for (const wanderer of WANDERERS) {
      const poses = moments.map((time) => wandererPose(WALKING_ROUTE, wanderer, time))
      const resting = poses.filter(({ activity }) => activity !== 'walk')
      expect(resting.length / poses.length).toBeGreaterThan(0.25)
      expect(resting.length / poses.length).toBeLessThan(0.45)
      const drifts = resting.slice(1).map((pose, index) => {
        const before = resting[index] ?? pose
        return Math.hypot(pose.x - before.x, pose.z - before.z)
      })
      const still = drifts.filter((drift) => drift < 1e-9)
      expect(still.length / drifts.length).toBeGreaterThan(0.6)
    }
  })

  it('màu áo không gợi ý vai', () => {
    const colors = WANDERERS.flatMap(({ cloth }) => [cloth[0], cloth[1]])
    expect(colors).not.toContain('wolf')
    expect(colors).not.toContain('lovers')
  })
})
