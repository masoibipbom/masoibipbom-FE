# Prompt tạo ảnh thẻ vai

Hướng dẫn tạo bằng AI 10 ảnh cho thẻ vai 3D ở màn xem vai: 1 mặt sau chung và 9 mặt trước, mỗi vai một ảnh. Anh trai chốt ngày 2026-12-14:

- Anh trai tự tạo ảnh, Claude dán ảnh lên thẻ.
- **Ảnh không có chữ.** FE phủ tối dải ở đáy mặt trước và hiện tên vai ở đó bằng font Texturina của game. Tên là một lớp chữ riêng nằm trên thẻ, không lật cùng thẻ.
- Claude soạn prompt dưới đây. Prompt dùng cùng bảng màu và cùng thế giới với video cutscene ([../../masoibipbom-BE/docs/cutscene-prompt.md](../../masoibipbom-BE/docs/cutscene-prompt.md)), nhưng vẽ theo kiểu tranh sơn dầu cổ trên giấy da như lá bài tarot cũ, để thẻ trông cổ xưa.

**Trạng thái (2026-12-14):** đủ 9 ảnh trong `public/cards/`. Anh trai tạo ảnh PNG 1664×2496. Claude thu nhỏ về 1024×1536 và nén WebP bằng bộ mã hóa canvas của trình duyệt trong app Claude (`createImageBitmap` với `resizeQuality: "high"`, rồi `toBlob("image/webp")`), bắt đầu ở chất lượng 0,85 và giảm 0,05 mỗi lần cho tới khi file dưới 300 KB. Kết quả: 0,85 cho 6 lá; 0,8 cho `werewolf`, `seer`; 0,75 cho `back`. Mỗi file 241–298 KB, tổng khoảng 2,5 MB. Bản PNG gốc được chuyển ra ngoài repo, sang thư mục `card-art-goc/` cạnh hai repo, để không bị đưa lên Vercel. Góc dưới bên phải mỗi ảnh có dấu ngôi sao 4 cánh nhỏ, có vẻ là watermark của công cụ tạo ảnh, trái với checklist ở mục 6. Ở mặt trước dấu này nằm trong dải tên nên bị phủ tối một phần; ở mặt sau dấu mờ nằm sát khung viền. Anh trai chốt ngày 2026-12-14: giữ nguyên dấu này.

**Cập nhật ngày 2026-12-15:** thêm `jester.webp` (Gã hề), làm cùng cách: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 277 KB. PNG gốc ở `card-art-goc/`.

Prompt viết bằng tiếng Anh vì công cụ AI tạo ảnh hiểu tiếng Anh chính xác nhất. Phần giải thích bằng tiếng Việt.

## 1. Quy cách file

Quy cách do Claude đề xuất. Anh trai muốn đổi mục nào thì báo để Claude sửa code theo.

| Mục          | Giá trị                                                                                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thư mục      | `public/cards/`                                                                                                                                                                   |
| Tên file     | `back.webp`, `werewolf.webp`, `villager.webp`, `seer.webp`, `guard.webp`, `witch.webp`, `hunter.webp`, `cupid.webp`, `half_wolf.webp`, `jester.webp` (trùng id vai của giao thức) |
| Kích thước   | Dọc **2:3**, đúng **1024×1536** px. Thẻ vẽ ảnh kín cả mặt; ảnh khác tỉ lệ 2:3 sẽ bị kéo méo                                                                                       |
| Định dạng    | WebP, chất lượng khoảng 85. Công cụ chỉ xuất PNG/JPG thì chuyển sang WebP (ví dụ bằng Squoosh chạy trong trình duyệt, hoặc Photoshop/GIMP)                                        |
| Dung lượng   | Dưới 300 KB mỗi file                                                                                                                                                              |
| Chữ trên ảnh | Không có chữ, số, logo, chữ ký hay watermark                                                                                                                                      |
| Dải tên      | Mặt trước: **26% chiều cao dưới cùng** (khoảng 400 px) sẽ bị phủ tối và hiện tên vai. Không đặt chi tiết quan trọng ở đó                                                          |

Thiếu file nào thì thẻ vẽ kiểu cũ cho mặt đó, nên có thể thả từng file vào dần.

