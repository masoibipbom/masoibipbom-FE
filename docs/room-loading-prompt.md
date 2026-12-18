# Prompt tạo ảnh màn tải vào phòng

Bốn ảnh nền cho màn tải khi vào phòng ("Làng đang lên đèn"). Anh trai yêu cầu ngày 2026-12-18: màn này có 3–4 ảnh phủ kín màn hình, đổi mỗi 4 giây và mờ dần sang ảnh sau, mẹo chơi do FE viết đè lên bảng đen. Anh trai tự tạo ảnh. Màn tải khi mở game dùng nền đêm có sẵn, không cần ảnh mới.

**Trạng thái (2026-12-18):** anh trai đã tạo đủ 4 ảnh, màn tải vào phòng đã dùng (xem [loading-screen.md](features/loading-screen.md)).

- **Bản gốc:** `scripts/ui/loading-room-1.png` tới `loading-room-4.png`, không đưa vào bản build. Anh trai đặt tên `loading-room-N` (khác gợi ý `room-loading-N` bên dưới) và để ở `public/ui/`; Claude dời sang `scripts/ui/` cùng ngày để PNG không vào bản build. Cỡ: ảnh 1, 2, 4 là 830×1896; ảnh 3 là 1080×2340.
- **Bản dùng:** `public/ui/loading-room-1.webp` tới `loading-room-4.webp`, rộng 830 px (ảnh 3 thu từ 1080 còn 830×1798, nên tỉ lệ hơi khác ba ảnh kia), WebP chất lượng 0,9 như nền đêm (vùng tối mịn dễ bị vệt màu ở chất lượng thấp hơn). Dung lượng 111 KB, 145 KB, 108 KB, 160 KB. Nén bằng canvas của Chrome headless qua CDP; script nằm ngoài repo.
- **Nội dung theo số file** (thứ tự khác các mục prompt bên dưới): 1 là con sói hòa vào khói, 2 là quảng trường lúc lên đèn, 3 là dân làng quanh đống lửa, 4 là bình minh trên làng. Cả bốn đều có 50% phía dưới gần đen, hợp với bố cục bảng ở nửa dưới.

Thế giới theo bộ nhận diện của video cutscene ở repo BE (`../masoibipbom-BE/docs/cutscene-prompt.md`, mục 3), để ảnh cùng một làng với cảnh 3D và video. Nét vẽ theo yêu cầu của anh trai ngày 2026-12-18: phong cách giống _Clair Obscur: Expedition 33_, cùng không khí với [nền đêm](night-backdrop-prompt.md) (sơn dầu và than chì trên nền gần đen, khói tối, ánh đỏ thẫm và bạc lạnh). Như prompt nền đêm, prompt chỉ tả không khí, không nhắc tên game đó. Một ảnh có con sói hòa vào màu khói của màn (ảnh 2, anh trai yêu cầu cùng ngày).

## Quy cách file

| Mục        | Giá trị                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Tên file   | `scripts/ui/room-loading-1.png` tới `room-loading-4.png` (PNG hoặc JPG). Claude nén sang WebP đặt vào `public/ui/`          |
| Kích thước | Dọc 9:19.5, khoảng 1080×2340 px                                                                                             |
| Bố cục     | Chủ thể nằm ở 55% phía trên. 45% phía dưới tối và yên, vì bảng đen có mẹo và thanh tải sẽ nằm ở đó                          |
| Chữ        | Không có chữ, logo hay watermark trong ảnh. Mẹo do FE viết                                                                  |
| Đồng bộ    | Bốn ảnh cùng nét vẽ, cùng độ tối, để lúc mờ dần sang nhau không bị giật tông. Nên tạo cùng một phiên, giữ nguyên phần STYLE |

Bố cục bảng ở nửa dưới anh trai đã chốt ngày 2026-12-18.

## Phần dùng chung

Dán đoạn này vào cuối mỗi prompt bên dưới.

