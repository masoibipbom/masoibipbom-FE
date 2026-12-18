import { describe, expect, it } from 'vitest'
import { NO_KNOWLEDGE } from '../test/fixtures'
import {
  awaitsAction,
  blockedTargets,
  EMPTY_SELECTION,
  isSpinPrompt,
  isTargetAction,
  promptCommand,
  selectionLimit,
  toggleTarget,
  withoutGoneTargets,
  witchSpinCommand,
  wolvesOn,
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
    expect(promptCommand('hunter_aim', EMPTY_SELECTION)).toBeNull()
    expect(promptCommand('hunter_aim', { targets: ['x'], save: false })).toEqual({
      type: 'hunter_aim',
      data: { target: 'x' },
    })
    expect(promptCommand('beast_hunter_trap', { targets: ['x'], save: false })).toEqual({
      type: 'beast_hunter_trap',
      data: { target: 'x' },
    })
    expect(promptCommand('shaman_hex', EMPTY_SELECTION)).toBeNull()
    expect(promptCommand('shaman_hex', { targets: ['x'], save: false })).toEqual({
      type: 'shaman_hex',
      data: { target: 'x' },
    })
    expect(promptCommand('priest_splash', EMPTY_SELECTION)).toBeNull()
    expect(promptCommand('priest_splash', { targets: ['x'], save: false })).toEqual({
      type: 'priest_splash',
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

  it('Thám tử phải chọn đủ hai người và gửi cả hai trong targets', () => {
    expect(promptCommand('detective_check', EMPTY_SELECTION)).toBeNull()
    expect(promptCommand('detective_check', { targets: ['a'], save: false })).toBeNull()
    expect(promptCommand('detective_check', { targets: ['a', 'b'], save: false })).toEqual({
      type: 'detective_check',
      data: { targets: ['a', 'b'] },
    })
  })

  it('Cupid chọn hai người, Kẻ thổi sáo theo charm_count; ready và vote không đi qua khung chọn mục tiêu', () => {
    expect(selectionLimit('cupid_pair')).toBe(2)
    expect(selectionLimit('detective_check')).toBe(2)
    expect(selectionLimit('wolf_choose')).toBe(1)
    expect(selectionLimit('piper_charm', 2)).toBe(2)
    expect(selectionLimit('piper_charm', 1)).toBe(1)
    expect(isTargetAction('ready')).toBe(false)
    expect(isTargetAction('vote')).toBe(false)
    expect(isTargetAction('decoy')).toBe(true)
  })
})

describe('withoutGoneTargets', () => {
  it('người đang chọn chết giữa lúc thảo luận thì không gửi được nữa', () => {
    const selection = { targets: ['a'], save: false }
    const send = (targets: string[]) =>
      promptCommand('shaman_hex', withoutGoneTargets(selection, targets))
    expect(send(['a', 'b'])).toEqual({ type: 'shaman_hex', data: { target: 'a' } })
    expect(send(['b'])).toBeNull()
  })
})

describe('blockedTargets', () => {
  it('Kẻ thổi sáo không chọn được chính mình và người đã bị mê hoặc', () => {
    const knowledge = { ...NO_KNOWLEDGE, charmed: ['a', 'b'] }
    expect([...blockedTargets('piper_charm', 'me', knowledge)]).toEqual(['me', 'a', 'b'])
  })

  it('Thợ săn chỉ không nhắm được chính mình, kể cả khi đang nhắm ai đó', () => {
    const knowledge = { ...NO_KNOWLEDGE, hunter_target: 'a' }
    expect([...blockedTargets('hunter_aim', 'me', knowledge)]).toEqual(['me'])
  })

  it('Thợ săn quái thú chỉ không đặt được lên người đang có bẫy', () => {
    const knowledge = { ...NO_KNOWLEDGE, trap_target: 'a' }
    expect([...blockedTargets('beast_hunter_trap', 'me', knowledge)]).toEqual(['a'])
    expect(blockedTargets('beast_hunter_trap', 'me', NO_KNOWLEDGE).size).toBe(0)
  })

  it('Thám tử chỉ không chọn được chính mình', () => {
    const knowledge = {
      ...NO_KNOWLEDGE,
      detective_results: [{ targets: ['a', 'b'] as [string, string], same_side: true }],
    }
    expect([...blockedTargets('detective_check', 'me', knowledge)]).toEqual(['me'])
  })

  it('vai khác không bị khóa ai', () => {
    const knowledge = { ...NO_KNOWLEDGE, charmed: ['a'], trap_target: 'b' }
    expect(blockedTargets('seer_check', 'me', knowledge).size).toBe(0)
    expect(blockedTargets('decoy', 'me', knowledge).size).toBe(0)
  })
})

describe('awaitsAction', () => {
  it('chỉ báo cần thao tác khi có prompt chưa gửi', () => {
    expect(awaitsAction(null)).toBe(false)
    expect(
      awaitsAction({
        action: 'vote',
        targets: ['p2'],
        submitted: false,
        spin_result: null,
        spin_mode: false,
      }),
    ).toBe(true)
    expect(
      awaitsAction({
        action: 'decoy',
        targets: ['p2'],
        submitted: true,
        spin_result: null,
        spin_mode: false,
      }),
    ).toBe(false)
  })

  it('không báo khi chờ yểm, vì ban ngày chỉ Sói Pháp Sư có prompt', () => {
    expect(
      awaitsAction({
        action: 'shaman_hex',
        targets: ['p2'],
        submitted: false,
        spin_result: null,
        spin_mode: false,
      }),
    ).toBe(false)
    expect(
      awaitsAction({
        action: 'priest_splash',
        targets: ['p2'],
        submitted: false,
        spin_result: null,
        spin_mode: false,
      }),
    ).toBe(false)
  })
})

describe('Sói cắn 2 người', () => {
  it('cần đúng 2 người và gửi dạng targets', () => {
    expect(selectionLimit('wolf_choose', 1, 2)).toBe(2)
    expect(selectionLimit('wolf_choose')).toBe(1)
    expect(promptCommand('wolf_choose', { targets: ['a'], save: false }, 2)).toBeNull()
    expect(promptCommand('wolf_choose', { targets: ['a', 'b'], save: false }, 2)).toEqual({
      type: 'wolf_choose',
      data: { targets: ['a', 'b'] },
    })
    expect(promptCommand('wolf_choose', { targets: ['a'], save: false })).toEqual({
      type: 'wolf_choose',
      data: { target: 'a' },
    })
  })

  it('chỉ chặn chính mình khi cắn 2 người', () => {
    expect(blockedTargets('wolf_choose', 'me', NO_KNOWLEDGE, 2)).toEqual(new Set(['me']))
    expect(blockedTargets('wolf_choose', 'me', NO_KNOWLEDGE).size).toBe(0)
  })

  it('gom Sói chọn một người ở cả mục tiêu thứ nhất lẫn thứ hai', () => {
    expect(wolvesOn('b', { w1: 'a' }, { w1: 'b' })).toEqual(['w1'])
    expect(wolvesOn('a', { w1: 'a', w2: 'a' }, { w1: 'c' })).toEqual(['w1', 'w2'])
    expect(wolvesOn('z', { w1: 'a' }, {})).toEqual([])
  })
})

describe('vòng quay', () => {
  const prompt = (action: 'decoy' | 'priest_splash' | 'vote', spinMode: boolean) => ({
    action,
    targets: ['p2'],
    submitted: false,
    spin_result: null,
    spin_mode: spinMode,
  })

  it('chỉ thay chọn tay bằng vòng quay ở thao tác đêm khi bật mode', () => {
    expect(isSpinPrompt(prompt('decoy', true))).toBe(true)
    expect(isSpinPrompt(prompt('decoy', false))).toBe(false)
    expect(isSpinPrompt(prompt('priest_splash', true))).toBe(false)
    expect(isSpinPrompt(prompt('vote', true))).toBe(false)
  })

  it('Phù thủy xác nhận không kèm bình độc', () => {
    expect(witchSpinCommand(true)).toEqual({
      type: 'witch_act',
      data: { save: true, poison: null },
    })
  })
})
