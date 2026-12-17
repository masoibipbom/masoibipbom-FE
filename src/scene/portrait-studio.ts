import {
  type AnimationClip,
  AnimationMixer,
  Color,
  DirectionalLight,
  HemisphereLight,
  type Material,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  Scene,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { CharacterModel } from './characters'
import type { Palette } from './palette'
import { portraitStore, uprightPixels } from './portraits'

export const PORTRAIT_SIZE = 144
const SAMPLES = 4
const POSE = 'idle'

type Sitting = {
  readonly scene: Object3D
  readonly clips: readonly AnimationClip[]
}

const waiting = new Map<CharacterModel, Sitting>()

export function requestPortrait(
  model: CharacterModel,
  scene: Object3D,
  clips: readonly AnimationClip[],
): void {
  if (portraitStore.getState()[model] === undefined) {
    waiting.set(model, { scene, clips })
  }
}

function portraitMaterial(source: Material | Material[] | undefined): MeshLambertMaterial {
  const first = Array.isArray(source) ? source[0] : source
  const material = new MeshLambertMaterial()
  if (first instanceof MeshStandardMaterial) {
    material.map = first.map
    material.color.copy(first.color)
  }
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <colorspace_fragment>',
      'gl_FragColor = sRGBTransferOETF(gl_FragColor);',
    )
  }
  material.customProgramCacheKey = () => 'portrait'
  return material
}

function encode(pixels: Uint8Array): string | null {
  const canvas = document.createElement('canvas')
  canvas.width = PORTRAIT_SIZE
  canvas.height = PORTRAIT_SIZE
  const context = canvas.getContext('2d')
  if (!context) {
    return null
  }
  const image = new ImageData(uprightPixels(pixels, PORTRAIT_SIZE), PORTRAIT_SIZE, PORTRAIT_SIZE)
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

export type PortraitStudio = {
  shootNext(renderer: WebGLRenderer): void
  dispose(): void
}

export function createPortraitStudio(palette: Palette): PortraitStudio {
  const stage = new Scene()
  const warm = new Color(palette.moonlight).lerp(new Color(palette.sunrise), 0.4)
  const key = new DirectionalLight(warm, 2.2)
  key.position.set(-1.2, 1.6, 2.4)
  const rim = new DirectionalLight(new Color(palette.moonlight), 1.4)
  rim.position.set(1.8, 1.2, -1.4)
  stage.add(new HemisphereLight(palette.moonlight, palette.wood, 1.7), key, rim)
  const camera = new PerspectiveCamera(20, 1, 0.1, 10)
  camera.position.set(0.42, 0.66, 1.72)
  camera.lookAt(0, 0.52, 0)
  const target = new WebGLRenderTarget(PORTRAIT_SIZE, PORTRAIT_SIZE, { samples: SAMPLES })
  const background = new Color()

  function shoot(renderer: WebGLRenderer, { scene, clips }: Sitting): string | null {
    const root = cloneSkinned(scene)
    const materials: Material[] = []
    root.traverse((object) => {
      if (object instanceof Mesh) {
        const material = portraitMaterial(object.material)
        object.material = material
        object.frustumCulled = false
        materials.push(material)
      }
    })
    const mixer = new AnimationMixer(root)
    const clip = clips.find(({ name }) => name === POSE)
    if (clip) {
      mixer.clipAction(clip).play()
      mixer.setTime(0)
    }
    stage.add(root)

    const previous = renderer.getRenderTarget()
    const autoClear = renderer.autoClear
    const alpha = renderer.getClearAlpha()
    renderer.getClearColor(background)
    renderer.autoClear = true
    renderer.setClearColor(0, 0)
    renderer.setRenderTarget(target)
    renderer.render(stage, camera)
    const pixels = new Uint8Array(PORTRAIT_SIZE * PORTRAIT_SIZE * 4)
    renderer.readRenderTargetPixels(target, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE, pixels)
    renderer.setRenderTarget(previous)
    renderer.setClearColor(background, alpha)
    renderer.autoClear = autoClear

    stage.remove(root)
    mixer.stopAllAction()
    mixer.uncacheRoot(root)
    for (const material of materials) {
      material.dispose()
    }
    return encode(pixels)
  }

  return {
    shootNext(renderer) {
      const next = waiting.entries().next()
      if (next.done) {
        return
      }
      const [model, sitting] = next.value
      waiting.delete(model)
      const image = shoot(renderer, sitting)
      if (image !== null) {
        portraitStore.setState({ [model]: image })
      }
    },
    dispose() {
      target.dispose()
    },
  }
}
