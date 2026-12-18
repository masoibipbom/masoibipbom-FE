import { describe, expect, it } from 'vitest'
import {
  MENU_REVEAL_MS,
  START_FADE_MS,
  afterCover,
  afterFade,
  afterLoading,
  firstStage,
  startLayers,
} from './start-flow'
import { shouldShowCover } from './cover'

describe('luồng mở game', () => {
  it('mở trang thường thì bắt đầu ở bìa, vào thẳng phòng thì bỏ qua cả bìa lẫn màn tải', () => {
    expect(firstStage('/', shouldShowCover)).toBe('cover')
    expect(firstStage('/join/123456', shouldShowCover)).toBe('cover')
    expect(firstStage('/room/123456', shouldShowCover)).toBe('gone')
    expect(startLayers('gone')).toEqual({ cover: false, loading: false, routes: true })
  })

  it('đi đúng thứ tự bìa, màn tải, rồi menu', () => {
    expect(afterCover('closing')).toBe('loading')
    expect(afterLoading('loading')).toBe('leaving')
    expect(afterFade('leaving')).toBe('gone')
  })

  it('màn tải nằm dưới bìa lúc bìa mờ đi, và menu chỉ gắn khi màn tải đã mờ hết', () => {
    expect(startLayers('cover')).toEqual({ cover: true, loading: false, routes: false })
    expect(startLayers('closing')).toEqual({ cover: true, loading: true, routes: false })
    expect(startLayers('loading')).toEqual({ cover: false, loading: true, routes: false })
    expect(startLayers('leaving')).toEqual({ cover: false, loading: true, routes: false })
  })

  it('bỏ qua tín hiệu đến sai lúc', () => {
    expect(afterLoading('closing')).toBe('closing')
    expect(afterLoading('leaving')).toBe('leaving')
    expect(afterCover('loading')).toBe('loading')
    expect(afterFade('loading')).toBe('loading')
  })

  it('thanh tải mờ đi 1 giây rồi menu hiện dần 1 giây', () => {
    expect(START_FADE_MS).toBe(1000)
    expect(MENU_REVEAL_MS).toBe(1000)
  })
})
