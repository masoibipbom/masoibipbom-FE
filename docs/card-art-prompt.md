# Prompt tạo ảnh thẻ vai

Hướng dẫn tạo bằng AI ảnh cho thẻ vai 3D ở màn xem vai: 1 mặt sau chung và mỗi vai một mặt trước (ban đầu 9 vai, nay 19 vai, tổng 20 ảnh). Anh trai chốt ngày 2026-12-14:

- Anh trai tự tạo ảnh, Claude dán ảnh lên thẻ.
- **Ảnh không có chữ.** FE phủ tối dải ở đáy mặt trước và hiện tên vai ở đó bằng font Cormorant Unicase của game. Tên là một lớp chữ riêng nằm trên thẻ, không lật cùng thẻ.
- Claude soạn prompt dưới đây. Prompt dùng cùng bảng màu và cùng thế giới với video cutscene ([../../masoibipbom-BE/docs/cutscene-prompt.md](../../masoibipbom-BE/docs/cutscene-prompt.md)), nhưng vẽ theo kiểu tranh sơn dầu cổ trên giấy da như lá bài tarot cũ, để thẻ trông cổ xưa.

**Trạng thái (2026-12-14):** đủ 9 ảnh trong `public/cards/`. Anh trai tạo ảnh PNG 1664×2496. Claude thu nhỏ về 1024×1536 và nén WebP bằng bộ mã hóa canvas của trình duyệt trong app Claude (`createImageBitmap` với `resizeQuality: "high"`, rồi `toBlob("image/webp")`), bắt đầu ở chất lượng 0,85 và giảm 0,05 mỗi lần cho tới khi file dưới 300 KB. Kết quả: 0,85 cho 6 lá; 0,8 cho `werewolf`, `seer`; 0,75 cho `back`. Mỗi file 241–298 KB, tổng khoảng 2,5 MB. Bản PNG gốc được chuyển ra ngoài repo, sang thư mục `card-art-goc/` cạnh hai repo, để không bị đưa lên Vercel. Góc dưới bên phải mỗi ảnh có dấu ngôi sao 4 cánh nhỏ, có vẻ là watermark của công cụ tạo ảnh, trái với checklist ở mục 6. Ở mặt trước dấu này nằm trong dải tên nên bị phủ tối một phần; ở mặt sau dấu mờ nằm sát khung viền. Anh trai chốt ngày 2026-12-14: giữ nguyên dấu này.

**Cập nhật ngày 2026-12-15:** thêm `fool.webp` (Gã hề), làm cùng cách: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 277 KB. PNG gốc ở `card-art-goc/`.

