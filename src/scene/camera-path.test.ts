import { describe, expect, it } from 'vitest'
import {
  ORBIT_SECS,
  blendPose,
  fogRange,
  DAY_FOG_RETREAT,
  FOG_FAR,
  FOG_NEAR,
  orbitStep,
  posePosition,
  wrapAngle,
} from './camera-path'

const gathering = { angle: 0, elevation: 0.62, distance: 18, lookY: -1.2 }
const overview = { angle: 2, elevation: 0.9, distance: 60, lookY: 0 }

describe('blendPose', () => {
  it('0 là góc vòng lửa, 1 là toàn cảnh, giữa chừng nằm giữa', () => {
    expect(blendPose(gathering, overview, 0)).toEqual(gathering)
    expect(blendPose(gathering, overview, 1)).toEqual(overview)
    expect(blendPose(gathering, overview, 0.5).distance).toBeCloseTo(39)
    expect(blendPose(gathering, overview, 2)).toEqual(overview)
  })
})

describe('posePosition', () => {
  it('góc 0 nằm trên trục z dương như camera vòng lửa cũ', () => {
    const [x, y, z] = posePosition(gathering)
    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(Math.sin(0.62) * 18)
    expect(z).toBeCloseTo(Math.cos(0.62) * 18)
  })

  it('giữ đúng khoảng cách tới tâm khi xoay', () => {
    const [x, y, z] = posePosition(overview)
    expect(Math.hypot(x, y, z)).toBeCloseTo(60)
  })
})

describe('wrapAngle và orbitStep', () => {
  it('đưa góc về khoảng (-π, π] để lướt về theo đường ngắn', () => {
    expect(wrapAngle(0)).toBeCloseTo(0)
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI)
    expect(wrapAngle(1.5 * Math.PI)).toBeCloseTo(-0.5 * Math.PI)
    expect(wrapAngle(-0.25)).toBeCloseTo(-0.25)
  })

  it('xoay đủ một vòng sau ORBIT_SECS giây', () => {
    expect(orbitStep(0, ORBIT_SECS)).toBeCloseTo(2 * Math.PI)
  })
})

describe('fogRange', () => {
  it('đẩy sương ra xa đúng bằng khoảng camera lùi thêm', () => {
    expect(fogRange(18, 18, 1)).toEqual([FOG_NEAR, FOG_FAR])
    expect(fogRange(60, 18, 1)).toEqual([FOG_NEAR + 42, FOG_FAR + 42])
    expect(fogRange(10, 18, 1)).toEqual([FOG_NEAR, FOG_FAR])
  })

  it('ban ngày sương lùi ra xa hơn ban đêm', () => {
    expect(fogRange(18, 18, 0)).toEqual([FOG_NEAR + DAY_FOG_RETREAT, FOG_FAR + DAY_FOG_RETREAT])
  })
})
