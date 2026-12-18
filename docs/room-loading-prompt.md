# Prompt tạo ảnh màn tải vào phòng

Bốn ảnh nền cho màn tải khi vào phòng ("Làng đang lên đèn"). Anh trai yêu cầu ngày 2026-12-18: màn này có 3–4 ảnh phủ kín màn hình, đổi mỗi 4 giây và mờ dần sang ảnh sau, mẹo chơi do FE viết đè lên bảng đen. Anh trai tự tạo ảnh. Màn tải khi mở game dùng nền đêm có sẵn, không cần ảnh mới.

**Trạng thái (2026-12-18):** anh trai đã tạo đủ 4 ảnh, màn tải vào phòng đã dùng (xem [loading-screen.md](features/loading-screen.md)).

- **Bản gốc:** từng nằm ở `scripts/ui/loading-room-1.png` tới `loading-room-11.png`, không đưa vào bản build. Anh trai cho xóa cả 11 file PNG ngày 2026-12-18 cho gọn repo, vì app chỉ dùng bản WebP; cần nén lại thì lấy bản gốc từ lịch sử git (commit trước khi xóa). Anh trai đặt tên `loading-room-N` (khác gợi ý `room-loading-N` bên dưới) và để ở `public/ui/`; Claude dời sang `scripts/ui/` cùng ngày để PNG không vào bản build. Cỡ: ảnh 1, 2, 4 là 830×1896; ảnh 3 là 1080×2340.
- **Bản dùng:** `public/ui/loading-room-1.webp` tới `loading-room-4.webp`, rộng 830 px (ảnh 3 thu từ 1080 còn 830×1798, nên tỉ lệ hơi khác ba ảnh kia), WebP chất lượng 0,9 như nền đêm (vùng tối mịn dễ bị vệt màu ở chất lượng thấp hơn). Dung lượng 111 KB, 145 KB, 108 KB, 160 KB. Nén bằng canvas của Chrome headless qua CDP; script nằm ngoài repo.
- **Nội dung theo số file** (thứ tự khác các mục prompt bên dưới): 1 là con sói hòa vào khói, 2 là quảng trường lúc lên đèn, 3 là dân làng quanh đống lửa, 4 là bình minh trên làng. Cả bốn đều có 50% phía dưới gần đen, hợp với bố cục bảng ở nửa dưới.

Thế giới theo bộ nhận diện của video cutscene ở repo BE (`../masoibipbom-BE/docs/cutscene-prompt.md`, mục 3), để ảnh cùng một làng với cảnh 3D và video. Nét vẽ theo yêu cầu của anh trai ngày 2026-12-18: phong cách giống _Clair Obscur: Expedition 33_, cùng không khí với [nền đêm](night-backdrop-prompt.md) (sơn dầu và than chì trên nền gần đen, khói tối, ánh đỏ thẫm và bạc lạnh). Như prompt nền đêm, prompt chỉ tả không khí, không nhắc tên game đó. Một ảnh có con sói hòa vào màu khói của màn (ảnh 2, anh trai yêu cầu cùng ngày).

## Bộ ảnh mới: 11 cặp ảnh và mẹo (trắng đen)

