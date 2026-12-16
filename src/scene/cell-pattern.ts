import { seededRandom } from './layout'

export function cellPattern(seed: number, cells: number, size: number): Uint8Array {
  const random = seededRandom(seed)
  const centers = Array.from({ length: cells * cells }, (_, index) => ({
    x: (index % cells) + random(),
    y: Math.floor(index / cells) + random(),
  }))
  const pixels = new Uint8Array(size * size)
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const x = (column / size) * cells
      const y = (row / size) * cells
      let nearest = Infinity
      let second = Infinity
      for (let stepY = -1; stepY <= 1; stepY += 1) {
        for (let stepX = -1; stepX <= 1; stepX += 1) {
          const cellX = Math.floor(x) + stepX
          const cellY = Math.floor(y) + stepY
          const wrappedX = (cellX + cells) % cells
          const wrappedY = (cellY + cells) % cells
          const center = centers[wrappedY * cells + wrappedX]
          if (!center) {
            continue
          }
          const distance = Math.hypot(
            center.x + cellX - wrappedX - x,
            center.y + cellY - wrappedY - y,
          )
          if (distance < nearest) {
            second = nearest
            nearest = distance
          } else if (distance < second) {
            second = distance
          }
        }
      }
      const line = Math.max(0, 1 - (second - nearest) * 2.2)
      pixels[row * size + column] = Math.round(line * 255)
    }
  }
  return pixels
}
