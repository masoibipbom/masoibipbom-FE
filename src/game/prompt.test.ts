import { describe, expect, it } from 'vitest'
import {
  awaitsAction,
  blockedTargets,
  EMPTY_SELECTION,
  isTargetAction,
  promptCommand,
  selectionLimit,
  toggleTarget,
} from './prompt'

describe('toggleTarget', () => {
  it('chọn một người thì người mới thay người cũ', () => {
    expect(toggleTarget(['a'], 'b', 1)).toEqual(['b'])
  })

  it('chọn hai người thì giữ hai lựa chọn gần nhất', () => {
    expect(toggleTarget(['a', 'b'], 'c', 2)).toEqual(['b', 'c'])
  })

  it('chạm lại người đã chọn thì bỏ chọn', () => {
    expect(toggleTarget(['a', 'b'], 'a', 2)).toEqual(['b'])
  })
})

describe('promptCommand', () => {
  it('Cupid cần đủ hai người', () => {
    expect(promptCommand('cupid_pair', { targets: ['a'], save: false })).toBeNull()
    expect(promptCommand('cupid_pair', { targets: ['a', 'b'], save: false })).toEqual({
      type: 'cupid_pair',
      data: { a: 'a', b: 'b' },
    })
  })

  it('lệnh một mục tiêu cần đã chọn người', () => {
    expect(promptCommand('seer_check', EMPTY_SELECTION)).toBeNull()
    expect(promptCommand('decoy', { targets: ['x'], save: false })).toEqual({
      type: 'decoy',
      data: { target: 'x' },
    })
    expect(promptCommand('hunter_shoot', { targets: ['x'], save: false })).toEqual({
      type: 'hunter_shoot',
      data: { target: 'x' },
    })
  })

  it('Phù thủy gửi được cả khi không dùng bình nào', () => {
    expect(promptCommand('witch_act', EMPTY_SELECTION)).toEqual({
      type: 'witch_act',
      data: { save: false, poison: null },
    })
    expect(promptCommand('witch_act', { targets: ['x'], save: true })).toEqual({
      type: 'witch_act',
      data: { save: true, poison: 'x' },
    })
  })

  it('Kẻ thổi sáo phải chọn đúng số người server yêu cầu', () => {
    const charm = (targets: string[], limit: number) =>
      promptCommand('piper_charm', { targets, save: false }, limit)
    expect(charm([], 2)).toBeNull()
    expect(charm(['a'], 2)).toBeNull()
    expect(charm(['a', 'b'], 2)).toEqual({
      type: 'piper_charm',
      data: { targets: ['a', 'b'] },
    })
    expect(charm(['a'], 1)).toEqual({ type: 'piper_charm', data: { targets: ['a'] } })
  })

  it('Cupid chọn hai người, Kẻ thổi sáo theo charm_count; ready và vote không đi qua khung chọn mục tiêu', () => {
    expect(selectionLimit('cupid_pair')).toBe(2)
    expect(selectionLimit('wolf_choose')).toBe(1)
    expect(selectionLimit('piper_charm', 2)).toBe(2)
    expect(selectionLimit('piper_charm', 1)).toBe(1)
    expect(isTargetAction('ready')).toBe(false)
    expect(isTargetAction('vote')).toBe(false)
    expect(isTargetAction('decoy')).toBe(true)
  })
})

describe('blockedTargets', () => {
  it('Kẻ thổi sáo không chọn được chính mình và người đã bị mê hoặc', () => {
    expect([...blockedTargets('piper_charm', 'me', ['a', 'b'])]).toEqual(['me', 'a', 'b'])
  })

  it('vai khác không bị khóa ai', () => {
    expect(blockedTargets('seer_check', 'me', ['a']).size).toBe(0)
  })
})

describe('awaitsAction', () => {
  it('chỉ báo cần thao tác khi có prompt chưa gửi', () => {
    expect(awaitsAction(null)).toBe(false)
    expect(awaitsAction({ action: 'vote', targets: ['p2'], submitted: false })).toBe(true)
    expect(awaitsAction({ action: 'decoy', targets: ['p2'], submitted: true })).toBe(false)
  })
})
