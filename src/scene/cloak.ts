import { BufferAttribute, BufferGeometry, Color, SphereGeometry } from 'three'
import type { Palette } from './palette'
import { mergePainted } from './vertex-paint'

type CloakRow = {
  readonly y: number
  readonly radius: number
  readonly gap: number
  readonly back: number
}

const CLOAK_ROWS: readonly CloakRow[] = [
  { y: -0.14, radius: 0.31, gap: 0.22, back: 0.02 },
  { y: 0.02, radius: 0.25, gap: 0.16, back: 0.01 },
  { y: 0.14, radius: 0.2, gap: 0.12, back: 0 },
  { y: 0.2, radius: 0.21, gap: 0.4, back: 0 },
  { y: 0.28, radius: 0.25, gap: 0.68, back: 0 },
  { y: 0.4, radius: 0.26, gap: 0.72, back: 0.01 },
  { y: 0.5, radius: 0.225, gap: 0.52, back: 0.02 },
  { y: 0.58, radius: 0.15, gap: 0.2, back: 0.04 },
  { y: 0.66, radius: 0.08, gap: 0, back: 0.08 },
  { y: 0.72, radius: 0.035, gap: 0, back: 0.14 },
  { y: 0.74, radius: 0, gap: 0, back: 0.19 },
]
export const CLOAK_SEGMENTS = 11
const FACE_HEIGHT = 0.37
const FACE_RADIUS = 0.205

export function cloakSurface(): { readonly positions: Float32Array; readonly index: number[] } {
  const columns = CLOAK_SEGMENTS + 1
  const positions = new Float32Array(CLOAK_ROWS.length * columns * 3)
  const index: number[] = []
  CLOAK_ROWS.forEach((row, rowIndex) => {
    for (let column = 0; column < columns; column += 1) {
      const angle = row.gap + (column / CLOAK_SEGMENTS) * (Math.PI * 2 - row.gap * 2)
      const vertex = rowIndex * columns + column
      positions.set(
        [row.radius * Math.sin(angle), row.y, row.radius * Math.cos(angle) - row.back],
        vertex * 3,
      )
      if (rowIndex + 1 < CLOAK_ROWS.length && column < CLOAK_SEGMENTS) {
        const above = vertex + columns
        index.push(vertex, vertex + 1, above, above, vertex + 1, above + 1)
      }
    }
  })
  return { positions, index }
}

export function createCloakGeometry(palette: Palette): BufferGeometry {
  const { positions, index } = cloakSurface()
  const cloth = new BufferGeometry()
  cloth.setAttribute('position', new BufferAttribute(positions, 3))
  cloth.setIndex(index)
  cloth.computeVertexNormals()
  return mergePainted([
    { geometry: cloth, color: new Color(1, 1, 1) },
    {
      geometry: new SphereGeometry(FACE_RADIUS, 8, 6).translate(0, FACE_HEIGHT, -0.01),
      color: new Color(palette.night).multiplyScalar(0.5),
    },
  ])
}
