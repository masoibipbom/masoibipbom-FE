import { QuadraticBezierLine } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import { type Mesh, QuadraticBezierCurve3, Vector3 } from 'three'
import type { FilmLink, FilmLinkKind } from '../film/build-film'
import type { Placement } from './layout'
import { type PaletteKey, documentPalette } from './palette'

const LINK_COLORS: Readonly<Record<FilmLinkKind, PaletteKey>> = {
  lovers: 'lovers',
  guard: 'daylight',
  trap: 'moss',
  bite: 'wolf',
  save: 'moss',
  poison: 'amber',
  seer: 'moonlight',
  detective: 'moonlight',
  charm: 'sunrise',
  suspect: 'dawn',
  vote: 'sunrise',
  shot: 'wolf',
  contract: 'amber',
  hex: 'wolf',
  holy_water: 'daylight',
}

const LINK_HEIGHT = 0.75
const LINK_WIDTH = 3
const DOT_RADIUS = 0.09
const DOT_SECS = 1.1

function linkCurve(from: Placement, to: Placement): QuadraticBezierCurve3 {
  const start = new Vector3(from.x, LINK_HEIGHT, from.z)
  const end = new Vector3(to.x, LINK_HEIGHT, to.z)
  const middle = start.clone().lerp(end, 0.5)
  middle.y += 0.6 + start.distanceTo(end) * 0.3
  return new QuadraticBezierCurve3(start, middle, end)
}

type LinkProps = {
  readonly from: Placement
  readonly to: Placement
  readonly color: string
}

function Link({ from, to, color }: LinkProps) {
  const dot = useRef<Mesh>(null)
  const clock = useRef(0)
  const curve = useMemo(() => linkCurve(from, to), [from, to])

  useFrame((_, delta) => {
    clock.current = (clock.current + delta / DOT_SECS) % 1
    if (dot.current) {
      curve.getPoint(clock.current, dot.current.position)
    }
  })

  return (
    <>
      <QuadraticBezierLine
        start={curve.v0}
        mid={curve.v1}
        end={curve.v2}
        color={color}
        lineWidth={LINK_WIDTH}
        transparent
        opacity={0.85}
        fog={false}
      />
      <mesh ref={dot} position={curve.v0}>
        <sphereGeometry args={[DOT_RADIUS, 12, 8]} />
        <meshBasicMaterial color={color} fog={false} />
      </mesh>
    </>
  )
}

type FilmLinksProps = {
  readonly links: readonly FilmLink[]
  readonly places: ReadonlyMap<string, Placement>
}

export function FilmLinks({ links, places }: FilmLinksProps) {
  const [palette] = useState(documentPalette)
  return links.map(({ from, to, kind }) => {
    const start = places.get(from)
    const end = places.get(to)
    return start && end ? (
      <Link
        key={`${kind}-${from}-${to}`}
        from={start}
        to={end}
        color={palette[LINK_COLORS[kind]]}
      />
    ) : null
  })
}
