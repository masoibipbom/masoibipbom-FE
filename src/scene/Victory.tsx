import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { stepDaylight } from './day-cycle'
import type { Placement } from './layout'
import type { Palette } from './palette'
import { createVictoryDrift } from './victory-drift'
import { useVictoryMood } from './victory-mood'
import { createWinnerGlow } from './winner-glow'

type VictoryProps = {
  readonly palette: Palette
  readonly winners: readonly Placement[]
}

export function Victory({ palette, winners }: VictoryProps) {
  const mood = useVictoryMood()
  const drift = useMemo(() => createVictoryDrift(palette), [palette])
  const glow = useMemo(() => createWinnerGlow(palette), [palette])
  const share = useRef(0)

  useEffect(() => () => drift.dispose(), [drift])
  useEffect(() => () => glow.dispose(), [glow])
  useEffect(() => {
    if (mood !== null) {
      drift.dress(mood)
      glow.place(winners)
    }
  }, [drift, glow, mood, winners])

  useFrame(({ camera, clock, gl }, delta) => {
    share.current = stepDaylight(share.current, mood === null ? 0 : 1, delta)
    const pixelsPerUnit = (gl.domElement.height / 2) * (camera.projectionMatrix.elements[5] ?? 1)
    drift.blow(clock.elapsedTime, share.current, pixelsPerUnit)
    glow.shine(clock.elapsedTime, share.current)
  })

  return (
    <>
      <primitive object={drift.root} />
      <primitive object={glow.root} />
    </>
  )
}
