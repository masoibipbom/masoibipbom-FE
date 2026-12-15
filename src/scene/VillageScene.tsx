import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { useRoom } from '../store/room-store'
import { Campfire } from './Campfire'
import { Daylight } from './Daylight'
import { Effects } from './Effects'
import { Gathering } from './Gathering'
import { Undergrowth } from './Undergrowth'
import { documentPalette } from './palette'
import { Village } from './Village'
import { preloadVillageModels } from './village-models'
import styles from './VillageScene.module.css'

preloadVillageModels()

const MAX_PIXEL_RATIO = 2

export function VillageScene() {
  const [palette] = useState(documentPalette)
  const playingCutscene = useRoom((state) => state.cutscenes.length > 0)
  return (
    <div className={styles.stage} aria-hidden="true">
      <Canvas
        frameloop={playingCutscene ? 'never' : 'always'}
        dpr={[1, MAX_PIXEL_RATIO]}
        shadows="percentage"
        camera={{ fov: 50, near: 0.1, far: 120, position: [0, 9, 14] }}
      >
        <Daylight palette={palette} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[60, 48]} />
          <meshStandardMaterial color={palette.wood} />
        </mesh>
        <Campfire palette={palette} />
        <Undergrowth palette={palette} />
        <Suspense fallback={null}>
          <Village palette={palette} />
        </Suspense>
        <Gathering />
        <Effects />
      </Canvas>
    </div>
  )
}
