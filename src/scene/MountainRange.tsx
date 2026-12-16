import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, Fog, type MeshStandardMaterial } from 'three'
import { mountainClarity, mountainMesh, mountains, type Rgb } from './mountains'
import type { Palette, PaletteKey } from './palette'

function rangeGeometry(palette: Palette): BufferGeometry {
  const tone = (from: PaletteKey, to: PaletteKey, share: number): Rgb => {
    const { r, g, b } = new Color(palette[from]).lerp(new Color(palette[to]), share)
    return [r, g, b]
  }
  const { positions, colors } = mountainMesh(mountains(), {
    foot: tone('stone-dark', 'moss-deep', 0.5),
    rock: tone('stone-dark', 'stone', 0.7),
    peak: tone('mist', 'moonlight', 0.5),
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 4))
  geometry.computeVertexNormals()
  return geometry
}

export function MountainRange({ palette }: { palette: Palette }) {
  const geometry = useMemo(() => rangeGeometry(palette), [palette])
  useEffect(() => () => geometry.dispose(), [geometry])
  const material = useRef<MeshStandardMaterial>(null)

  useFrame(({ scene }) => {
    if (material.current && scene.fog instanceof Fog) {
      material.current.opacity = mountainClarity(scene.fog.far)
    }
  })

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial ref={material} vertexColors transparent flatShading fog={false} />
    </mesh>
  )
}
