import { Stars } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { Campfire } from './Campfire'
import { Gathering } from './Gathering'
import { documentPalette } from './palette'
import { Village } from './Village'
import { preloadVillageModels } from './village-models'
import styles from './VillageScene.module.css'

preloadVillageModels()

const MAX_PIXEL_RATIO = 2

export function VillageScene() {
  const [palette] = useState(documentPalette)
  return (
    <div className={styles.stage} aria-hidden="true">
      <Canvas
        dpr={[1, MAX_PIXEL_RATIO]}
        camera={{ fov: 50, near: 0.1, far: 120, position: [0, 9, 14] }}
      >
        <color attach="background" args={[palette.night]} />
        <fog attach="fog" args={[palette.night, 16, 40]} />
        <hemisphereLight args={[palette['night-mid'], palette.night, 1.2]} />
        <directionalLight position={[-6, 12, -4]} intensity={0.6} color={palette.moonlight} />
        <Stars radius={70} depth={25} count={1200} factor={3} fade speed={0.4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[60, 48]} />
          <meshStandardMaterial color={palette.wood} />
        </mesh>
        <Campfire palette={palette} />
        <Suspense fallback={null}>
          <Village />
        </Suspense>
        <Gathering />
      </Canvas>
    </div>
  )
}
