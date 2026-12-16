import { WANDERERS } from './wander-route'
import { createTorchGlow } from './torch-glow'

const OUT_OF_SIGHT = -50

export const walkerGlow = createTorchGlow(
  WANDERERS.map(() => [0, OUT_OF_SIGHT, 0] as const),
  { reach: 3.6, falloff: 0.8, strength: 4 },
)
