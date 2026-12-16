import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const root = new URL('../', import.meta.url)
const tokens = readFileSync(new URL('src/styles/tokens.css', root), 'utf8')

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = (from, to, value) => {
  const share = clamp((value - from) / (to - from))
  return share * share * (3 - 2 * share)
}

function token(name) {
  const hex = tokens.match(new RegExp(`--color-${name}:\\s*#([0-9a-f]{6})`, 'i'))?.[1]
  if (!hex) {
    throw new Error(`Không thấy --color-${name} trong tokens.css`)
  }
  return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16))
}

const mix = (from, to, share) => from.map((value, at) => value + (to[at] - value) * share)

function randomFrom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function tiledNoise(seed, columns, rows) {
  const random = randomFrom(seed)
  const grid = Float32Array.from({ length: columns * rows }, random)
  const at = (column, row) =>
    grid[(((row % rows) + rows) % rows) * columns + (((column % columns) + columns) % columns)]
  return (u, v) => {
    const x = u * columns
    const y = v * rows
    const column = Math.floor(x)
    const row = Math.floor(y)
    const shareX = smooth(0, 1, x - column)
    const shareY = smooth(0, 1, y - row)
    const top = at(column, row) * (1 - shareX) + at(column + 1, row) * shareX
    const bottom = at(column, row + 1) * (1 - shareX) + at(column + 1, row + 1) * shareX
    return top * (1 - shareY) + bottom * shareY
  }
}

const CRC = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  }
  return value >>> 0
})

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  let crc = 0xffffffff
  for (const byte of body) {
    crc = CRC[(crc ^ byte) & 255] ^ (crc >>> 8)
  }
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4)
  return out
}

function save(name, width, height, colorType, stride, rows, extra = []) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = colorType
  const raw = Buffer.alloc((stride + 1) * height)
  for (let row = 0; row < height; row += 1) {
    Buffer.from(rows.buffer, rows.byteOffset + row * stride, stride).copy(
      raw,
      row * (stride + 1) + 1,
    )
  }
  const file = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    ...extra,
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
  writeFileSync(new URL(`public/ui/${name}`, root), file)
  console.log(`${name} ${width}x${height} ${(file.length / 1024).toFixed(1)} KB`)
}

const SHADES = 24
const DARKEST = 0.78
const LIGHTEST = 0.34

function saveShade(name, width, height, shade, light) {
  const colors = Buffer.alloc((SHADES * 2 + 1) * 3)
  const alphas = Buffer.alloc(SHADES * 2 + 1)
  for (let level = 1; level <= SHADES; level += 1) {
    alphas[level] = Math.round((level / SHADES) * DARKEST * 255)
    alphas[SHADES + level] = Math.round((level / SHADES) * LIGHTEST * 255)
    light.forEach((value, at) => {
      colors[(SHADES + level) * 3 + at] = Math.round(value)
    })
  }
  const pixels = new Uint8Array(width * height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const value = clamp(shade(x, y), -1, 1)
      const level = Math.round(Math.abs(value) * SHADES)
      pixels[y * width + x] = level === 0 ? 0 : value < 0 ? level : SHADES + level
    }
  }
  save(name, width, height, 3, width, pixels, [chunk('PLTE', colors), chunk('tRNS', alphas)])
}

function saveColor(name, width, height, paint) {
  const pixels = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [color, alpha] = paint(x, y)
      color.forEach((value, at) => {
        pixels[(y * width + x) * 4 + at] = Math.round(clamp(value, 0, 255))
      })
      pixels[(y * width + x) * 4 + 3] = Math.round(clamp(alpha) * 255)
    }
  }
  save(name, width, height, 6, width * 4, pixels)
}

