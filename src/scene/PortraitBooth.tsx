import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import type { Palette } from './palette'
import { createPortraitStudio } from './portrait-studio'

export function PortraitBooth({ palette }: { palette: Palette }) {
  const studio = useMemo(() => createPortraitStudio(palette), [palette])
  useEffect(() => () => studio.dispose(), [studio])
  useFrame(({ gl }) => studio.shootNext(gl))
  return null
}
