import { describe, expect, it } from 'vitest'
import { type Rgb, tintColor, tintFamily, tintPixels, villageRamps } from './gothic-tint'
import { readPalette } from './palette'
import { LEAF_MARK, ROOF_MARK } from './surface-detail'

const COLORS: Readonly<Record<string, string>> = {
  '--color-wood': '#5a4632',
  '--color-mist': '#8c96a3',
  '--color-moss': '#5c7a35',
  '--color-moss-deep': '#3f5a24',
  '--color-stone': '#585c54',
  '--color-stone-dark': '#262923',
}
const ramps = villageRamps(readPalette((name) => COLORS[name] ?? '#000000'))

const saturation = (color: Rgb) => (Math.max(...color) - Math.min(...color)) / Math.max(...color)
const lightness = (color: Rgb) => (Math.max(...color) + Math.min(...color)) / 2

describe('tintFamily', () => {
  it('xếp màu gốc của Kenney vào đúng nhóm vật liệu', () => {
    expect(tintFamily(215, 0.6, 0.6)).toBe('thatch')
    expect(tintFamily(265, 0.6, 0.6)).toBe('shingle')
    expect(tintFamily(150, 0.5, 0.5)).toBe('leaf')
    expect(tintFamily(20, 0.8, 0.6)).toBe('timber')
    expect(tintFamily(215, 0.05, 0.5)).toBe('stone')
    expect(tintFamily(215, 1, 0.92)).toBe('stone')
  })
})

describe('tintColor', () => {
  const vivid: readonly Rgb[] = [
    [103, 148, 218],
    [168, 120, 232],
    [246, 120, 238],
    [95, 205, 140],
    [255, 128, 66],
  ]

  it('màu tươi trở nên trầm và tối hơn', () => {
    for (const color of vivid) {
      const tinted = tintColor(color, ramps)
      expect(saturation(tinted)).toBeLessThanOrEqual(0.6)
      expect(lightness(tinted)).toBeLessThan(lightness(color))
    }
  })

  it('giữ thứ tự sáng tối trong cùng một nhóm', () => {
    const dark = tintColor([120, 60, 35], ramps)
    const light = tintColor([240, 160, 110], ramps)
    expect(lightness(light)).toBeGreaterThan(lightness(dark))
  })
})

describe('tintPixels', () => {
  it('đổi màu từng điểm ảnh và đánh dấu mái nhà, lá cây trong kênh alpha', () => {
    const pixels = new Uint8ClampedArray([
      103, 148, 218, 255, 255, 128, 66, 40, 95, 205, 140, 255, 255, 128, 66, 255,
    ])
    tintPixels(pixels, ramps)
    expect([...pixels.slice(0, 3)]).toEqual(tintColor([103, 148, 218], ramps))
    expect([...pixels.slice(4, 7)]).toEqual(tintColor([255, 128, 66], ramps))
    expect([3, 7, 11, 15].map((index) => pixels[index])).toEqual([ROOF_MARK, 40, LEAF_MARK, 255])
  })
})
