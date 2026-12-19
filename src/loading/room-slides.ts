import { LOADING_TIPS } from './tips'

export const ROOM_LOADING_IMAGES: readonly string[] = [1, 2, 3, 4].map(
  (index) => `/ui/loading-room-${index}.webp`,
)

export type RoomSlide = {
  readonly id: string
  readonly tip: string
  readonly ready: boolean
}

export type LoadingDeck = {
  readonly images: readonly string[]
  readonly tips: readonly string[]
  readonly paired: boolean
}

export const ROOM_SLIDES: readonly RoomSlide[] = [
  {
    id: 'headhunter',
    tip: 'Kẻ nào hăng hái dồn cả làng treo cổ một người lương thiện? Biết đâu đó là Thợ săn người, đang lặng lẽ đòi món nợ của riêng mình.',
    ready: true,
  },
  {
    id: 'werewolf',
    tip: 'Dưới trăng đỏ, nanh Sói chẳng chừa ai: Sói có thể cắn cả đồng loại, kể cả chính mình, để che mắt cả làng.',
    ready: true,
  },
  {
    id: 'witch',
    tip: 'Phù thủy giữ hai bình cho trọn một ván: một giọt hồi sinh, một giọt tuyệt mệnh, và có thể trao cả hai trong cùng một đêm.',
    ready: true,
  },
  {
    id: 'lovers',
    tip: 'Sợi chỉ đỏ của Cupid buộc hai trái tim chẳng biết thân phận của nhau. Một người ngã xuống, người kia cũng theo về bóng tối.',
    ready: true,
  },
  {
    id: 'night-screens',
    tip: 'Khi màn đêm buông, cả làng đều cúi xuống màn hình, kể cả Dân lương thiện. Đừng đoán vai qua ánh sáng trên gương mặt ai.',
    ready: true,
  },
  {
    id: 'guard',
    tip: 'Tấm khiên của Bảo vệ có thể che cho chính mình, nhưng chẳng thể che một người hai đêm liền.',
    ready: true,
  },
  {
    id: 'seer',
    tip: 'Khi quả cầu của Tiên tri chỉ đáp "Không rõ", chưa hẳn đó là Sói: Thợ săn, Gã hề, Kẻ phản bội cũng ẩn mình trong màn sương ấy.',
    ready: true,
  },
  {
    id: 'fool',
    tip: 'Gã hề chỉ mong một điều: được cả làng đưa lên giá treo. Hãy dè chừng kẻ cố tình khoác lên mình sự nghi ngờ.',
    ready: true,
  },
  {
    id: 'tie-vote',
    tip: 'Khi lá phiếu chia đôi, giá treo cổ hôm ấy để trống. Mọi lá phiếu đều công khai, hãy nhìn kỹ bàn tay đổi ý vào phút chót.',
    ready: true,
  },
  {
    id: 'dawn',
    tip: 'Bình minh chỉ đọc tên người đã khuất, không bao giờ kể họ ra đi vì nanh Sói hay chén độc.',
    ready: true,
  },
  {
    id: 'alpha-wolf',
    tip: 'Tiếng tru của Sói Đầu Đàn nặng gấp đôi: khi bầy chọn con mồi trong đêm, nó mang hai lá phiếu.',
    ready: true,
  },
]

export function roomSlideImage(id: string, slides: readonly RoomSlide[] = ROOM_SLIDES): string {
  return `/ui/loading-room-${slides.findIndex((slide) => slide.id === id) + 1}.webp`
}

export function roomDeck(slides: readonly RoomSlide[] = ROOM_SLIDES): LoadingDeck {
  const ready = slides.filter((slide) => slide.ready)
  if (ready.length === 0) {
    return { images: ROOM_LOADING_IMAGES, tips: LOADING_TIPS, paired: false }
  }
  return {
    images: ready.map((slide) => roomSlideImage(slide.id, slides)),
    tips: ready.map((slide) => slide.tip),
    paired: true,
  }
}
