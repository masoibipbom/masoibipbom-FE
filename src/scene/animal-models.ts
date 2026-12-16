import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
} from 'three'
import type { Species } from './herd'
import type { Palette } from './palette'
import { mergePainted, type PaintedPart } from './vertex-paint'

type Vec3 = readonly [number, number, number]

export type AnimalModel = {
  readonly body: BufferGeometry
  readonly head: BufferGeometry
  readonly neck: Vec3
  readonly nodAngle: number
}

const COAT = new Color(1, 1, 1)

type Tones = {
  readonly dark: Color
  readonly horn: Color
  readonly nose: Color
  readonly comb: Color
}

function block(size: Vec3, at: Vec3, color: Color, pitch = 0): PaintedPart {
  return { geometry: new BoxGeometry(...size).rotateX(pitch).translate(...at), color }
}

function barrel(
  front: number,
  back: number,
  length: number,
  at: Vec3,
  color: Color,
  flatten = 1,
): PaintedPart {
  return {
    geometry: new CylinderGeometry(front, back, length, 8)
      .rotateX(Math.PI / 2)
      .scale(flatten, 1, 1)
      .translate(...at),
    color,
  }
}

function patch(
  radius: number,
  length: number,
  at: Vec3,
  start: number,
  reach: number,
): BufferGeometry {
  return new CylinderGeometry(radius, radius, length, 4, 1, true, start, reach)
    .rotateX(Math.PI / 2)
    .translate(...at)
}

function legs(width: number, gap: number, length: number, hoof: Color): PaintedPart[] {
  return [-1, 1].flatMap((side) =>
    [-1, 1].flatMap((end) => [
      {
        geometry: new CylinderGeometry(width, width * 0.75, length, 5).translate(
          side * width * 2.1,
          length / 2,
          end * gap,
        ),
        color: COAT,
      },
      block([width * 1.9, 0.08, width * 2.1], [side * width * 2.1, 0.04, end * gap], hoof),
    ]),
  )
}

function cow({ dark, horn, nose }: Tones): AnimalModel {
  return {
    neck: [0, 0.82, 0.5],
    nodAngle: 0.95,
    body: mergePainted([
      barrel(0.29, 0.32, 1.15, [0, 0.72, 0], COAT, 0.95),
      ...legs(0.085, 0.4, 0.5, dark),
      { geometry: patch(0.335, 0.42, [0, 0.72, -0.24], 0.3, 1.7), color: dark },
      { geometry: patch(0.325, 0.3, [0, 0.72, 0.28], 3.2, 1.6), color: dark },
      { geometry: patch(0.335, 0.26, [0, 0.72, -0.05], 4.4, 1.1), color: dark },
      block([0.16, 0.1, 0.2], [0, 0.4, -0.25], nose),
      block([0.035, 0.5, 0.035], [0, 0.6, -0.61], COAT, 0.12),
      block([0.07, 0.13, 0.07], [0, 0.32, -0.64], dark),
    ]),
    head: mergePainted([
      barrel(0.13, 0.2, 0.34, [0, 0.03, 0.1], COAT),
      block([0.24, 0.26, 0.34], [0, 0.08, 0.36], COAT),
      block([0.21, 0.16, 0.14], [0, 0.02, 0.57], nose),
      block([0.05, 0.14, 0.2], [0.1, 0.12, 0.4], dark),
      ...[-1, 1].flatMap((side) => [
        block([0.16, 0.07, 0.04], [side * 0.19, 0.15, 0.27], dark),
        {
          geometry: new ConeGeometry(0.032, 0.15, 5)
            .rotateZ(-side * 0.6)
            .translate(side * 0.11, 0.27, 0.28),
          color: horn,
        },
      ]),
    ]),
  }
}

function horse({ dark, nose }: Tones): AnimalModel {
  return {
    neck: [0, 1.06, 0.46],
    nodAngle: 1.45,
    body: mergePainted([
      barrel(0.25, 0.27, 1.1, [0, 0.95, 0], COAT, 0.9),
      ...legs(0.07, 0.42, 0.78, dark),
      block([0.09, 0.62, 0.1], [0, 0.82, -0.63], dark, 0.22),
    ]),
    head: mergePainted([
      {
        geometry: new CylinderGeometry(0.1, 0.18, 0.62, 6).rotateX(0.6).translate(0, 0.2, 0.12),
        color: COAT,
      },
      block([0.17, 0.2, 0.28], [0, 0.48, 0.34], COAT, 0.45),
      block([0.14, 0.15, 0.22], [0, 0.38, 0.54], COAT, 0.45),
      block([0.13, 0.12, 0.07], [0, 0.33, 0.65], nose, 0.45),
      block([0.05, 0.62, 0.12], [0, 0.3, 0.02], dark, 0.6),
      block([0.06, 0.1, 0.16], [0, 0.6, 0.32], dark, 0.45),
      ...[-1, 1].map((side) => ({
        geometry: new ConeGeometry(0.035, 0.13, 4).translate(side * 0.06, 0.63, 0.25),
        color: COAT,
      })),
    ]),
  }
}

function chicken({ dark, horn, comb }: Tones): AnimalModel {
  return {
    neck: [0, 0.27, 0.09],
    nodAngle: 1.3,
    body: mergePainted([
      {
        geometry: new IcosahedronGeometry(0.14, 1).scale(0.85, 0.9, 1.15).translate(0, 0.22, 0),
        color: COAT,
      },
      {
        geometry: new ConeGeometry(0.09, 0.2, 4).rotateX(-0.7).translate(0, 0.33, -0.16),
        color: dark,
      },
      ...[-1, 1].flatMap((side) => [
        block([0.03, 0.1, 0.16], [side * 0.12, 0.23, -0.01], COAT, -0.15),
        block([0.018, 0.11, 0.018], [side * 0.05, 0.055, 0], horn),
        block([0.05, 0.012, 0.08], [side * 0.05, 0.008, 0.02], horn),
      ]),
    ]),
    head: mergePainted([
      {
        geometry: new CylinderGeometry(0.045, 0.085, 0.17, 6)
          .rotateX(0.25)
          .translate(0, 0.05, 0.02),
        color: COAT,
      },
      { geometry: new IcosahedronGeometry(0.062, 0).translate(0, 0.15, 0.05), color: COAT },
      {
        geometry: new ConeGeometry(0.022, 0.07, 4).rotateX(Math.PI / 2).translate(0, 0.145, 0.13),
        color: horn,
      },
      block([0.018, 0.05, 0.08], [0, 0.22, 0.05], comb),
      block([0.018, 0.04, 0.025], [0, 0.095, 0.1], comb),
    ]),
  }
}

export function createAnimalModel(species: Species, palette: Palette): AnimalModel {
  const tone = (from: keyof Palette, to: keyof Palette, share: number) =>
    new Color(palette[from]).lerp(new Color(palette[to]), share)
  const tones: Tones = {
    dark: tone('stone-dark', 'wood', 0.25),
    horn: tone('amber', 'sunrise', 0.4),
    nose: tone('dawn', 'wood', 0.3),
    comb: tone('amber', 'wood', 0.35),
  }
  switch (species) {
    case 'cow':
      return cow({ ...tones, horn: tone('mist', 'sunrise', 0.4) })
    case 'horse':
      return horse({ ...tones, nose: tone('stone-dark', 'mist', 0.3) })
    case 'chicken':
      return chicken(tones)
  }
}
