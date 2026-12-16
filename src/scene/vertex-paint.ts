import { type BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type PaintedPart = {
  readonly geometry: BufferGeometry
  readonly color: Color
  readonly roof?: boolean
}

export function mergePainted(parts: readonly PaintedPart[]): BufferGeometry {
  const marksRoof = parts.some((part) => part.roof)
  const flat = parts.map(({ geometry, color, roof }) => {
    const part = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    part.deleteAttribute('uv')
    const count = part.getAttribute('position').count
    const colors = Array.from({ length: count }, () => [color.r, color.g, color.b]).flat()
    part.setAttribute('color', new Float32BufferAttribute(colors, 3))
    if (marksRoof) {
      const marks = new Float32Array(count).fill(roof ? 1 : 0)
      part.setAttribute('roof', new Float32BufferAttribute(marks, 1))
    }
    geometry.dispose()
    return part
  })
  const merged = mergeGeometries(flat)
  flat.forEach((part) => part.dispose())
  return merged
}
