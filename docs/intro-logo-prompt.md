# Prompt tạo logo chữ cho màn intro

Anh trai muốn màn mở game mang không khí màn tiêu đề của _Clair Obscur: Expedition 33_ (yêu cầu ngày 2026-12-18): nền gần đen, hạt bay đỏ và trắng, tên game chữ vàng cổ ở giữa, dòng chữ chạm để vào bên dưới. Logo này anh trai tự tạo.

Prompt chỉ mượn **không khí và cách trình bày** (chữ serif cổ điển mạ vàng sờn, đường kẻ mảnh, nền đen). Prompt không chép logo của game đó: không có tên, con số hay hình riêng của họ, và không nhắc tên game trong prompt. Vị trí của con số "33" được thay bằng trăng lưỡi liềm có vết cào sói, là biểu tượng riêng của Ma Sói Bịp Bợm.

**Trạng thái (2026-12-18):** anh trai đã tạo ảnh, đặt ở `scripts/logo/intro-title.png`, dấu tiếng Việt đúng. Đang dùng ở màn intro, xem [features/cover.md](features/cover.md#logo-intro).

## Quy cách file

| Mục        | Giá trị                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------ |
| Tên file   | Bản gốc `scripts/logo/intro-title.png`. Claude nén sang `public/intro-title.webp`          |
| Kích thước | Vuông 1:1, ít nhất 1254×1254 px                                                            |
| Nền        | Đen thuần `#000000`, hoặc trong suốt nếu công cụ hỗ trợ. Màn intro cũng nền đen            |
| Chữ        | Kiểm tra kỹ dấu tiếng Việt: Ó trong "SÓI", Ị và Ợ trong "BỊP BỢM". Sai dấu thì tạo lại ảnh |

## Prompt

```text
Elegant cinematic game title logo, typographic wordmark, centered on a pure black background (#000000).
TEXT, exact spelling, Vietnamese capitals with diacritics, no other words:
- Main line, very large: "MA SÓI"
- Second line, smaller, widely letter-spaced: "BỊP BỢM"
LAYOUT: stacked and centered. A very thin gold hairline rule sits between the two lines, a little wider than the text, fading out at both ends. Below the text, a large ornamental crescent moon drawn with the same thin elegant strokes, a thin three-line wolf claw slash cutting across it, and a few small broken gold fragments drifting off its right edge.
LETTERING: high-contrast classical serif capitals in a Roman inscription style, sharp wedge serifs, slightly flared stems, a few letters with long refined swashes. Weathered antique gold leaf with soft highlights (#F4C97A), warm mid tones (#E8A33D) and dark bronze shadows, fine hairline cracks, small chips and worn edges, subtle engraved bevel lit softly from above. A faint dark red tint (#8B1E2D) only inside the deepest cracks.
MOOD: melancholic, painterly dark fantasy, premium and restrained.
OUTPUT: square 1:1, the logo fills the middle 80% of the width, generous empty black margins, crisp edges, high resolution.
Avoid: background scenery, frame, border, badge, round emblem, shield, extra words, wrong or missing Vietnamese diacritics, extra letters, numbers, watermark, signature, strong glow halo, shiny 3D chrome, neon, plastic look, blood splatter.
```

## Nếu công cụ vẽ sai dấu tiếng Việt

Nhiều công cụ tạo ảnh hay vẽ sai dấu. Tạo lại vài lần mà vẫn sai thì có hai cách, anh trai chọn:

1. Tạo ảnh chỉ có phần trang trí (đường kẻ và trăng lưỡi liềm), bỏ dòng `TEXT`, thêm `no text, no letters` vào `Avoid`. FE viết chữ bằng font Cormorant Unicase có sẵn, tô màu vàng.
2. Sửa dấu bằng công cụ chỉnh ảnh rồi gửi lại.
