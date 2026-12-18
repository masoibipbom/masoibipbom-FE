import { describe, expect, it } from 'vitest'
import { backdropFor, showPage, shownPage } from './shown-page'

describe('nền theo trang đang hiện', () => {
  it('chỉ trang phòng dùng làng, còn lại dùng nền đêm', () => {
    expect(backdropFor('/room/123456')).toBe('village')
    expect(backdropFor('/')).toBe('night')
    expect(backdropFor('/join/123456')).toBe('night')
    expect(backdropFor('/roles')).toBe('night')
    expect(backdropFor('/rooms')).toBe('night')
  })

  it('showPage ghi đường dẫn đang hiện', () => {
    showPage('/room/111111')
    expect(shownPage.getState().pathname).toBe('/room/111111')
    showPage('/')
    expect(shownPage.getState().pathname).toBe('/')
  })
})
