import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import type { Prop } from './layout'
import { batchPlacements, forestPlacements, villagePlacements } from './model-instances'

function prop(kind: Prop['kind'], extra: Partial<Prop> = {}): Prop {
  return { kind, variant: 0, x: 0, z: 0, rotation: 0, scale: 1, ...extra }
}

function origin(matrix: { elements: number[] }): Vector3 {
  return new Vector3(matrix.elements[12], matrix.elements[13], matrix.elements[14])
}

describe('villagePlacements', () => {
  it('mỗi nhà thành 5 mảnh: 4 tường và mái nâng lên 1', () => {
    const pieces = villagePlacements([prop('house', { x: 4, z: -2, scale: 2 })])
    expect(pieces).toHaveLength(5)
    expect(pieces.filter((piece) => piece.pack === 'town-wall')).toHaveLength(4)
    const roof = pieces.find((piece) => piece.url.includes('roof'))
    expect(roof && origin(roof.matrix).toArray()).toEqual([4, 2, -2])
  })

  it('bỏ giếng vì giếng có component riêng', () => {
    expect(villagePlacements([prop('well')])).toEqual([])
  })

  it('đèn lồng không xoay', () => {
    const [lantern] = villagePlacements([prop('lantern', { rotation: 1.2 })])
    expect(lantern?.matrix.elements[0]).toBeCloseTo(1)
  })
})

describe('batchPlacements', () => {
  it('gom cùng model, cùng kiểu tô và cùng đổ bóng vào một lô', () => {
    const batches = batchPlacements([
      ...villagePlacements([prop('house'), prop('house', { x: 5 })]),
      ...forestPlacements([
        { model: 'tree', x: 0, y: 0, z: 0, rotation: 0, scale: 1, castShadow: true },
        { model: 'tree', x: 1, y: 0, z: 0, rotation: 0, scale: 1, castShadow: false },
        { model: 'tree', x: 2, y: 0, z: 0, rotation: 0, scale: 1, castShadow: true },
      ]),
    ])
    const door = batches.find((batch) => batch.url.endsWith('wall-wood-door.glb'))
    expect(door?.matrices).toHaveLength(2)
    const trees = batches.filter((batch) => batch.url.endsWith('forest/tree.glb'))
    expect(trees.map((batch) => batch.matrices.length).sort()).toEqual([1, 2])
  })
})
