import { describe, expect, it } from 'vitest'
import { posePosition } from './camera-path'
import {
  coast,
  DRIFT_RAMP_SECS,
  DRIFT_TURN_SECS,
  driftSpeed,
  dragAxis,
  SPIN_DAMPING,
  SPIN_START_PX,
  spinPerPixel,
} from './camera-spin'

describe('dragAxis', () => {
  it('kéo ngang thì xoay, kéo dọc thì nghiêng, chưa đủ xa thì chưa làm gì', () => {
    expect(dragAxis(SPIN_START_PX, 2)).toBe('spin')
    expect(dragAxis(-SPIN_START_PX - 4, 3)).toBe('spin')
    expect(dragAxis(3, -SPIN_START_PX)).toBe('tilt')
    expect(dragAxis(10, 20)).toBe('tilt')
    expect(dragAxis(SPIN_START_PX - 1, 0)).toBeNull()
  })
})

describe('spinPerPixel', () => {
  it('vuốt hết bề ngang màn hình thì xoay nửa vòng', () => {
    expect(spinPerPixel(390) * 390).toBeCloseTo(Math.PI)
  })
})

describe('coast', () => {
  it('trôi theo đà rồi chậm dần', () => {
    const first = coast(0, 2, 0.1)
    expect(first.angle).toBeGreaterThan(0)
    expect(first.velocity).toBeLessThan(2)
    expect(first.velocity).toBeGreaterThan(0)
  })

  it('tổng quãng trôi không vượt quá vận tốc chia hệ số hãm', () => {
    let state = { angle: 0, velocity: 3 }
    for (let frame = 0; frame < 600; frame += 1) {
      state = coast(state.angle, state.velocity, 1 / 60)
    }
    expect(state.velocity).toBe(0)
    expect(state.angle).toBeLessThanOrEqual(3 / SPIN_DAMPING + 1e-9)
    expect(state.angle).toBeGreaterThan(0.8)
  })

  it('đứng yên thì không trôi', () => {
    expect(coast(1, 0, 0.5)).toEqual({ angle: 1, velocity: 0 })
  })
})

describe('driftSpeed', () => {
  const full = (2 * Math.PI) / DRIFT_TURN_SECS

  it('tăng dần tới tốc độ một vòng trong DRIFT_TURN_SECS rồi giữ nguyên', () => {
    const half = driftSpeed(0, true, DRIFT_RAMP_SECS / 2)
    expect(half).toBeCloseTo(-full / 2)
    expect(driftSpeed(half, true, 10)).toBeCloseTo(-full)
  })

  it('camera đi theo chiều kim đồng hồ khi nhìn từ trên xuống', () => {
    const angle = driftSpeed(0, true, 10)
    const [x, , z] = posePosition({ angle, elevation: 0.62, distance: 40, lookY: 0 })
    expect(x).toBeLessThan(0)
    expect(z).toBeGreaterThan(0)
  })

  it('thôi thu nhỏ thì chậm dần rồi dừng hẳn', () => {
    const slowing = driftSpeed(-full, false, DRIFT_RAMP_SECS / 2)
    expect(slowing).toBeCloseTo(-full / 2)
    expect(driftSpeed(slowing, false, 10)).toBe(0)
  })
})
