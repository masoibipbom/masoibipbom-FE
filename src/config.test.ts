import { describe, expect, it } from 'vitest'
import { resolveEndpoints } from './config'

describe('resolveEndpoints', () => {
  it('đổi http sang ws và bỏ dấu / ở cuối', () => {
    expect(resolveEndpoints('http://localhost:8080/')).toEqual({
      httpBase: 'http://localhost:8080',
      wsBase: 'ws://localhost:8080',
    })
  })

  it('đổi https sang wss và giữ đường dẫn con', () => {
    expect(resolveEndpoints('https://api.example.com/masoi')).toEqual({
      httpBase: 'https://api.example.com/masoi',
      wsBase: 'wss://api.example.com/masoi',
    })
  })

  it('từ chối giá trị thiếu, sai giao thức hoặc có query', () => {
    expect(resolveEndpoints(undefined)).toBeNull()
    expect(resolveEndpoints('')).toBeNull()
    expect(resolveEndpoints('không phải url')).toBeNull()
    expect(resolveEndpoints('ftp://example.com')).toBeNull()
    expect(resolveEndpoints('https://example.com?x=1')).toBeNull()
    expect(resolveEndpoints('https://user:pass@example.com')).toBeNull()
  })
})
