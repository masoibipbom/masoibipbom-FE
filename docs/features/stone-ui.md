# Giao diện đá rêu

> **Trạng thái:** xong ngày 2026-12-14. Đã xem trong Chrome ở khổ 375×812 và 390×844 với BE chạy local. **Chưa thử trên iPhone thật.**

## Mục đích

Cho mọi màn hình 2D dùng chung một phong cách hợp với game. Nút là phiến đá cổ phủ rêu, khối nội dung là phiến đá tối có khung hoa văn Kenney, tiêu đề có thanh phân cách hai bên. Toàn app dùng một font là Texturina. Anh trai chốt các lựa chọn này ngày 2026-12-14.

Đây là phần thuần giao diện: không dùng message WebSocket nào và không đổi hành vi của màn hình.

## Thành phần

Cách dùng chi tiết nằm ở [shared-functions.md](../shared-functions.md), mục _Component_.

| Component                         | Hình dạng                                                                                                                                    |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                          | Phiến đá viền mấp mô, thảm rêu trên mép (`::before`), chữ khắc. Bấm thì lún 3px. `aria-pressed="true"` giữ trạng thái lún, chữ sáng hổ phách |
| `Panel`                           | Phiến đá tối mờ, khung Kenney (`::before`) tô màu bằng mask                                                                                  |
| `Field`                           | Rãnh khắc lõm. Viền đỏ sói khi `aria-invalid`                                                                                                |
| `Title`, `Heading`                | Chữ Texturina đậm, hai bên là thanh phân cách Kenney (bên phải lật ngược)                                                                    |
| Sheet phòng chờ, thanh mã phòng   | Dùng lại kiểu `Panel` bằng `composes: panel from '…/Screen.module.css'`                                                                      |
| Công tắc, nhãn người chơi, banner | Rãnh đá, nền đá, màu lấy từ token đá rêu                                                                                                     |

Bảng màu: `--color-moss`, `--color-moss-deep`, `--color-stone` và `--color-stone-dark` thêm vào `tokens.css`. Font: `--font-game`.

## Tài nguyên và giấy phép

| File                                                                  | Nguồn                                                                                                | Giấy phép                                      |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `public/ui/panel-border.png`                                          | Kenney _Fantasy UI Borders_ 1.0, `PNG/Default/Border/panel-border-008.png`, phóng to 4 lần (192×192) | CC0 (`public/ui/License.txt`)                  |
| `public/ui/divider.png`                                               | Cùng pack, `PNG/Default/Divider Fade/divider-fade-004.png`, phóng to 4 lần (384×56)                  | CC0                                            |
| `public/fonts/texturina/texturina-{latin,latin-ext,vietnamese}.woff2` | Texturina (Omnibus-Type) tải từ Google Fonts, trục `wght` 400–700, chia theo `unicode-range`         | SIL OFL 1.1 (`public/fonts/texturina/OFL.txt`) |

- Anh trai tải pack Kenney tay ngày 2026-12-14 và chọn khung số 008 cùng thanh `divider-fade-004`. Chỉ chép 2 file này, không chép cả pack.
- Sprite gốc chỉ 48×48 và 96×14 px. Ảnh được phóng to bằng nội suy láng giềng gần nhất để nét giữ sắc trên màn Retina. Thông số 9-slice (`32 / 12px`) tính theo ảnh đã phóng to.
- Ảnh Kenney là nét trắng, chỉ dùng làm **mask**. Màu thật lấy từ token, nên đổi màu khung không cần sửa ảnh.
- Tổng dung lượng font khoảng 99 KB, ảnh khoảng 3 KB.

## Hỗ trợ trình duyệt

- **Khung `Panel`** dùng `-webkit-mask-box-image` (Chrome, Safari mọi bản) và `mask-border` (Safari 17.2+), theo dữ liệu `mdn/browser-compat-data`. Khối này nằm trong `@supports (-webkit-mask-box-image: none)`. Trình duyệt không hỗ trợ (Firefox) chỉ không có khung, không vỡ bố cục.
- Không viết điều kiện `@supports (mask-border: none) or (-webkit-mask-box-image: none)`. Bộ minify CSS của Vite (lightningcss 1.33) bỏ tiền tố trong biểu thức `or`, làm khung mất trên Chrome. Điều kiện đơn thì giữ nguyên tiền tố.
- **Thanh phân cách** dùng `mask` (Chrome 120+, Safari 15.4+).
- Font khai báo `font-display: swap`: lúc font chưa tải xong thì chữ hiện bằng Georgia/serif.

## Khả năng truy cập

- Nút cao tối thiểu 44px (`size="sm"`) hoặc 48px (mặc định). Focus bàn phím có viền hổ phách.
- Ở 2 trạng thái thường, chữ trên phiến đá đạt tỉ lệ tương phản khoảng 4,4:1 theo tính toán từ mã màu. Con số này chưa đo bằng công cụ.
- Khi máy bật `prefers-reduced-motion`, hiệu ứng lún và đổi rêu không chuyển động.
- Hoa văn đặt `aria-hidden`. Thẻ `h1`/`h2` vẫn chỉ chứa chữ tiêu đề.

## Kiểm thử

- Thay đổi thuần giao diện nên không có unit test mới. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` đều qua.
- Đã xem bằng Chrome trong Claude (khổ 375 và 390 px) các màn: màn chính, phòng chờ có sheet mở, bảng cài đặt (chip quản trò, nút +/−, công tắc), thanh mã phòng. Chưa xem `JoinScreen` và `EndNotice` sau khi đổi. Lớp QR làm lại theo chủ đề ngày 2026-12-14 rồi bỏ ngày 2026-12-15; mã QR nay nằm ở đầu trang phòng chờ, xem [lobby.md](lobby.md).
- **Chưa thử trên iPhone thật:** mask 9-slice trên Safari iOS, độ nét khung trên Retina, tốc độ tải font qua 4G.

## Giới hạn

- Thanh kéo của sheet phòng chờ (`Lobby.tsx`, nút `handle`) vẫn là `<button>` riêng, vì đó là tay nắm mở sheet chứ không phải nút hành động.
- Nhãn tên trên đầu nhân vật trong cảnh 3D (`scene/Avatar.module.css`) mới đổi theo font, chưa đổi kiểu dáng.
- Trên màn hẹp, thanh phân cách của `Title` co lại và chỉ còn phần hoa văn để tên game giữ trên một dòng.