function wood() {
  const width = 640
  const height = 480
  const planks = 4
  const plankHeight = height / planks
  const random = randomFrom(71)
  const boards = Array.from({ length: planks }, (_, index) => ({
    tone: (random() - 0.5) * 0.3,
    shift: random(),
    joint: index % 2 === 0 ? Math.floor(width * (0.2 + random() * 0.6)) : null,
    knots: Array.from({ length: index % 2 === 0 ? 1 : 2 }, () => ({
      x: random() * width,
      y: plankHeight * (0.25 + random() * 0.5),
      size: 9 + random() * 10,
    })),
  }))
  const wave = tiledNoise(72, 5, 12)
  const broad = tiledNoise(73, 8, 40)
  const fine = tiledNoise(74, 20, 160)
  const thread = tiledNoise(75, 64, 240)
  saveShade(
    'wood.png',
    width,
    height,
    (x, y) => {
      const board = boards[Math.floor(y / plankHeight)]
      const within = y % plankHeight
      let bend = (wave(x / width, y / height) - 0.5) * 26
      let knotted = 0
      for (const knot of board.knots) {
        const dx = ((x - knot.x + width * 1.5) % width) - width / 2
        const dy = within - knot.y
        const near = Math.hypot(dx / 2.4, dy) / knot.size
        bend += Math.sign(dy || 1) * 16 * Math.exp(-near * near * 0.7)
        knotted = Math.max(
          knotted,
          Math.exp(-near * near * 2.2) * (0.75 + 0.25 * Math.sin(near * 16)),
        )
      }
      const u = x / width + board.shift
      const v = (y + bend) / height
      const grain =
        (broad(u, v) - 0.5) * 0.5 + (fine(u, v) - 0.5) * 0.62 + (thread(u, v) - 0.5) * 0.34
      let shade = board.tone - 0.1 + grain - knotted * 0.55
      const edge = Math.min(within, plankHeight - 1 - within)
      const ragged = 1.6 + thread(x / width, 0.1 + y / height / 9) * 1.6
      shade -= smooth(13, 2, edge) * 0.26
      if (within > ragged + 0.5 && within < ragged + 3) {
        shade += 0.2
      }
      if (edge < ragged) {
        shade = -0.74
      }
      if (board.joint !== null) {
        const gap = Math.abs(x - board.joint)
        if (gap < 1.6) {
          shade = -0.62
        }
        for (const nailY of [0.24, 0.76]) {
          const reach = Math.hypot(gap - 13, within - plankHeight * nailY)
          if (reach < 4.4) {
            shade = -0.72
          }
          if (Math.hypot(gap - 12, within - plankHeight * nailY + 1.4) < 1.7) {
            shade = 0.35
          }
        }
      }
      return shade
    },
    mix(token('wood'), token('sunrise'), 0.55),
  )
}

function stone() {
  const size = 320
  const random = randomFrom(91)
  const layers = [
    [tiledNoise(92, 6, 6), 1],
    [tiledNoise(93, 17, 17), 0.6],
    [tiledNoise(94, 46, 46), 0.42],
    [tiledNoise(95, 110, 110), 0.22],
  ]
  const pits = Array.from({ length: 34 }, () => ({
    x: random() * size,
    y: random() * size,
    radius: 1.5 + random() * 4.5,
  }))
  const near = (from, to) => {
    const gap = (((from - to) % size) + size * 1.5) % size
    return gap - size / 2
  }
  const heights = new Float32Array(size * size)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let value = layers.reduce((sum, [noise, gain]) => sum + noise(x / size, y / size) * gain, 0)
      for (const pit of pits) {
        const reach = Math.hypot(near(x, pit.x), near(y, pit.y)) / pit.radius
        value -= smooth(1.2, 0.3, reach) * 0.55
      }
      heights[y * size + x] = value
    }
  }
  const at = (x, y) => heights[((y + size) % size) * size + ((x + size) % size)]
  saveShade(
    'stone.png',
    size,
    size,
    (x, y) => {
      const slope = at(x + 1, y + 1) - at(x - 1, y - 1)
      return slope * 1.5 + (at(x, y) - 1.12) * 0.42 - 0.02
    },
    token('moonlight'),
  )
}

const FRAME = 180
const CORNER = 84

