import { useGLTF } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { useRoom } from '../store/room-store'
import { Campfire } from './Campfire'
import { Daylight } from './Daylight'
import { Effects } from './Effects'
import { Gathering } from './Gathering'
import { useQualityProfile } from './graphics-quality'
import { GateGuards } from './GateGuards'
import { Ground } from './Ground'
import { Livestock } from './Livestock'
import { Undergrowth } from './Undergrowth'
import { Mist } from './Mist'
import { MountainRange } from './MountainRange'
import { documentPalette } from './palette'
import { PortraitBooth } from './PortraitBooth'
import { Village } from './Village'
import { FOREST_MODELS, forestModelUrl, VILLAGE_MODELS, villageModelUrl } from './village-models'
import { VillageWall } from './VillageWall'
import { Wanderers } from './Wanderers'
import styles from './VillageScene.module.css'

for (const name of VILLAGE_MODELS) {
  useGLTF.preload(villageModelUrl(name), false, false)
}
for (const name of FOREST_MODELS) {
  useGLTF.preload(forestModelUrl(name), false, false)
}

export function VillageScene() {
  const [palette] = useState(documentPalette)
  const { maxPixelRatio, postEffects } = useQualityProfile()
  const playingCutscene = useRoom((state) => state.cutscenes.length > 0)
  return (
    <div className={styles.stage} aria-hidden="true">
      <Canvas
        frameloop={playingCutscene ? 'never' : 'always'}
        dpr={[1, maxPixelRatio]}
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
        {postEffects && <Effects palette={palette} />}
      </Canvas>
    </div>
  )
}