```text
COMPOSITION: tall vertical 9:19.5, 1080x2340, full bleed. The subject sits in the upper 55% of the frame. The lower 45% fades into deep shadow, dark and calm with no detail, so a dark text panel placed there stays readable.
STYLE: elegant dark fantasy oil painting in the manner of a moody Belle Epoque inspired game title screen: almost black canvas (#050608) with layered oil paint and charcoal brushwork, smeared wet paint, dry brush scratches, faint canvas grain, soft swirling smoke. Low contrast, deep charcoal greys, a faint deep crimson tint (#3a0d14 to #8B1E2D) drifting through the smoke on one side and a cold silver tint (#C9D6E3) on the other. Only small warm light sources (lanterns, fire) glow amber (#E8A33D), softly, never bright. Painterly, melancholic, theatrical, cinematic, matte. Same remote medieval mountain village in every image: dark timber houses with moss-covered thatched roofs, hanging lanterns, a cobbled square with a stone well, dense pine forest, misty distant mountains, all half dissolved into dark painted smoke.
Avoid: text, letters, numbers, logo, watermark, signature, frame, border, UI, close-up faces, recognizable faces, gore, modern objects, bright white sky, oversaturated colors, cartoon style, 3D render look, lens flare.
```

## Ảnh 1: Quảng trường lúc lên đèn

```text
A quiet medieval village square at dusk turning to night, seen from a slightly high angle. A round stone well stands in the middle of the cobbled square. Warm amber lanterns are being lit one by one along the dark timber houses, their glow reflecting on wet cobblestones. A huge pale full moon rises above misty pine forest and distant mountains. Thin fog drifts between the houses. No people, peaceful but slightly uneasy atmosphere.
```

## Ảnh 2: Con sói hòa vào khói

```text
The head and shoulders of a huge werewolf emerge from the dark painted smoke, seen in three-quarter profile, so large it fills the upper part of the frame. Its fur is not drawn as fur but as the same swirling oil paint and charcoal strokes as the smoke around it, so the wolf dissolves into the background: the left side of its body bleeds into deep crimson smoke, the right side into cold silver mist. Only the edge of the muzzle, the ears and a few strands of fur catch a thin silver rim light. Its single visible eye glows deep crimson, the brightest point in the image. Far below, tiny amber lights of a sleeping medieval village and pine forest. Haunting, majestic, silent.
```

## Ảnh 3: Dân làng quanh đống lửa

```text
A small group of hooded villagers in coarse brown and grey wool cloaks sit in a circle around a crackling campfire in a cobbled village square at night, seen from behind and from a distance so no faces are visible. The amber firelight paints their backs and the nearby timber houses; long shadows stretch across the stones. Behind them the night dissolves into dark charcoal smoke with a pale silver full moon. Tense, secretive mood, as if they are whispering suspicions.
```

## Ảnh 4: Bình minh trên làng

```text
Early dawn over a remote medieval mountain village, seen from a hillside above. Soft peach (#F2B48C) and warm gold (#F4C97A) light breaks over misty mountains and touches the moss-covered thatched roofs, while the valley and the pine forest are still in cool blue shadow. Thin smoke rises from a few chimneys, a few lanterns are still glowing. A lone crow flies across the pale sky. Calm, hopeful but gloomy morning after a long night.
```

Ảnh 4 sáng hơn ba ảnh kia. Muốn bốn ảnh cùng độ tối thì thêm vào cuối prompt: "keep the dawn light dim and hazy, most of the frame still dark charcoal".

## Khi công cụ từ chối prompt

Repo BE đã gặp bộ lọc nội dung chặn prompt có Sói (`cutscene-prompt.md`, mục 8). Nếu ảnh 2 bị chặn thì thay "a huge werewolf" bằng "a huge dark wolf". Vẫn bị chặn thì thay cả câu đầu bằng "the shape of a giant wolf head formed by swirling dark smoke".
