import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { useRoom } from '../store/room-store'
import { Campfire } from './Campfire'
import { Daylight } from './Daylight'
import { Effects } from './Effects'
import { Gathering } from './Gathering'
import { GateGuards } from './GateGuards'
import { Ground } from './Ground'
import { Livestock } from './Livestock'
import { Undergrowth } from './Undergrowth'
import { Mist } from './Mist'
import { MountainRange } from './MountainRange'
import { documentPalette } from './palette'
import { PortraitBooth } from './PortraitBooth'
import { Village } from './Village'
import { preloadVillageModels } from './village-models'
import { VillageWall } from './VillageWall'
import { Wanderers } from './Wanderers'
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
        <Ground palette={palette} />
        <MountainRange palette={palette} />
        <VillageWall palette={palette} />
        <Livestock palette={palette} />
        <Campfire palette={palette} />
        <Mist palette={palette} />
        <Undergrowth palette={palette} />
        <Suspense fallback={null}>
          <Village palette={palette} />
        </Suspense>
        <Suspense fallback={null}>
          <Wanderers palette={palette} />
          <GateGuards palette={palette} />
        </Suspense>
        <Gathering palette={palette} />
        <PortraitBooth palette={palette} />
        <Effects palette={palette} />
      </Canvas>
    </div>
  )
}
