# Prompt tạo ảnh nền đêm

Ảnh nền tĩnh cho nền đêm dùng chung ngoài phòng (màn intro, menu chính, màn nhập tên, thư viện vai trò), xem [features/main-menu.md](features/main-menu.md#nền-đêm-dùng-chung). Anh trai muốn nền đen có họa tiết giống không khí nền màn tiêu đề của _Clair Obscur: Expedition 33_ (yêu cầu ngày 2026-12-18). Prompt chỉ mượn không khí (nét sơn dầu, than chì và khói tối trên nền đen), không nhắc tên game đó. Anh trai tự tạo ảnh.

**Trạng thái (2026-12-18):** anh trai đã tạo ảnh và đang dùng.

- **Bản gốc:** `scripts/ui/night-backdrop.png`, 852×1847, 1,9 MB, không đưa vào bản build. Tên gốc là `Midnight smoke, crimson and silver.png`, Claude đổi tên theo ý anh trai ngày 2026-12-18, rồi dời từ `scripts/logo/` sang `scripts/ui/` cùng ngày.
- **Bản dùng:** `public/ui/night-backdrop.webp`, cùng cỡ, 55 KB, nén WebP chất lượng 0,9 bằng canvas của Chrome headless (script nằm ngoài repo). Không dùng bản 0,8 (17 KB) vì vùng tối mịn dễ bị vệt màu.
- Ảnh nhỏ hơn cỡ đề xuất 1080×2340 nên trên màn iPhone bị phóng to; với khói mờ thì khó thấy, nhưng chưa xem trên máy thật.
- Ảnh thay cho lớp khói vẽ bằng gradient CSS trước đó.

Hạt bay không nằm trong ảnh: code vẽ đè lên trên, nên prompt cấm hạt, cánh hoa và đốm sáng.

## Quy cách file

| Mục        | Giá trị                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------- |
| Tên file   | Gửi PNG hoặc JPG; Claude nén sang WebP để đưa vào `public/`                                 |
| Kích thước | Dọc 9:19.5, khoảng 1080×2340 px                                                             |
| Bố cục     | Cột giữa (60% bề rộng, từ 10% tới 80% chiều cao) tối và yên để logo vàng và chữ menu dễ đọc |

## Prompt

```text
Abstract dark painterly background texture for a vertical mobile game title screen. Almost pure black (#050608) canvas covered with subtle layered oil paint and charcoal brushwork: soft swirling smoke-like strokes, smeared wet paint, dry brush scratches and faint canvas grain, all in very dark charcoal greys (#16181c to #2a2d33), barely visible, low contrast, like an old dark oil painting seen in a dim theatre.
Large soft smoky shapes drift diagonally from the lower left to the upper right. The left third carries a very faint deep crimson tint (#3a0d14) inside the smoke, the right third a very faint cold silver tint (#3a4048). Gentle vignette, edges darker than the center.
COMPOSITION: tall vertical 9:19.5, 1080x2340, full bleed. The central column (middle 60% width, from 10% to 80% of the height) stays darker and calmer, with no strong strokes, so a gold logo and menu text placed there stay readable.
STYLE: fine art texture, painterly, moody, elegant dark fantasy, cinematic, matte, no glow.
Avoid: particles, petals, sparks, stars, bokeh, light sources, bright spots, objects, characters, faces, buildings, text, letters, logo, watermark, frame, border, high contrast, saturated colors, blue tint, noise artifacts, gradient banding.
```

Mã màu trong prompt: `#050608` là `--color-void`. Các màu xám, đỏ và bạc rất tối còn lại do Claude chọn cho riêng ảnh, không phải token, vì ảnh không đọc được biến CSS.
