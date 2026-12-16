import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group, type Mesh } from 'three'
import type { Palette } from './palette'
import { skyState } from './sky-state'
import { createTorchKit, flicker, shinePools, type TorchKit, torchShare } from './torch'
import { GATE_TORCHES } from './village-wall'

const TORCH_LEAN = 0.28
const TORCH_SCALE = 4
const GROUND_GLOW_Y = 0.04
const GROUND_GLOW_Z = 1.9
const GROUND_GLOW_SCALE = 2.1
const GLOW_OPACITY = 0.5
const FLICKER_GAP = 5

type GateLights = { readonly root: Group; readonly flames: readonly Mesh[] }

function createLights(kit: TorchKit): GateLights {
  const root = new Group()
  const flames = GATE_TORCHES.map(({ x, y, z }) => {
    const { torch, flame } = kit.createTorch()
    torch.position.set(x, y, z)
    torch.rotation.x = TORCH_LEAN
    torch.scale.setScalar(TORCH_SCALE)
    const ground = kit.createPool()
    ground.position.set(x * 0.7, GROUND_GLOW_Y, GROUND_GLOW_Z)
    ground.scale.setScalar(GROUND_GLOW_SCALE)
    root.add(torch, ground)
    return flame
  })
  return { root, flames }
}

function burn({ flames }: GateLights, share: number, time: number): void {
  flames.forEach((flame, index) => {
    flame.visible = share > 0
    flame.scale.set(share, share * flicker(time + index * FLICKER_GAP), share)
  })
}

export function GateTorches({ palette }: { palette: Palette }) {
  const kit = useMemo(() => createTorchKit(palette), [palette])
  const lights = useMemo(() => createLights(kit), [kit])
  const elapsed = useRef(0)
  useEffect(() => () => kit.dispose(), [kit])
  useFrame((_, delta) => {
    elapsed.current += delta
    const share = torchShare(skyState.nightness)
    burn(lights, share, elapsed.current)
    shinePools(kit, GLOW_OPACITY * share * (0.85 + 0.15 * flicker(elapsed.current)))
  })
  return <primitive object={lights.root} />
}