function iron() {
  const dark = mix(token('stone-dark'), token('night'), 0.35)
  const steel = mix(token('stone'), token('mist'), 0.22)
  const rust = mix(token('wood'), token('amber'), 0.22)
  const hammered = tiledNoise(51, 30, 30)
  const worn = tiledNoise(52, 11, 11)
  const strap = 11
  const plate = 22
  const arm = 70
  const radius = 15
  const inside = (x, y) => {
    const left = Math.min(x, FRAME - 1 - x)
    const top = Math.min(y, FRAME - 1 - y)
    const corner =
      left < radius && top < radius
        ? radius - Math.hypot(radius - left, radius - top)
        : Math.min(left, top)
    const along = Math.max(left, top)
    const taper = plate - smooth(arm - 16, arm, along) * plate
    const depth = Math.max(strap, along < arm ? taper : 0)
    return { left, top, corner, depth }
  }
  saveColor('iron-frame.png', FRAME, FRAME, (x, y) => {
    const { left, top, corner, depth } = inside(x, y)
    const body = Math.min(left, top)
    const cover = clamp(corner + 0.5) * clamp(depth - body + 0.5)
    if (cover <= 0) {
      const shade = smooth(depth + 9, depth, body) * 0.55
      return [[0, 0, 0], corner > 0 ? shade : 0]
    }
    const cornered = left < CORNER && top < CORNER
    const bumps = cornered ? hammered(x / FRAME, y / FRAME) : 0.5
    const age = cornered ? worn(x / FRAME, y / FRAME) : 0.35
    let color = mix(dark, steel, 0.3 + bumps * 0.45)
    color = mix(color, rust, smooth(0.5, 0.85, age) * 0.6)
    const upper = y < FRAME / 2 ? top <= left : left < top && x < FRAME / 2
    if (corner < 3) {
      color = mix(color, upper ? token('mist') : dark, upper ? 0.5 : 0.7)
    } else if (depth - body < 3) {
      color = mix(color, dark, 0.75)
    }
    for (const [rivetX, rivetY] of [
      [11, 11],
      [48, 11],
      [11, 48],
    ]) {
      const dx = (x < FRAME / 2 ? x : FRAME - 1 - x) - rivetX
      const dy = (y < FRAME / 2 ? y : FRAME - 1 - y) - rivetY
      const reach = Math.hypot(dx, dy)
      if (reach < 7) {
        const lit = -((x < FRAME / 2 ? dx : -dx) + (y < FRAME / 2 ? dy : -dy)) / 10
        color =
          reach > 5.4 ? mix(dark, [0, 0, 0], 0.4) : mix(steel, token('moonlight'), 0.22 + lit * 0.4)
      }
    }
    return [color, cover]
  })
}

function moss(name, seed, width, height, leaves) {
  const random = randomFrom(seed)
  const scale = 3
  const deep = mix(token('moss-deep'), token('stone-dark'), 0.45)
  const canvas = new Float32Array(width * height * 4)
  const spots = Array.from({ length: leaves }, (_, index) => {
    const spread = (random() + random() + random()) / 3
    const x = width * (0.02 + spread * 0.96)
    const middle = 1 - Math.abs(x / width - 0.5) * 2
    const drop = random() ** 1.7 * (0.3 + middle * 0.7)
    return {
      x: clamp(x, 8, width - 8),
      y: height * 0.2 + drop * height * 0.66,
      radius: (1.5 + random() * 1.5) * scale * 0.72,
      turn: random() * Math.PI,
      lift: index / leaves,
      tint: random(),
    }
  })
  spots.sort((a, b) => b.y - a.y + (a.lift - b.lift) * 6)
  for (const spot of spots) {
    const tone = mix(
      mix(deep, token('moss-deep'), 0.3 + spot.lift * 0.7),
      mix(token('moss'), token('sunrise'), 0.12),
      clamp((1 - spot.y / height) * 0.75 + spot.tint * 0.4 - 0.1),
    )
    for (let y = Math.floor(spot.y - 9); y <= spot.y + 9; y += 1) {
      for (let x = Math.floor(spot.x - 9); x <= spot.x + 9; x += 1) {
        if (x < 0 || y < 0 || x >= width || y >= height) {
          continue
        }
        const dx = x - spot.x
        const dy = y - spot.y
        const long = dx * Math.cos(spot.turn) + dy * Math.sin(spot.turn)
        const wide = dy * Math.cos(spot.turn) - dx * Math.sin(spot.turn)
        const reach = Math.hypot(long / 1.5, wide)
        const cover = clamp(spot.radius - reach + 0.5)
        if (cover <= 0) {
          continue
        }
        const color = mix(tone, deep, smooth(0.45, 1, reach / spot.radius) * 0.6)
        const at = (y * width + x) * 4
        const before = canvas[at + 3]
        const after = cover + before * (1 - cover)
        for (let part = 0; part < 3; part += 1) {
          canvas[at + part] =
            (color[part] * cover + canvas[at + part] * before * (1 - cover)) / after
        }
        canvas[at + 3] = after
      }
    }
  }
  saveColor(name, width, height, (x, y) => {
    const at = (y * width + x) * 4
    return [[canvas[at], canvas[at + 1], canvas[at + 2]], canvas[at + 3]]
  })
}

wood()
stone()
iron()
moss('moss-wide.png', 31, 156, 54, 230)
moss('moss-small.png', 37, 84, 45, 90)
