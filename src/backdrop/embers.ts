export type EmberKind = 'blood' | 'moon'

export type EmberFocus = 'sharp' | 'soft' | 'bokeh'

export type Ember = {
  kind: EmberKind
  focus: EmberFocus
  warm: boolean
  x: number
  y: number
  depth: number
  size: number
  driftX: number
  riseSpeed: number
  sway: number
  swayRate: number
  phase: number
  spin: number
  angle: number
  flip: number
  flipRate: number
  alpha: number
}

export type Random = () => number

export const EMBER_MAX_STEP = 0.05
const AREA_PER_EMBER = 2800
const MIN_EMBERS = 24
const MAX_EMBERS = 130
const SIDE_SPREAD = 0.62
const TOP_FADE = 0.18
const BOKEH_SHARE = 0.08
const SOFT_SHARE = 0.37
const MIN_FLIP_WIDTH = 0.14

type FocusLook = {
  readonly depth: readonly [number, number]
  readonly size: readonly [number, number]
  readonly alpha: readonly [number, number]
}

const FOCUS_LOOKS: Readonly<Record<EmberFocus, FocusLook>> = {
  sharp: { depth: [0.3, 0.75], size: [1.4, 3.2], alpha: [0.7, 1] },
  soft: { depth: [0.8, 1.2], size: [3, 5], alpha: [0.5, 0.85] },
  bokeh: { depth: [1.4, 2], size: [7, 13], alpha: [0.25, 0.5] },
}

function between(random: Random, [low, high]: readonly [number, number]): number {
  return low + random() * (high - low)
}

function pickFocus(roll: number): EmberFocus {
  if (roll < BOKEH_SHARE) {
    return 'bokeh'
  }
  return roll < BOKEH_SHARE + SOFT_SHARE ? 'soft' : 'sharp'
}

export function emberCount(width: number, height: number): number {
  const wanted = Math.round((Math.max(width, 0) * Math.max(height, 0)) / AREA_PER_EMBER)
  return Math.min(MAX_EMBERS, Math.max(MIN_EMBERS, wanted))
}

export function spawnEmber(random: Random, width: number, height: number, scatter: boolean): Ember {
  const kind: EmberKind = random() < 0.5 ? 'blood' : 'moon'
  const offset = width * SIDE_SPREAD * random() ** 1.6
  const focus = pickFocus(random())
  const look = FOCUS_LOOKS[focus]
  const depth = between(random, look.depth)
  const size = between(random, look.size)
  return {
    kind,
    focus,
    warm: random() < 0.5,
    x: kind === 'blood' ? offset : width - offset,
    y: scatter ? random() * height : height + size * 4,
    depth,
    size,
    driftX: (random() - 0.35) * 10 * depth,
    riseSpeed: (5 + random() * 10) * depth,
    sway: (4 + random() * 14) * depth,
    swayRate: 0.08 + random() * 0.25,
    phase: random() * Math.PI * 2,
    spin: (random() - 0.5) * 1.2,
    angle: random() * Math.PI * 2,
    flip: random() * Math.PI * 2,
    flipRate: 0.6 + random() * 1.8,
    alpha: between(random, look.alpha),
  }
}

export function advanceEmber(ember: Ember, seconds: number): void {
  const step = Math.min(Math.max(seconds, 0), EMBER_MAX_STEP)
  ember.x += ember.driftX * step
  ember.y -= ember.riseSpeed * step
  ember.phase += ember.swayRate * Math.PI * 2 * step
  ember.angle += ember.spin * step
  ember.flip += ember.flipRate * step
}

export function emberOffsetX(ember: Ember): number {
  return Math.sin(ember.phase) * ember.sway + Math.sin(ember.phase * 0.43 + 1.7) * ember.sway * 0.5
}

export function emberFlipWidth(ember: Ember): number {
  return Math.max(MIN_FLIP_WIDTH, Math.abs(Math.cos(ember.flip)))
}

export function isEmberGone(ember: Ember, width: number): boolean {
  const margin = ember.size * 4 + ember.sway * 1.5
  return ember.y < -margin || ember.x < -margin || ember.x > width + margin
}

export function emberOpacity(ember: Ember, height: number): number {
  const band = height * TOP_FADE
  const top = band > 0 ? Math.min(Math.max(ember.y / band, 0), 1) : 1
  const glint = 0.7 + 0.3 * Math.abs(Math.cos(ember.flip))
  return ember.alpha * top * glint
}

export function fitEmbers(embers: readonly Ember[], count: number, spawn: () => Ember): Ember[] {
  const kept = embers.slice(0, count)
  while (kept.length < count) {
    kept.push(spawn())
  }
  return kept
}
