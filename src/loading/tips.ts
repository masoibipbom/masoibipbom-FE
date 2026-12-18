import { useEffect, useState } from 'react'

export const LOADING_TIPS: readonly string[] = [
  'Ban đêm ai cũng phải bấm điện thoại, kể cả Dân, nên đừng đoán vai qua người đang cúi nhìn máy.',
  'Bảo vệ được tự bảo vệ, nhưng không được bảo vệ một người hai đêm liền.',
  'Phù thủy có một bình cứu và một bình độc cho cả ván, dùng cả hai trong một đêm cũng được.',
  'Tiên tri soi ra "Không rõ" chưa chắc là Sói: Thợ săn, Gã hề, Kẻ phản bội cũng ra Không rõ.',
  'Gã hề bị làng treo cổ là thắng một mình. Cẩn thận người cố tình gây nghi ngờ.',
  'Hòa phiếu thì không ai bị treo. Phiếu công khai, hãy để ý ai đổi phiếu phút cuối.',
  'Sáng ra làng chỉ biết ai chết, không biết chết vì đâu.',
  'Sói Đầu Đàn tính hai phiếu khi bầy Sói chọn người cắn.',
]

export const SLIDE_MS = 2500
export const SLIDE_FADE_MS = 800
export const SLIDE_ZOOM = 1.08

type SlideState = 'current' | 'previous' | 'idle'

export function slideState(
  url: string,
  current: string | undefined,
  previous: string | undefined,
): SlideState {
  if (url === current) {
    return 'current'
  }
  return url === previous ? 'previous' : 'idle'
}

export function cycled<T>(items: readonly T[], step: number): T | undefined {
  if (items.length === 0) {
    return undefined
  }
  const index = ((Math.trunc(step) % items.length) + items.length) % items.length
  return items[index]
}

export function shuffledOrder(length: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length }, (_, index) => index)
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    const picked = order[other]
    const current = order[index]
    if (picked !== undefined && current !== undefined) {
      order[index] = picked
      order[other] = current
    }
  }
  return order
}

export function inOrder<T>(
  items: readonly T[],
  order: readonly number[],
  step: number,
): T | undefined {
  const index = cycled(order, step)
  return index === undefined ? undefined : items[index]
}

export function useSlideStep(intervalMs: number = SLIDE_MS): number {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setStep((current) => current + 1), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])
  return step
}
