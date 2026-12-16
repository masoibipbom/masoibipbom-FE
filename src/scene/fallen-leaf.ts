import { BufferGeometry, Float32BufferAttribute } from 'three'

const HALF_LENGTH = 0.085
const HALF_WIDTH = 0.04
const CURL = 0.022

export function createLeafGeometry(): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      [
        -HALF_LENGTH,
        0,
        0,
        0,
        CURL,
        HALF_WIDTH,
        HALF_LENGTH,
        CURL / 2,
        0,
        -HALF_LENGTH,
        0,
        0,
        HALF_LENGTH,
        CURL / 2,
        0,
        0,
        CURL,
        -HALF_WIDTH,
      ],
      3,
    ),
  )
  geometry.computeVertexNormals()
  return geometry
}
