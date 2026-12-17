import { Color } from 'three'
import type { DayPeriod } from './day-cycle'
import type { Palette } from './palette'
import type { VictoryMood } from './victory-mood'

export type Look = {
  readonly sky: Color
  readonly upper: Color
  readonly ground: Color
  readonly sun: Color
  hemisphere: number
  sunIntensity: number
  nightness: number
}

function look(
  sky: Color,
  upper: Color,
  ground: Color,
  sun: Color,
  hemisphere: number,
  sunIntensity: number,
  nightness: number,
): Look {
  return { sky, upper, ground, sun, hemisphere, sunIntensity, nightness }
}

export function emptyLook(): Look {
  return look(new Color(), new Color(), new Color(), new Color(), 0, 0, 0)
}

export function mixLook(out: Look, a: Look, b: Look, t: number): Look {
  out.sky.lerpColors(a.sky, b.sky, t)
  out.upper.lerpColors(a.upper, b.upper, t)
  out.ground.lerpColors(a.ground, b.ground, t)
  out.sun.lerpColors(a.sun, b.sun, t)
  out.hemisphere = a.hemisphere + (b.hemisphere - a.hemisphere) * t
  out.sunIntensity = a.sunIntensity + (b.sunIntensity - a.sunIntensity) * t
  out.nightness = a.nightness + (b.nightness - a.nightness) * t
  return out
}

export function dayLooks(palette: Palette): Record<DayPeriod, Look> {
  const c = (key: keyof Palette) => new Color(palette[key])
  return {
    morning: look(
      c('mist').lerp(c('sunrise'), 0.5),
      c('moonlight').lerp(c('sunrise'), 0.15),
      c('wood').lerp(c('night-mid'), 0.25),
      c('sunrise').lerp(c('moonlight'), 0.25),
      1.8,
      5.4,
      0,
    ),
    afternoon: look(
      c('mist').lerp(c('sunrise'), 0.65).lerp(c('amber'), 0.12),
      c('moonlight').lerp(c('sunrise'), 0.35),
      c('wood').lerp(c('night-mid'), 0.25),
      c('sunrise').lerp(c('amber'), 0.25),
      1.5,
      5.4,
      0,
    ),
    evening: look(
      c('night-mid').lerp(c('amber'), 0.35),
      c('amber'),
      c('night').lerp(c('wood'), 0.4),
      c('amber'),
      1.35,
      0.9,
      0.6,
    ),
    late_night: look(
      c('night').lerp(c('night-mid'), 0.35).lerp(c('mist'), 0.04),
      c('night-mid').lerp(c('moonlight'), 0.35),
      c('night').lerp(c('night-mid'), 0.3),
      c('moonlight'),
      1.5,
      1.4,
      1,
    ),
  }
}

export function victoryLooks(palette: Palette): Record<VictoryMood, Look> {
  const c = (key: keyof Palette) => new Color(palette[key])
  return {
    village: look(
      c('sunrise').lerp(c('mist'), 0.22),
      c('moonlight').lerp(c('sunrise'), 0.5),
      c('wood').lerp(c('amber'), 0.12),
      c('sunrise'),
      1.9,
      6.2,
      0,
    ),
    werewolves: look(
      c('night').lerp(c('wolf'), 0.42),
      c('wolf').lerp(c('night-mid'), 0.35),
      c('night').lerp(c('wolf'), 0.3),
      c('wolf').lerp(c('dawn'), 0.35),
      1.9,
      2.6,
      1,
    ),
    lovers: look(
      c('dawn').lerp(c('lovers'), 0.45).lerp(c('night-mid'), 0.35),
      c('lovers').lerp(c('moonlight'), 0.45),
      c('wood').lerp(c('night-mid'), 0.4),
      c('dawn').lerp(c('lovers'), 0.3),
      1.6,
      3.8,
      0.4,
    ),
    fool: look(
      c('amber').lerp(c('night-mid'), 0.3),
      c('sunrise').lerp(c('night-mid'), 0.25),
      c('wood').lerp(c('night-mid'), 0.35),
      c('amber').lerp(c('sunrise'), 0.4),
      1.5,
      4.6,
      0.3,
    ),
    piper: look(
      c('night-mid').lerp(c('night'), 0.25),
      c('night-mid').lerp(c('moonlight'), 0.5),
      c('night').lerp(c('night-mid'), 0.5),
      c('moonlight'),
      1.8,
      2.8,
      1,
    ),
    headhunter: look(
      c('night-mid').lerp(c('mist'), 0.25),
      c('mist').lerp(c('night-mid'), 0.35),
      c('night').lerp(c('wood'), 0.5),
      c('amber').lerp(c('moonlight'), 0.35),
      1.5,
      2.2,
      0.8,
    ),
    none: look(
      c('mist').lerp(c('stone'), 0.35),
      c('mist').lerp(c('moonlight'), 0.35),
      c('stone-dark'),
      c('mist'),
      1.7,
      1,
      0.35,
    ),
  }
}
