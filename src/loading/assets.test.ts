import { describe, expect, it } from 'vitest'
import { CUTSCENE_IDS } from '../cutscene/cutscenes'
import { CARD_FACES, roomAssets, startAssets } from './assets'
import { ROOM_LOADING_IMAGES, roomDeck } from './room-slides'

describe('roomAssets', () => {
  const assets = roomAssets()
  const urls = assets.flatMap((asset) => (asset.kind === 'fonts' ? [] : [asset.url]))

  it('gồm font, mọi video cutscene và mọi mặt thẻ', () => {
    expect(assets.filter((asset) => asset.kind === 'fonts')).toHaveLength(1)
    expect(assets.filter((asset) => asset.kind === 'video')).toHaveLength(CUTSCENE_IDS.length)
    expect(urls).toContain('/cutscenes/night_falls.mp4')
    expect(urls).toContain('/cards/back.webp')
    expect(urls).toContain('/cards/half_wolf.webp')
    expect(urls).toContain('/cards/fool.webp')
    expect(urls).toContain('/cutscenes/win_fool.mp4')
    expect(urls).toContain('/cards/piper.webp')
    expect(urls).toContain('/cards/beast_hunter.webp')
    expect(urls).toContain('/cards/headhunter.webp')
    expect(urls).toContain('/cards/detective.webp')
    expect(urls).toContain('/cards/wolf_shaman.webp')
    expect(urls).toContain('/cards/alpha_wolf.webp')
    expect(urls).toContain('/cards/priest.webp')
    expect(urls).toContain('/cutscenes/holy_water.mp4')
    expect(urls).toContain('/cutscenes/win_piper.mp4')
    expect(urls).toContain('/cutscenes/win_headhunter.mp4')
    expect(urls).toContain('/ui/wood.png')
    expect(urls).toContain('/ui/iron-frame.png')
    expect(urls).toContain('/models/town/tree.glb')
    expect(urls).toContain('/models/forest/tree.glb')
    expect(urls).toContain('/models/forest/Textures/colormap.png')
    expect(urls).toContain('/models/characters/character-male-g.glb')
  })

  it('không tải trùng file nào', () => {
    expect(new Set(urls).size).toBe(urls.length)
    expect(CARD_FACES).toHaveLength(20)
  })
})

describe('startAssets', () => {
  const urls = startAssets().flatMap((asset) => (asset.kind === 'file' ? [asset.url] : []))

  it('chờ font và các ảnh giao diện của bìa và menu, không chờ video', () => {
    expect(startAssets()[0]).toEqual({ kind: 'fonts' })
    expect(startAssets().some((asset) => asset.kind === 'video')).toBe(false)
    expect(urls).toContain('/intro-title.webp')
    expect(urls).toContain('/ui/night-backdrop.webp')
    expect(urls).toContain('/ui/night-panel.webp')
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('tải trước mọi ảnh nền màn vào phòng', () => {
    expect(roomDeck().images).toHaveLength(11)
    expect(urls).toEqual(expect.arrayContaining([...roomDeck().images]))
    expect(urls).toContain('/ui/loading-room-11.webp')
  })
})

describe('ROOM_LOADING_IMAGES', () => {
  it('gồm 4 ảnh WebP trong public/ui', () => {
    expect(ROOM_LOADING_IMAGES).toEqual([
      '/ui/loading-room-1.webp',
      '/ui/loading-room-2.webp',
      '/ui/loading-room-3.webp',
      '/ui/loading-room-4.webp',
    ])
  })
})