Anh trai yêu cầu ngày 2026-12-18: bốn ảnh cũ chưa đẹp, làm bộ mới theo ảnh mẫu anh gửi (chân dung cận mặt, trắng đen kiểu tranh vẽ, một điểm nhấn đỏ, nét giống _Clair Obscur: Expedition 33_, bỏ tên game trong ảnh mẫu). Mỗi ảnh đi với đúng một mẹo; danh sách mẹo và cách bật dần ở [loading-screen.md](features/loading-screen.md#mẹo).

- Prompt chỉ tả nét vẽ, không nhắc tên game nào, không chép nhân vật hay mặt nạ của game khác. Anh trai từng muốn ảnh 1 là Geralt xứ Rivia; Claude không viết prompt cho nhân vật có bản quyền, thay bằng một thợ săn đội mũ trùm, đeo nỏ.
- Ảnh 2 anh trai đổi hai lần: từ người nửa sói sang người trùm áo kiểu lá bài tarot, rồi chỉ còn con sói.
- **Tên file:** anh trai đặt ảnh gốc ở `scripts/ui/` (nén xong thì có thể xóa PNG, như bộ `loading-room` ngày 2026-12-18), Claude nén WebP thành `public/ui/room-slide-<id>.webp` rồi bật cờ `ready` của cặp đó trong `src/loading/room-slides.ts`.
- **Trạng thái (2026-12-18):** chưa có ảnh nào.

| Số  | `id`            | Nội dung                   |
| --- | --------------- | -------------------------- |
| 1   | `headhunter`    | Thợ săn và tờ truy nã      |
| 2   | `werewolf`      | Con sói                    |
| 3   | `witch`         | Phù thủy và hai bình thuốc |
| 4   | `lovers`        | Đôi tình nhân              |
| 5   | `night-screens` | Màn hình trong đêm         |
| 6   | `guard`         | Bảo vệ                     |
| 7   | `seer`          | Tiên tri                   |
| 8   | `fool`          | Gã hề                      |
| 9   | `tie-vote`      | Hòa phiếu                  |
| 10  | `dawn`          | Bình minh                  |
| 11  | `alpha-wolf`    | Sói Đầu Đàn                |

### Phần dùng chung của bộ mới

Dán vào cuối mỗi prompt bên dưới. Kích thước và bố cục như mục Quy cách file của bộ cũ bên dưới: dọc 9:19.5, chủ thể ở 55% phía trên.

```text
COMPOSITION: tall vertical 9:19.5, 1080x2340, full bleed. Extreme close-up portrait filling the upper 55% of the frame. The lower 45% dissolves into near-black (#050608) shadow and loose dark brush strokes, calm and empty, so a dark text panel placed there stays readable.
STYLE: monochrome painterly digital illustration, almost entirely black, white and charcoal grey. Expressive dry-brush and palette-knife strokes, fine scratchy white line work, long flowing hair strands drawn as loose sweeping lines that frame the face. Smooth sculpted planes on the face, high contrast between soft light greys and deep blacks, subtle paper grain. The ONLY color in the image is a single vivid red accent (from deep crimson #8B1E2D to bright coral red #FF6B5E); everything else stays strictly greyscale. Some red elements in the foreground are large and out of focus with soft bokeh blur, others small and sharp, giving cinematic depth. Melancholic, elegant, mysterious, dark fantasy, Belle Epoque mood, minimalist.
Avoid: any text, letters, title, logo, watermark, signature, frame, border, UI, extra colors besides the red accent, colorful skin, gore, blood splatter, modern objects, cartoon style, anime style, 3D render look, photorealistic photo, lens flare.
```

Ảnh không phải chân dung cận mặt (1, 2, 5, 6, 8, 9, 10, 11): trong phần COMPOSITION, thay câu "Extreme close-up portrait filling the upper 55% of the frame." bằng "The subject fills the upper 55% of the frame." để công cụ không ép thành cận mặt.

### Ảnh 1: Thợ săn và tờ truy nã (`headhunter`)

```text
Cinematic wide shot from a low angle behind a lone monster hunter standing at the edge of a dark medieval village at night, seen entirely from the back. He wears a long weathered hooded cloak with a torn hem moving in the wind, the hood up so his head is only a dark silhouette. A crossbow is strapped across his back and an unlit iron lantern hangs from his belt. His right hand is raised, holding a torn wanted poster freshly ripped from a wooden post: the poster shows only a rough black ink sketch of a snarling wolf head and smudged, illegible marks, no readable letters. The poster is the brightest element, pale parchment catching cold moonlight. Beyond him, a narrow cobbled street leads to dark timber houses half dissolved into charcoal smoke, under a huge pale moon. Strong rule-of-thirds framing: the hunter on the left third, the poster near the center of the upper half, deep empty shadow below. A few red embers drift through the air, some large and blurred in the foreground. Lonely, tense, the calm before the hunt.
```

### Ảnh 2: Con sói (`werewolf`)

```text
A huge black wolf sitting perfectly upright and symmetrical in the center of the frame, facing the viewer, like the iconic animal on an old tarot card. Its thick fur is drawn with loose sweeping dry-brush strokes and fine scratchy white lines, the edges of the fur dissolving into dark charcoal smoke. The head is held high and still, the muzzle and ears catching a thin cold silver rim light, while most of the body stays in deep shadow. Its two eyes glow red, the brightest points in the image. Behind its head, a large pale full moon forms a halo, with thin engraved geometric lines and a crescent motif around it like an ornate tarot border made of light, not a drawn frame. Red embers drift around the wolf, some large and blurred in the foreground. Silent, majestic, menacing, watching the village from the dark.
```

### Ảnh 3: Phù thủy và hai bình thuốc (`witch`)

```text
Extreme close-up of an old witch's face in three-quarter view, deep wrinkles drawn with fine white scratchy lines, eyes covered by a thin black lace veil. Below her face, her bony hands hold two small glass vials close to her lips: one clear, one filled with glowing red liquid, the only bright color in the image. Long white hair falls like brush strokes across the frame. A few red droplets float upward in the air, some blurred in the foreground. Calm, wise, dangerous, choosing who lives and who dies.
```

### Ảnh 4: Đôi tình nhân (`lovers`)

```text
Extreme close-up of two faces in profile, foreheads almost touching, eyes closed, seen against black. Both wear smooth white porcelain masks covering only the lower half of the face, engraved with matching fine geometric lines. A thin red thread wraps loosely around both of their necks and drifts between them, tying them together. Their long grey hair intertwines in sweeping brush strokes. A few red petals fall around them, some large and blurred close to the viewer. Tender, tragic, fated: if one falls, the other falls too.
```

### Ảnh 5: Màn hình trong đêm (`night-screens`)

```text
A dark circle of hooded villagers sitting in silence at night, seen from above. Every head is bowed, faces hidden in shadow, each lit only from below by the faint cold glow of a small rectangle of light held in their hands. One single glow among them is red. Smoke and darkness swallow the edges of the circle. Secretive, tense, everyone could be anyone.
```

### Ảnh 6: Bảo vệ (`guard`)

```text
A tall cloaked guardian seen from behind, standing still in front of a small sleeping house at night, holding a large round battered shield raised before the door. The shield is engraved with thin geometric lines and a crescent moon. Red embers drift around the shield's edge, some blurred in the foreground. Watchful, protective, solitary.
```

### Ảnh 7: Tiên tri (`seer`)

```text
Extreme close-up of an old seer's hands cupping a crystal orb, her face above hidden under a hood, only her lips visible. Inside the orb, swirling grey mist with no clear shape, and a single faint red glint deep inside. Fine scratchy white lines on her knuckles and the glass. Mysterious, uncertain, the answer veiled in fog.
```

### Ảnh 8: Gã hề (`fool`)

```text
A lone jester seen from the side, standing on a wooden gallows platform at night, looking up at an empty noose with a crooked grin painted on a cracked white mask. His patched costume is drawn in loose dry-brush strokes, a single red bell on his hat. A few red petals fall around him. Unsettling, theatrical, he wants to be hanged.
```

### Ảnh 9: Hòa phiếu (`tie-vote`)

```text
Close view of many raised hands in the dark village square, half of them pointing left, half pointing right, perfectly balanced. Behind them an empty gallows stands under the moon. One hand in the foreground is turning mid-motion, changing its direction, marked by a thin red thread around the wrist. Tense, divided, undecided.
```

### Ảnh 10: Bình minh (`dawn`)

```text
A lone figure seen from behind reading a long scroll of names at dawn in an empty village square. The dim grey light of early morning barely touches the rooftops; mist covers the ground. A single red petal lies on the cobblestones at the reader's feet. Quiet, mournful, nobody knows how they died.
```

### Ảnh 11: Sói Đầu Đàn (`alpha-wolf`)

```text
A massive alpha wolf standing on a rock above a pack of smaller dark wolves, its head raised in a howl toward a huge pale moon. Its fur is drawn in sweeping dry-brush strokes; a jagged scar across its muzzle. Its eyes glow red, the brightest points in the image, while the pack below is only dark silhouettes. Powerful, commanding, the voice of the pack.
```

### Khi công cụ từ chối prompt của bộ mới

- Ảnh 2 và 11 bị chặn vì chữ wolf: đổi `wolf` thành `dark wild canine`; vẫn bị chặn thì tả "the silhouette of a giant wolf formed by dark swirling smoke".

## Bộ ảnh cũ (đang dùng)

### Quy cách file

| Mục        | Giá trị                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Tên file   | `scripts/ui/room-loading-1.png` tới `room-loading-4.png` (PNG hoặc JPG). Claude nén sang WebP đặt vào `public/ui/`          |
| Kích thước | Dọc 9:19.5, khoảng 1080×2340 px                                                                                             |
| Bố cục     | Chủ thể nằm ở 55% phía trên. 45% phía dưới tối và yên, vì bảng đen có mẹo và thanh tải sẽ nằm ở đó                          |
| Chữ        | Không có chữ, logo hay watermark trong ảnh. Mẹo do FE viết                                                                  |
| Đồng bộ    | Bốn ảnh cùng nét vẽ, cùng độ tối, để lúc mờ dần sang nhau không bị giật tông. Nên tạo cùng một phiên, giữ nguyên phần STYLE |

Bố cục bảng ở nửa dưới anh trai đã chốt ngày 2026-12-18.

### Phần dùng chung

Dán đoạn này vào cuối mỗi prompt bên dưới.

```text
COMPOSITION: tall vertical 9:19.5, 1080x2340, full bleed. The subject sits in the upper 55% of the frame. The lower 45% fades into deep shadow, dark and calm with no detail, so a dark text panel placed there stays readable.
STYLE: elegant dark fantasy oil painting in the manner of a moody Belle Epoque inspired game title screen: almost black canvas (#050608) with layered oil paint and charcoal brushwork, smeared wet paint, dry brush scratches, faint canvas grain, soft swirling smoke. Low contrast, deep charcoal greys, a faint deep crimson tint (#3a0d14 to #8B1E2D) drifting through the smoke on one side and a cold silver tint (#C9D6E3) on the other. Only small warm light sources (lanterns, fire) glow amber (#E8A33D), softly, never bright. Painterly, melancholic, theatrical, cinematic, matte. Same remote medieval mountain village in every image: dark timber houses with moss-covered thatched roofs, hanging lanterns, a cobbled square with a stone well, dense pine forest, misty distant mountains, all half dissolved into dark painted smoke.
Avoid: text, letters, numbers, logo, watermark, signature, frame, border, UI, close-up faces, recognizable faces, gore, modern objects, bright white sky, oversaturated colors, cartoon style, 3D render look, lens flare.
```

### Ảnh 1: Quảng trường lúc lên đèn

```text
A quiet medieval village square at dusk turning to night, seen from a slightly high angle. A round stone well stands in the middle of the cobbled square. Warm amber lanterns are being lit one by one along the dark timber houses, their glow reflecting on wet cobblestones. A huge pale full moon rises above misty pine forest and distant mountains. Thin fog drifts between the houses. No people, peaceful but slightly uneasy atmosphere.
```

### Ảnh 2: Con sói hòa vào khói

```text
The head and shoulders of a huge werewolf emerge from the dark painted smoke, seen in three-quarter profile, so large it fills the upper part of the frame. Its fur is not drawn as fur but as the same swirling oil paint and charcoal strokes as the smoke around it, so the wolf dissolves into the background: the left side of its body bleeds into deep crimson smoke, the right side into cold silver mist. Only the edge of the muzzle, the ears and a few strands of fur catch a thin silver rim light. Its single visible eye glows deep crimson, the brightest point in the image. Far below, tiny amber lights of a sleeping medieval village and pine forest. Haunting, majestic, silent.
```

### Ảnh 3: Dân làng quanh đống lửa

```text
A small group of hooded villagers in coarse brown and grey wool cloaks sit in a circle around a crackling campfire in a cobbled village square at night, seen from behind and from a distance so no faces are visible. The amber firelight paints their backs and the nearby timber houses; long shadows stretch across the stones. Behind them the night dissolves into dark charcoal smoke with a pale silver full moon. Tense, secretive mood, as if they are whispering suspicions.
```

### Ảnh 4: Bình minh trên làng

```text
Early dawn over a remote medieval mountain village, seen from a hillside above. Soft peach (#F2B48C) and warm gold (#F4C97A) light breaks over misty mountains and touches the moss-covered thatched roofs, while the valley and the pine forest are still in cool blue shadow. Thin smoke rises from a few chimneys, a few lanterns are still glowing. A lone crow flies across the pale sky. Calm, hopeful but gloomy morning after a long night.
```

Ảnh 4 sáng hơn ba ảnh kia. Muốn bốn ảnh cùng độ tối thì thêm vào cuối prompt: "keep the dawn light dim and hazy, most of the frame still dark charcoal".

### Khi công cụ từ chối prompt

Repo BE đã gặp bộ lọc nội dung chặn prompt có Sói (`cutscene-prompt.md`, mục 8). Nếu ảnh 2 bị chặn thì thay "a huge werewolf" bằng "a huge dark wolf". Vẫn bị chặn thì thay cả câu đầu bằng "the shape of a giant wolf head formed by swirling dark smoke".
