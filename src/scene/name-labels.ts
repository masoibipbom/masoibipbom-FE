import { type Camera, Vector3 } from 'three'
import { type LabelBox, labelScale, spreadLabels } from './label-spread'

export type NameLabel = {
  readonly element: HTMLElement
  readonly anchor: Vector3
}

const labels = new Set<NameLabel>()
const projected = new Vector3()

export function trackLabel(label: NameLabel): () => void {
  labels.add(label)
  return () => {
    labels.delete(label)
  }
}

function measured(
  { element, anchor }: NameLabel,
  camera: Camera,
  size: { readonly width: number; readonly height: number },
  scale: number,
): LabelBox | null {
  projected.copy(anchor).project(camera)
  if (projected.z > 1) {
    return null
  }
  const role = element.querySelector<HTMLElement>('[data-role]')
  const tall = element.offsetHeight + (role?.offsetHeight ?? 0)
  return {
    x: ((projected.x + 1) / 2) * size.width,
    y: ((1 - projected.y) / 2) * size.height + ((role?.offsetHeight ?? 0) / 2) * scale,
    width: Math.max(element.offsetWidth, role?.offsetWidth ?? 0) * scale,
    height: tall * scale,
  }
}

export function arrangeLabels(
  camera: Camera,
  size: { readonly width: number; readonly height: number },
  zoom: number,
): void {
  const scale = labelScale(zoom)
  const seen = [...labels].flatMap((label) => {
    const box = measured(label, camera, size, scale)
    return box === null ? [] : [{ element: label.element, box }]
  })
  const shifts = spreadLabels(seen.map(({ box }) => box))
  seen.forEach(({ element }, index) => {
    const shift = shifts[index]
    if (shift) {
      element.style.translate = `${shift.x.toFixed(1)}px ${shift.y.toFixed(1)}px`
      element.style.scale = scale.toFixed(3)
    }
  })
}