## 2. Luật ẩn thông tin

- **Mặt sau giống hệt nhau cho mọi người** và không gợi ý vai nào: không có Sói, không có màu đỏ thẫm hay hồng làm chủ đạo. Ai liếc sang điện thoại người khác lúc thẻ còn úp cũng không đoán được gì.
- **Mặt trước chỉ hiện trên máy của chính người đó**, nên được vẽ rõ vai. Dù vậy, nên giữ tông màu tối để màn hình sáng không lộ ra từ xa: Sói không nên đỏ rực cả lá bài.
- **Không giống người thật:** nhân vật trùm mũ, mặt chìm trong bóng tối hoặc quay nghiêng, giống quy tắc của video.

## 3. Khối style dán vào mọi prompt

Dán **nguyên văn** khối dưới đây vào đầu mọi prompt.

```text
STYLE: Antique hand-painted tarot card, aged oil painting on cracked parchment, dark fantasy medieval, visible brush strokes, subtle gold leaf highlights, soft vignette, worn and slightly burnt edges. Ornate engraved gilded border with Celtic knotwork framing the whole card. Color palette: deep midnight blue (#0B1426, #1C3A5E) shadows, cool silver moonlight (#C9D6E3), warm amber (#E8A33D) and soft gold (#F4C97A) light, aged wood brown (#5A4632). Low-key lighting, restrained saturation. Vertical 2:3 portrait card, full bleed, centered composition.
WORLD: A remote medieval mountain village of dark timber houses with moss-covered thatched roofs and hanging lanterns, dense pine forest and misty mountains, a large full moon at night.
PEOPLE: Figures wear coarse hooded cloaks; faces are always hidden in shadow or turned away.
```

Với **mặt trước** (9 vai), thêm dòng này ngay sau khối style:

```text
LAYOUT: The lower quarter of the card is a plain, dark, empty area inside the border with no objects and no details, reserved for a title added later.
```

### Negative prompt chung

Công cụ có ô negative prompt thì dán vào đó; không có thì thêm vào cuối prompt sau chữ `Avoid:`.

```text
text, letters, words, numbers, title, caption, banner with writing, scroll with writing, watermark, logo, signature, modern objects, photograph, photorealistic, 3D render, anime, cartoon, neon colors, oversaturated, identifiable faces, close-up face, distorted hands, extra limbs, horizontal framing, cropped border, blood, gore
```

## 4. Quy trình để 10 ảnh đồng bộ

1. **Làm mặt sau trước.** Chọn ảnh ưng nhất và giữ làm ảnh tham chiếu phong cách.
2. **Dựng mặt trước từ ảnh tham chiếu** nếu công cụ hỗ trợ (image reference/style reference), để khung viền và chất giấy giống nhau giữa các lá.
3. **Cố định thiết lập:** cùng công cụ, cùng model, cùng tỉ lệ 2:3; có `seed` thì dùng một seed.
4. **Mỗi lá tạo 3–4 bản rồi chọn.** Xếp 10 lá cạnh nhau để so tông màu và khung.
5. **Xuất và nén** theo bảng ở mục 1, thả vào `public/cards/`, rồi báo Claude kiểm tra trên thẻ 3D.

## 5. Prompt từng lá

Mỗi prompt đầy đủ gồm: khối style, dòng `LAYOUT` (chỉ mặt trước), phần `SCENE` dưới đây, rồi negative prompt.

### `back`: mặt sau chung

```text
SCENE: Card back design. A perfectly symmetrical ornamental pattern: a large silver full moon in the center, encircled by a ring of pine branches and fine gold filigree, small stars scattered across a deep midnight blue field, the same pattern mirrored top and bottom. No characters, no animals, no wolf.
```

### `werewolf`: Sói

```text
SCENE: A huge werewolf with matted dark grey fur and glowing deep crimson (#8B1E2D) eyes, half hidden in shadow at the edge of a pine forest, the full moon behind it faintly tinted red, mist curling around its legs. Menacing but not gory.
```

### `villager`: Dân

```text
SCENE: A humble villager in a coarse brown hooded wool cloak, face hidden in shadow, holding a lit lantern in front of a dark timber house with a moss-covered thatched roof, warm amber lantern glow against the blue night.
```

