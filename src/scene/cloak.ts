import { BufferAttribute, BufferGeometry, Color, OctahedronGeometry, SphereGeometry } from 'three'
import { mixedHex, type Palette } from './palette'
import { mergePainted } from './vertex-paint'

type CloakRow = {
  readonly y: number
  readonly radius: number
  readonly gap: number
  readonly back: number
  readonly fold?: number
}

const ROBE_ROWS: readonly CloakRow[] = [
  { y: -0.17, radius: 0.325, gap: 0.2, back: 0.03, fold: 0.075 },
  { y: -0.08, radius: 0.288, gap: 0.18, back: 0.02, fold: 0.065 },
  { y: 0.02, radius: 0.245, gap: 0.16, back: 0.01, fold: 0.045 },
  { y: 0.14, radius: 0.2, gap: 0.12, back: 0, fold: 0.02 },
  { y: 0.2, radius: 0.21, gap: 0.4, back: 0 },
  { y: 0.28, radius: 0.25, gap: 0.68, back: 0 },
  { y: 0.4, radius: 0.26, gap: 0.72, back: 0.01 },
  { y: 0.5, radius: 0.225, gap: 0.52, back: 0.02 },
  { y: 0.58, radius: 0.15, gap: 0.2, back: 0.04 },
  { y: 0.66, radius: 0.08, gap: 0, back: 0.08 },
  { y: 0.72, radius: 0.035, gap: 0, back: 0.14 },
  { y: 0.74, radius: 0, gap: 0, back: 0.19 },
]
const MANTLE_ROWS: readonly CloakRow[] = [
  { y: 0.035, radius: 0.302, gap: 0.34, back: 0.01, fold: 0.045 },
  { y: 0.12, radius: 0.268, gap: 0.24, back: 0.005, fold: 0.03 },
  { y: 0.215, radius: 0.205, gap: 0.14, back: 0 },
]
const HEM_WIDTH = 0.034
const TRIM_OUT = 0.006
const HOOD_FROM = 4
const HOOD_TO = 9
const HOOD_TRIM = 0.2
const ANGLE_STEP = 2
const FACE_HEIGHT = 0.37
const FACE_RADIUS = 0.205

export const CLOAK_SEGMENTS = 22
export const CLOAK_BOTTOM = -0.17

type Surface = { readonly positions: Float32Array; readonly index: number[] }

function drape(column: number): number {
  return 0.6 * Math.sin(column * 2.1) + 0.4 * Math.sin(column * 0.9 + 1)
}

function rowPoint(row: CloakRow, column: number, out: number): [number, number, number] {
  const angle = row.gap + (column / CLOAK_SEGMENTS) * (Math.PI * 2 - row.gap * 2)
  const inner = column > 0 && column < CLOAK_SEGMENTS
  const pleat = inner ? (row.fold ?? 0) * drape(column) : 0
  const radius = row.radius * (1 + pleat) + out
  return [radius * Math.sin(angle), row.y, radius * Math.cos(angle) - row.back]
}

function strip(rows: readonly (readonly (readonly [number, number, number])[])[]): Surface {
  const columns = rows[0]?.length ?? 0
  const index: number[] = []
  for (let row = 0; row + 1 < rows.length; row += 1) {
    for (let column = 0; column + 1 < columns; column += 1) {
      const vertex = row * columns + column
      const above = vertex + columns
      index.push(vertex, vertex + 1, above, above, vertex + 1, above + 1)
    }
  }
  return { positions: Float32Array.from(rows.flat(2)), index }
}

function wrap(rows: readonly CloakRow[], out = 0): Surface {
  return strip(
    rows.map((row) =>
      Array.from({ length: CLOAK_SEGMENTS + 1 }, (_, column) => rowPoint(row, column, out)),
    ),
  )
}

function between(low: CloakRow, high: CloakRow, share: number): CloakRow {
  const mix = (from: number, to: number) => from + (to - from) * share
  return {
    y: mix(low.y, high.y),
    radius: mix(low.radius, high.radius),
    gap: mix(low.gap, high.gap),
    back: mix(low.back, high.back),
    fold: mix(low.fold ?? 0, high.fold ?? 0),
  }
}

function hem(rows: readonly CloakRow[]): Surface {
  const [low, high] = rows
  if (!low || !high) {
    return strip([])
  }
  return wrap([low, between(low, high, HEM_WIDTH / (high.y - low.y))], TRIM_OUT)
}

function hoodTrim(side: 1 | -1): Surface {
  return strip(
    ROBE_ROWS.slice(HOOD_FROM, HOOD_TO + 1).map((row) =>
      Array.from({ length: ANGLE_STEP + 1 }, (_, step) => {
        const angle = row.gap - 0.02 + (step / ANGLE_STEP) * HOOD_TRIM
        const radius = row.radius + TRIM_OUT * (step === 1 ? 3 : 1)
        return [
          side * radius * Math.sin(angle),
          row.y,
          radius * Math.cos(angle) - row.back,
        ] as const
      }),
    ),
  )
}

export function cloakSurface(): Surface {
  return wrap(ROBE_ROWS)
}

function clothGeometry({ positions, index }: Surface): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function createCloakGeometry(palette: Palette): BufferGeometry {
  const cloth = new Color(1, 1, 1)
  const trim = new Color(mixedHex(palette, 'amber', 'mist', 0.45)).multiplyScalar(5)
  return mergePainted([
    { geometry: clothGeometry(cloakSurface()), color: cloth },
    { geometry: clothGeometry(wrap(MANTLE_ROWS)), color: cloth.clone().multiplyScalar(0.82) },
    ...[hem(ROBE_ROWS), hem(MANTLE_ROWS), hoodTrim(1), hoodTrim(-1)].map((surface) => ({
      geometry: clothGeometry(surface),
      color: trim,
    })),
    {
      geometry: new OctahedronGeometry(0.034, 0).scale(1, 1.2, 0.6).translate(0, 0.2, 0.222),
      color: trim.clone().multiplyScalar(1.6),
    },
    {
      geometry: new SphereGeometry(FACE_RADIUS, 8, 6).translate(0, FACE_HEIGHT, -0.01),
      color: new Color(palette.night).multiplyScalar(0.5),
    },
  ])
}