**Cập nhật ngày 2026-12-15 (lần 2):** thêm `traitor.webp` (Kẻ phản bội), `bear_tamer.webp` (Người nuôi gấu), `elder.webp` (Già làng) theo prompt ở [cuối mục 5](#ba-vai-thêm-ngày-2026-12-15). Anh trai tạo PNG 1664×2496. Máy dev không có công cụ chuyển ảnh, nên Claude chạy Chrome headless (`--allow-file-access-from-files`, `--dump-dom`) với một trang HTML tạm: vẽ ảnh lên canvas 1024×1536 (`imageSmoothingQuality: "high"`) rồi `toDataURL("image/webp")`, bắt đầu ở 0,85 và giảm 0,05 tới khi dưới 300 KB. Cả 3 lá ra chất lượng 0,8: `elder` 250 KB, `traitor` 253 KB, `bear_tamer` 248 KB. PNG gốc ở `card-art-goc/`. Ba lá vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ.

**Cập nhật ngày 2026-12-16:** thêm `piper.webp` (Kẻ thổi sáo) theo prompt ở [cuối mục 5](#piper-kẻ-thổi-sáo), làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 248 KB. PNG gốc ở `card-art-goc/`.

**Cập nhật ngày 2026-12-16 (lần 2):** thêm `beast_hunter.webp` (Thợ săn quái thú) theo prompt ở [cuối mục 5](#beast_hunter-thợ-săn-quái-thú), làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 262 KB. PNG gốc ở `card-art-goc/`. Vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ.

**Cập nhật ngày 2026-12-16 (lần 3):** thêm `headhunter.webp` (Thợ săn người) theo prompt ở [cuối mục 5](#headhunter-thợ-săn-người), làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,85, 294 KB. PNG gốc ở `card-art-goc/`. Vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ.

**Cập nhật ngày 2026-12-16 (lần 4):** thêm `detective.webp` (Thám tử) theo prompt ở [cuối mục 5](#detective-thám-tử), làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 276 KB. PNG gốc ở `card-art-goc/`. Vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ.

**Cập nhật ngày 2026-12-17:** thêm `alpha_wolf.webp` (Sói Đầu Đàn) và `wolf_shaman.webp` (Sói Pháp Sư) theo prompt ở [cuối mục 5](#alpha_wolf-sói-đầu-đàn), làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,85, 299,5 KB và 300,0 KB. PNG gốc ở `card-art-goc/`. Vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ. Đủ 19 ảnh.

Prompt viết bằng tiếng Anh vì công cụ AI tạo ảnh hiểu tiếng Anh chính xác nhất. Phần giải thích bằng tiếng Việt.

## 1. Quy cách file

Quy cách do Claude đề xuất. Anh trai muốn đổi mục nào thì báo để Claude sửa code theo.

| Mục          | Giá trị                                                                                                                                                                                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thư mục      | `public/cards/`                                                                                                                                                                                                                                                                                                                                                |
| Tên file     | `back.webp`, `werewolf.webp`, `villager.webp`, `seer.webp`, `guard.webp`, `witch.webp`, `hunter.webp`, `cupid.webp`, `half_wolf.webp`, `fool.webp`, `traitor.webp`, `bear_tamer.webp`, `elder.webp`, `piper.webp`, `beast_hunter.webp`, `headhunter.webp`, `detective.webp`, `alpha_wolf.webp`, `wolf_shaman.webp`, `priest.webp` (trùng id vai của giao thức) |
| Kích thước   | Dọc **2:3**, đúng **1024×1536** px. Thẻ vẽ ảnh kín cả mặt; ảnh khác tỉ lệ 2:3 sẽ bị kéo méo                                                                                                                                                                                                                                                                    |
| Định dạng    | WebP, chất lượng khoảng 85. Công cụ chỉ xuất PNG/JPG thì chuyển sang WebP (ví dụ bằng Squoosh chạy trong trình duyệt, hoặc Photoshop/GIMP)                                                                                                                                                                                                                     |
| Dung lượng   | Dưới 300 KB mỗi file                                                                                                                                                                                                                                                                                                                                           |
| Chữ trên ảnh | Không có chữ, số, logo, chữ ký hay watermark                                                                                                                                                                                                                                                                                                                   |
| Dải tên      | Mặt trước: **26% chiều cao dưới cùng** (khoảng 400 px) sẽ bị phủ tối và hiện tên vai. Không đặt chi tiết quan trọng ở đó                                                                                                                                                                                                                                       |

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
LAYOUT: The painted scene fills the whole card inside the border from top to bottom. Toward the lower quarter it fades very gradually and smoothly into deep warm darkness, like a soft feathered vignette: clothing, furniture and ground slowly dissolve into shadow with no visible edge. The lowest part is almost black and holds no objects or details. There is no horizontal line, no hard cut, no separate black box or panel.
```

### Negative prompt chung

Công cụ có ô negative prompt thì dán vào đó; không có thì thêm vào cuối prompt sau chữ `Avoid:`.

```text
text, letters, words, numbers, title, caption, banner with writing, scroll with writing, watermark, logo, signature, modern objects, photograph, photorealistic, 3D render, anime, cartoon, neon colors, oversaturated, identifiable faces, close-up face, distorted hands, extra limbs, horizontal framing, cropped border, blood, gore
```

## 4. Quy trình để các ảnh đồng bộ

1. **Làm mặt sau trước.** Chọn ảnh ưng nhất và giữ làm ảnh tham chiếu phong cách.
2. **Dựng mặt trước từ ảnh tham chiếu** nếu công cụ hỗ trợ (image reference/style reference), để khung viền và chất giấy giống nhau giữa các lá.
3. **Cố định thiết lập:** cùng công cụ, cùng model, cùng tỉ lệ 2:3; có `seed` thì dùng một seed.
4. **Mỗi lá tạo 3–4 bản rồi chọn.** Xếp các lá cạnh nhau để so tông màu và khung.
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

### `fool`: Gã hề

```text
SCENE: A medieval jester in a worn patchwork costume of faded amber and midnight blue diamonds, wearing a drooping two-pointed fool's cap with small tarnished gold bells, face completely lost in the shadow of the cap. The jester balances on one foot on the edge of an old stone well in the empty village square, bending in a mocking theatrical bow, one arm swept wide, the other hand holding a pale smiling wooden theatre mask. Scraps of coloured cloth drift in the night wind, dark timber houses with dim lanterns and the full moon behind. Playful but sinister, quiet, not gory.
```

Negative prompt thêm: `modern circus clown, red nose, playing cards`. Ảnh anh trai chọn mặc đồ đỏ tím thay vì hổ phách và xanh đêm.

### Ba vai thêm ngày 2026-12-15

Dùng lá `villager` làm ảnh tham chiếu phong cách để khung viền và chất giấy khớp bộ cũ. Anh trai gửi PNG cũng được, Claude thu nhỏ và nén sang WebP.

#### `traitor`: Kẻ phản bội

Một dân làng trông bình thường đang lén mở cổng cho Sói. Không vẽ mặt nạ để khỏi trùng ý với Gã hề, không vẽ khiên giáo để khỏi trùng với Bảo vệ.

```text
SCENE: A hooded villager in a coarse dark brown wool cloak, face completely hidden in shadow, secretly unlatching a heavy wooden village gate from the inside at night. One hand slides back the iron bolt, the other hides a dimmed lantern beneath the cloak so only a thin line of amber light escapes. Through the narrow gap of the gate, mist drifts in and two pairs of faint deep crimson (#8B1E2D) eyes wait in the dark pine forest. Sleeping timber houses with unlit windows behind. Secretive, tense, quiet, not gory.
```

Negative prompt thêm: `mask, shield, spear, full wolf body`.

#### `bear_tamer`: Người nuôi gấu

Con gấu quay đầu sang một bên và gầm, khớp luật "gấu gầm khi Sói ngồi sát bên".

```text
SCENE: A hooded bear tamer in a heavy fur-trimmed brown cloak, face hidden in shadow, standing beside a massive old brown bear in a misty village square at night. The bear wears a wide worn leather collar with a small tarnished gold bell; the tamer rests one hand calmly on its shoulder and holds a loose rope in the other. The bear turns its head sharply to one side, lips raised in a low warning growl toward something unseen in the darkness beyond the frame. Warm amber lantern light on the fur, cold moonlight from behind, dark timber houses with thatched roofs in the mist. Loyal and watchful, not attacking, not gory.
```

Negative prompt thêm: `circus, muzzle, cage, polar bear, cute teddy bear, wolf`.

#### `elder`: Già làng

Áo choàng có vết cào cũ, gợi ý người này từng thoát khỏi Sói.

```text
SCENE: A very old village elder, slightly stooped but dignified, in a long grey-brown hooded robe, face hidden in the shadow of the hood with only a long white beard visible. Both hands rest on a tall gnarled wooden staff wrapped with faded cloth ribbons. The edge of the robe is torn by four long old claw marks, the cloth frayed and carefully mended with gold thread. The elder stands beneath an enormous ancient oak in the center of the village, small lanterns hanging from its branches glowing warm amber, the full moon behind the leaves. Wise, resilient, solemn, not gory.
```

Negative prompt thêm: `crystal orb, magic glow, wizard hat, wounds`.

### `piper`: Kẻ thổi sáo

Tên file: `piper.webp`. Dấu hiệu mê hoặc là sợi sáng vàng nhạt, giống video `win_piper`; không dùng hồng (của Cupid) hay đỏ (của Sói).

```text
SCENE: A mysterious piper in a long tattered midnight blue hooded cloak with faded amber lining, face completely lost in the shadow of the hood, playing a slender carved wooden flute with both hands. Thin glowing ribbons of soft gold light (#F4C97A) flow out of the flute like visible music, curling through the mist around the figure. Far behind in the foggy village square, small hooded villagers stand motionless as dark silhouettes, each wrapped in a faint golden thread of light. Dark timber houses with dim lanterns and the large full moon behind. Hypnotic, elegant and sinister, quiet, not gory.
```

Negative prompt thêm: `rats, musical notes, sheet music, modern flute, metal flute`.

### `beast_hunter`: Thợ săn quái thú

Tên file: `beast_hunter.webp`. Phải khác hẳn lá `hunter`: không súng, không mũ rộng vành, vật chính là bẫy sắt. Bẫy giơ ngang ngực vì 26% dưới cùng bị dải tên che.

```text
SCENE: A rugged beast trapper in a heavy hooded cloak of grey-brown fur and patched leather, face completely lost in the shadow of the hood, standing in a misty pine forest clearing at night. Held up at chest height in both gloved hands, in the exact center of the card, is a large open iron jaw trap with jagged teeth, its worn metal edges catching warm amber light from a small lantern hanging on a low branch. Coils of thick rope and a heavy iron chain are slung across the shoulder, and old beast claws hang from a leather cord around the neck. Behind, between the dark pine trunks, the faint silhouette of a huge prowling beast passes through the moonlit mist, unaware of the trap. Patient, cunning and tense, quiet, not gory.
```

Negative prompt thêm: `gun, rifle, musket, crossbow, bow and arrow, wide-brimmed hat, trapped animal, injured animal`.

### `headhunter`: Thợ săn người

Tên file: `headhunter.webp`. BE và FE đã có vai này (2026-12-16). Ảnh anh trai tạo có thêm tóc trắng dài xõa ra từ mũ trùm, khớp với video `win_headhunter`; prompt dưới đây chưa ghi chi tiết này. Nét riêng là tờ chân dung không mặt và con dao bạc; không có súng (của Thợ săn) hay bẫy (của Thợ săn quái thú).

```text
SCENE: A cunning bounty hunter in a long charcoal-black leather coat with a high collar and a deep hood, face completely lost in shadow, standing in a narrow village alley at night. In the exact center of the card, at chest height, one gloved hand holds up an old parchment bearing only a simple painted portrait of an anonymous hooded figure with no facial features, and no writing at all. The other gloved hand points a slender silver dagger at the portrait, its tip resting on the parchment. A neat coil of rope hangs from the belt and a small leather pouch of gold coins glints at the hip. Far behind, at the misty end of the alley, a crowd of small hooded villagers holding torches gathers in the village square, all turned toward one lone distant silhouette. Dark timber houses with dim lanterns and the large full moon above. Deceitful, patient, coldly calculating, quiet, not gory.
```

Negative prompt thêm: `scroll with writing, noose, hanging body, severed head, skull, gun, rifle, bow and arrow, iron trap, wide-brimmed hat, wolf`.

### `detective`: Thám tử

Tên file: `detective.webp`. BE và FE đã có vai này, anh trai thêm ảnh ngày 2026-12-16. Ảnh khác prompt ở hai chỗ: hai bóng đổ trên mặt bàn chứ không trên tường, và hai tượng gỗ có mặt. Ý chính là so sánh hai người: hai tượng gỗ giống hệt nhau nhưng đổ bóng khác nhau. Nét riêng là kính lúp đồng; không có quả cầu pha lê (của Tiên tri) hay tờ chân dung (của Thợ săn người).

Bản thử đầu bị lỗi (anh trai báo ngày 2026-12-16): phần dưới là hộp đen viền cứng, bóng trên tường to và lệch khỏi hai tượng. Bản dưới đây đặt đèn ngay sau hai tượng để bóng đổ về phía người xem, nằm trên mặt bàn và nối liền chân tượng; dòng `LAYOUT` chung ở mục 3 cũng đổi sang tối dần.

```text
SCENE: A sharp-minded medieval investigator in a long dark slate-blue wool cloak with a short shoulder cape and a deep hood, face completely lost in shadow, standing behind an old wooden desk in a dim timber study at night, leaning slightly forward. In the upper center, at chest height, one leather-gloved hand holds a large round brass magnifying glass, looking down through it at the desk; the other hand is hidden under the cloak. The desk top is seen from slightly above and fills the middle of the card. In the middle of the desk stand two small carved wooden figurines of hooded villagers, side by side with a gap between them, identical in shape and size. The only light in the room is one small lit lantern standing on the desk directly behind the two figurines, between them and the investigator. Because the light is behind them, each figurine casts one shadow straight forward across the desk top toward the viewer. Each shadow starts exactly at the base of its own figurine, lies flat on the wood, is about twice as long as the figurine and has soft edges. The left shadow has the shape of an ordinary hooded person. The right shadow has the shape of a standing wolf with two pointed ears and a long muzzle. The walls behind are dark and plain with no shadows on them. Through a small window in the background, the full moon and misty village rooftops in faint cold blue light. The front of the desk below the shadows fades softly into darkness. Observant, patient, quietly suspicious, calm, not gory.
```

Negative prompt thêm: `shadows on the wall, giant shadow, shadow detached from its figurine, more than two shadows, lantern in front of the figurines, second lantern, candles, hard-edged black rectangle, black bar, black panel at the bottom, horizontal dividing line, crystal orb, magic glow, parchment portrait, deerstalker hat, top hat, smoking pipe, modern detective, trench coat, gun, more than two figurines, real wolf, living animal`.

### `alpha_wolf`: Sói Đầu Đàn

Tên file: `alpha_wolf.webp`. Phải khác lá `werewolf`: con sói khổng lồ đứng bằng bốn chân trên chỏm đá cao, có bầy ở dưới. Dùng lá `werewolf` làm ảnh tham chiếu phong cách.

Ver 1 ra con sói đứng hai chân như người, vẻ mặt bình thản, mắt hổ phách. Anh trai yêu cầu ngày 2026-12-17: đứng bốn chân, hung dữ, mắt đỏ đầy sát khí, chỏm đá cao hơn một chút. Prompt dưới đây đã sửa theo. Ảnh anh trai chọn khác prompt ở hai chỗ: con sói vẫn đứng hai chân trong thế khom người sắp vồ, và trăng cùng bầu trời màu đỏ, nên đây là lá đỏ nhất bộ, sáng hơn mức mục 2 khuyên. Anh trai chốt ngày 2026-12-17: giữ ảnh này.

```text
SCENE: A gigantic feral alpha wolf standing on all four legs on top of a tall jagged mossy crag, a true four-legged beast with a fully animal body, not a humanoid. All four paws are planted firmly on the rock, front claws digging into the edge of the stone. The body is turned three-quarters to the side, shoulders high and muscular, head lowered slightly below the raised hackles and thrust forward toward the viewer, as if about to leap. Thick bristling silver-grey mane, a torn ear and an old scar across the muzzle. The lips are curled back in a savage snarl showing long bare fangs, the brow deeply furrowed. Its narrowed eyes burn deep blood red (#8B1E2D) with a brighter red glint in the center, staring straight at the viewer with pure killing intent; the eyes are the only red in the whole card. The crag rises high: its flat top sits just above the middle of the card, so the whole wolf stands in the upper half, and the steep rock face drops down into the mist below. Directly behind the wolf's head and shoulders the huge full moon forms a pale halo, its cold silver light edging the fur. At the foot of the crag, slightly below the middle of the card and half dissolved in the mist, the small dark silhouettes of two ordinary wolves look up at their leader and cower. Dark timber houses with dim lanterns and dense pine forest far below on both sides. Ferocious, dominant, terrifying, not gory.
```

Negative prompt thêm: `standing on two legs, upright posture, bipedal, humanoid body, human torso, human arms, abs, hands, extra legs, calm expression, closed mouth, amber eyes, yellow eyes, red moon, red lighting, metal crown, armor, clothes, more than three wolves, howling, blood on fur`.

### `wolf_shaman`: Sói Pháp Sư

Tên file: `wolf_shaman.webp`. Nét riêng là hình nhân rơm mang bóng Sói, gợi ý việc biến người thường thành Sói trong mắt Tiên tri. Không có quả cầu pha lê (của Tiên tri), vạc hay lọ thuốc (của Phù thủy).

```text
SCENE: A lean werewolf shaman with dark grey fur, wearing a ragged hooded cloak of feathers and small bones, muzzle barely visible in the shadow of the hood, standing in a moonlit clearing inside a ring of old standing stones. At chest height, in the exact center of the card, one clawed hand holds a small straw doll of a hooded villager; the other hand traces a thin curl of deep crimson (#8B1E2D) smoke around it. The smoke rises behind the doll and takes the soft shape of a wolf's head. Faint carved claw marks glow dimly on the stones. Dense pine forest and mist behind, the full moon above. Occult, deceitful, quiet, not gory.
```

Negative prompt thêm: `crystal orb, cauldron, potion vials, pentagram, letters or runes, pins in the doll, skull, fire`.

### `priest`: Mục Sư

Tên file: `priest.webp`, thêm ngày 2026-12-17, làm cùng cách bằng Chrome headless: PNG 1664×2496 thu về 1024×1536, WebP chất lượng 0,8, 287 KB. PNG gốc ở `card-art-goc/`. Vẫn có dấu ngôi sao nhỏ ở góc dưới bên phải như các lá cũ. Ảnh khác prompt ở chỗ nhà nguyện to như nhà thờ và không có hàng nến. Nét riêng là bình nước bạc và tia nước vàng; không có quả cầu (của Tiên tri) hay lọ thuốc, vạc (của Phù thủy).

```text
SCENE: A solemn village priest in a long cream-white hooded robe with faded gold trim, face completely lost in the shadow of the hood, standing in front of the stone doorway of a small old mountain chapel at night. At chest height, in the center of the card, the left hand holds an ornate round silver flask; the right hand sweeps forward, scattering a bright arc of holy water across the upper half of the card, every droplet glowing soft gold (#F4C97A) in the dark. Where the droplets touch the cold mist, the mist burns away in thin pale steam. A row of small candles flickers on the stone ledge beside the door, the full moon behind the bell tower. Devout, brave, desperate, quiet, not gory.
```

Negative prompt thêm: `crystal orb, potion vials, cauldron, wand, wizard hat, weapon, wolf, readable symbols`.

## 6. Checklist trước khi thả vào repo

- [ ] Đủ 20 file, đúng tên, đúng 1024×1536, WebP dưới 300 KB.
- [ ] Không có chữ hay ký tự giả chữ nào trên ảnh.
- [ ] 26% dưới cùng của mặt trước trống, không có chi tiết quan trọng.
- [ ] Mặt sau không gợi ý vai nào.
- [ ] Không thấy rõ mặt người.
- [ ] Đặt các lá cạnh nhau: cùng khung, cùng chất giấy, cùng tông màu.