### `seer`: Tiên tri

```text
SCENE: An old seer in a grey hooded robe, face hidden in shadow, hands cupped around a crystal orb glowing with silver moonlight, an open eye motif engraved into the border, candles and drifting mist around.
```

### `guard`: Bảo vệ

```text
SCENE: A village guard in worn leather armor and a hooded cloak, face hidden under the hood, holding a round wooden shield with an iron boss and a spear, standing watch at the wooden village gate beside a burning torch.
```

### `witch`: Phù thủy

```text
SCENE: A hooded witch, face hidden in shadow, holding up two small glass vials: one glowing soft gold, one dark with curling black smoke. Dried herbs hang behind her and a black iron cauldron glows faintly amber.
```

### `hunter`: Thợ săn

```text
SCENE: A hunter seen as a silhouette in a wide-brimmed hat and long coat, holding an antique flintlock hunting rifle, standing on a misty forest path under the full moon.
```

### `cupid`: Cupid

```text
SCENE: A hooded young archer with small feathered wings folded on the back, face hidden, drawing a wooden bow; the arrow trails a thin rose-pink (#E57A9A) thread that glows softly in the candlelight.
```

### `half_wolf`: Bán sói

Người chơi xem lá này lúc vai còn thuộc phe Dân, nên tranh vẽ một dân làng bình thường mang mầm Sói: nửa người, nửa bóng Sói, không đỏ rực. Tên trên thẻ luôn là "Bán sói", kể cả sau khi hóa Sói.

```text
SCENE: A hooded villager in a coarse brown wool cloak, face hidden in shadow, standing under the full moon at the edge of the pine forest. The moonlight casts the villager's long shadow on the misty ground, and the shadow has the shape of a wolf with a faint deep crimson (#8B1E2D) glint where its eye would be. One hand grips the cloak, the fingers just starting to turn clawed. Unsettling but quiet, not gory.
```

### `jester`: Gã hề

```text
SCENE: A medieval jester in a worn patchwork costume of faded amber and midnight blue diamonds, wearing a drooping two-pointed fool's cap with small tarnished gold bells, face completely lost in the shadow of the cap. The jester balances on one foot on the edge of an old stone well in the empty village square, bending in a mocking theatrical bow, one arm swept wide, the other hand holding a pale smiling wooden theatre mask. Scraps of coloured cloth drift in the night wind, dark timber houses with dim lanterns and the full moon behind. Playful but sinister, quiet, not gory.
```

Negative prompt thêm: `modern circus clown, red nose, playing cards`. Ảnh anh trai chọn mặc đồ đỏ tím thay vì hổ phách và xanh đêm.

### `piper`: Kẻ thổi sáo

Trạng thái (2026-12-16): chưa có ảnh, vai chưa có trong mã. Tên file: `piper.webp`. Dấu hiệu mê hoặc là sợi sáng vàng nhạt, giống video `win_piper`; không dùng hồng (của Cupid) hay đỏ (của Sói).

```text
SCENE: A mysterious piper in a long tattered midnight blue hooded cloak with faded amber lining, face completely lost in the shadow of the hood, playing a slender carved wooden flute with both hands. Thin glowing ribbons of soft gold light (#F4C97A) flow out of the flute like visible music, curling through the mist around the figure. Far behind in the foggy village square, small hooded villagers stand motionless as dark silhouettes, each wrapped in a faint golden thread of light. Dark timber houses with dim lanterns and the large full moon behind. Hypnotic, elegant and sinister, quiet, not gory.
```

Negative prompt thêm: `rats, musical notes, sheet music, modern flute, metal flute`.

## 6. Checklist trước khi thả vào repo

- [ ] Đủ 10 file, đúng tên, đúng 1024×1536, WebP dưới 300 KB.
- [ ] Không có chữ hay ký tự giả chữ nào trên ảnh.
- [ ] 26% dưới cùng của mặt trước trống, không có chi tiết quan trọng.
- [ ] Mặt sau không gợi ý vai nào.
- [ ] Không thấy rõ mặt người.
- [ ] Đặt 10 lá cạnh nhau: cùng khung, cùng chất giấy, cùng tông màu.
