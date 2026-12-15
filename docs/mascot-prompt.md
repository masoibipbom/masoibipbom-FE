# Prompt tạo ảnh mascot sói

Ảnh con sói cho màn báo lỗi và màn phòng không tồn tại. Anh trai yêu cầu ngày 2026-12-15 và tự tạo ảnh.

**Trạng thái (2026-12-15):** đã có cả hai ảnh trong `public/mascot/` và đã gắn vào `EndNotice` và `JoinScreen` (xem [features/lobby.md](features/lobby.md#lỗi-và-rớt-mạng)). Anh trai tạo PNG 1254×1254 nền trong suốt; Claude thu về 768×768 và nén WebP chất lượng 0,85 bằng canvas của trình duyệt: `lost` 149 KB, `error` 184 KB. PNG gốc ở `card-art-goc/` cạnh hai repo (`mascot-lost.png`, `mascot-error.png`).

Ảnh thứ ba `rotate` cho lớp nhắc cầm dọc máy ([features/cover.md](features/cover.md#chặn-màn-hình-ngang)) anh trai yêu cầu và gửi ảnh cùng ngày, đã nén (768×768, 133 KB) và gắn vào `RotateNotice`. PNG gốc: `card-art-goc/mascot-rotate.png`.

Nhân vật lấy từ logo (`public/logo.png`): sói lông xám, áo choàng nâu có mũ trùm, mắt hổ phách, cầm mặt nạ gỗ. Cách vẽ và bảng màu theo [card-art-prompt.md](card-art-prompt.md).

## Quy cách file

Quy cách do Claude đề xuất, anh trai muốn đổi thì báo.

| Mục        | Giá trị                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Tên file   | `public/mascot/lost.webp` (phòng không tồn tại), `public/mascot/error.webp` (lỗi), `public/mascot/rotate.webp` (nhắc cầm dọc máy) |
| Kích thước | Vuông 1:1, ảnh gốc từ 1024×1024 px; Claude thu về 768×768 (ảnh hiện rộng tối đa 12rem)                                            |
| Nền        | Trong suốt. Công cụ không xuất được nền trong suốt thì dùng nền một màu `#00FF00` rồi tách nền                                    |
| Dung lượng | Dưới 200 KB mỗi file. Có thể đưa PNG, Claude nén sang WebP                                                                        |

Nên đính kèm `public/logo.png` làm ảnh tham chiếu nhân vật. Tạo `lost` trước, rồi dùng chính ảnh đó làm tham chiếu cho `error` để hai con sói giống nhau.

## Prompt 1: phòng không tồn tại (`lost`)

```text
Full-body mascot character of an anthropomorphic wolf, the same character as the reference logo: shaggy dark grey fur, glowing amber eyes (#E8A33D), one small fang showing, wearing a coarse brown hooded wool cloak with the hood half fallen back and one ear poking out. He looks lost and sheepish: standing with slumped shoulders, head tilted, one paw scratching the back of his head, the other paw holding up a small lit iron lantern as if searching for a house that is no longer there. A pale wooden theatre mask hangs from his belt. His tail droops. At his feet lies a blank, tilted wooden signpost with nothing written on it.
STYLE: antique hand-painted storybook illustration, aged oil painting, visible brush strokes, dark fantasy medieval but charming and slightly funny, not scary. Palette: midnight blue (#1C3A5E) shadows, cool silver moonlight (#C9D6E3) rim light, warm amber (#E8A33D) and soft gold (#F4C97A) lantern glow, aged wood brown (#5A4632). Clean readable silhouette that stays clear at small size, bright rim light so the dark fur stands out on a dark background.
COMPOSITION: square 1:1, single character centered, full body visible with margin on every side, isolated on a fully transparent background, no scenery, no ground shadow.
Avoid: text, letters, numbers, writing on the sign, watermark, logo, signature, circular frame, border, background scenery, modern objects, photorealistic, 3D render, anime, neon colors, blood, gore, extra limbs, distorted paws, cropped body.
```

## Prompt 2: trang lỗi (`error`)

```text
Full-body mascot character of an anthropomorphic wolf, the same character as the reference image: shaggy dark grey fur, glowing amber eyes (#E8A33D), one small fang showing, wearing a coarse brown hooded wool cloak. He has just been caught in a clumsy accident: sitting on the ground with legs apart, hopelessly tangled in a thick frayed rope, ears flat, eyes wide with an embarrassed grin, holding one half of a pale wooden theatre mask that has snapped in two in each paw. A small iron lantern lies tipped over beside him, still glowing faintly, with a thin wisp of smoke.
STYLE: antique hand-painted storybook illustration, aged oil painting, visible brush strokes, dark fantasy medieval but charming and slightly funny, not scary. Palette: midnight blue (#1C3A5E) shadows, cool silver moonlight (#C9D6E3) rim light, warm amber (#E8A33D) and soft gold (#F4C97A) lantern glow, aged wood brown (#5A4632). Clean readable silhouette that stays clear at small size, bright rim light so the dark fur stands out on a dark background.
COMPOSITION: square 1:1, single character centered, full body visible with margin on every side, isolated on a fully transparent background, no scenery, no ground shadow.
Avoid: text, letters, numbers, watermark, logo, signature, circular frame, border, background scenery, modern objects, computer, cables, photorealistic, 3D render, anime, neon colors, blood, gore, injury, rope around the neck, extra limbs, distorted paws, cropped body.
```

## Prompt: nhắc cầm dọc máy (`rotate`)

Dùng `lost` làm ảnh tham chiếu để giống con sói cũ. Con sói ôm một tấm gương gỗ cổ thay cho điện thoại, vì bối cảnh là trung cổ.

```text
Full-body mascot character of an anthropomorphic wolf, exactly the same character as the reference image: shaggy dark grey fur, glowing amber eyes (#E8A33D), one small fang showing, coarse brown hooded wool cloak with ragged edges, a pale wooden theatre mask hanging from his belt. He is helpfully showing how to turn something upright: both paws hold a tall narrow rectangular hand mirror with a carved wooden frame and rounded corners, about the proportions of a phone, held perfectly vertical in front of his chest. The mirror glass is blank and glows softly with warm amber light. One thick curved golden arrow made of glowing magic dust sweeps a quarter turn around the mirror, showing it rotating from lying sideways to standing upright. His head and whole body lean slightly to one side, as if he had been reading it sideways, with a playful, encouraging grin.
STYLE: antique hand-painted storybook illustration, aged oil painting, visible brush strokes, dark fantasy medieval but charming and slightly funny, not scary. Palette: midnight blue (#1C3A5E) shadows, cool silver moonlight (#C9D6E3) rim light, warm amber (#E8A33D) and soft gold (#F4C97A) glow, aged wood brown (#5A4632). Clean readable silhouette that stays clear at small size, the mirror and the arrow are the brightest elements, bright rim light so the dark fur stands out on a dark background.
COMPOSITION: square 1:1, single character centered, full body visible with margin on every side, isolated on a fully transparent background, no scenery, no ground shadow.
Avoid: text, letters, numbers, reflection of a face in the mirror, second arrow, horizontal mirror, modern phone, watermark, logo, signature, circular frame, border, background scenery, photorealistic, 3D render, anime, neon colors, blood, gore, extra limbs, distorted paws, cropped body.
```
