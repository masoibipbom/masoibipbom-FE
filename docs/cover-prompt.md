# Prompt tạo ảnh bìa

Ảnh bìa hiện khi mở game, xem [features/cover.md](features/cover.md). Anh trai tự tạo ảnh.

**Trạng thái (2026-12-15):** anh trai đã gửi một video và một ảnh. File gốc và các bản đã chuyển nằm ở `card-art-goc/` cạnh hai repo:

| File              | Nội dung                                                                               |
| ----------------- | -------------------------------------------------------------------------------------- |
| `cover.mp4`       | Video gốc 720×1280, 4 giây, có tiếng                                                   |
| `cover-dong.webp` | WebP động từ video, 2,9 MB. **Đang dùng** làm `public/cover.webp`                      |
| `cover.gif`       | GIF từ cùng video, 720×1280, 256 màu, 6,0 MB. Không dùng vì nặng gấp đôi và ít màu hơn |
| `cover.png`       | Ảnh tĩnh gốc 898×1752, vẽ theo prompt bên dưới                                         |
| `cover-tinh.webp` | Ảnh tĩnh đã nén, 210 KB                                                                |

Khung đầu và khung cuối của video khác nhau (cuối có sương), nên khi chuyển, 0,6 giây cuối được hòa dần vào 0,6 giây đầu để lặp không giật. Đổi bìa thì chép file muốn dùng đè lên `public/cover.webp`, không cần sửa mã.

## Quy cách file

| Mục        | Giá trị                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------- |
| Tên file   | `public/cover.webp`. Có thể đưa `public/cover.png`, Claude nén sang WebP                        |
| Kích thước | Dọc 9:19.5, khoảng 1080×2340 px                                                                 |
| Bố cục     | 20% trên để trống cho tên game, 25% dưới để trống cho dòng chữ, hai mép không có chi tiết chính |

Đính kèm `public/logo.png` làm ảnh tham chiếu nhân vật.

## Prompt

```text
Vertical mobile game cover art. The same anthropomorphic wolf as the reference logo: shaggy dark grey fur, glowing amber eyes (#E8A33D), coarse brown hooded wool cloak, lowering a pale smiling wooden theatre mask from his face with a sly grin. He stands in the center of a remote medieval mountain village square at night, beside an old stone well. Behind him, hooded villagers with hidden faces gather around a campfire, their long shadows on the cobblestones; one of the shadows is shaped like a wolf. Dark timber houses with moss-covered thatched roofs and hanging lanterns, misty pine forest and mountains, a huge full moon behind his head.
STYLE: antique hand-painted oil painting, visible brush strokes, dark fantasy medieval, mysterious and playful, not gory. Palette: deep midnight blue (#0B1426, #1C3A5E), cool silver moonlight (#C9D6E3), warm amber (#E8A33D) and soft gold (#F4C97A) firelight, aged wood brown (#5A4632).
COMPOSITION: tall vertical 9:19.5, full bleed. The wolf and the moon stay in the middle half of the image. The top 20% is calm dark sky with no details, reserved for a title. The bottom 25% is dark misty cobblestone with no details, reserved for text. Nothing important near the left and right edges.
Avoid: text, letters, numbers, title, watermark, logo, signature, frame, border, modern objects, photorealistic, 3D render, anime, neon colors, blood, gore, identifiable human faces, extra limbs, distorted hands.
```
