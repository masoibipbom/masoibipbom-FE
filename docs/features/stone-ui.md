# Giao diện đá rêu

> **Trạng thái:** bản đầu xong ngày 2026-12-14. Ngày 2026-12-16 đổi khung sang gỗ sẫm viền sắt và thêm texture cho nút, ô nhập; đã xem bằng trình duyệt trong app Claude ở khổ 390×844 với dữ liệu giả, BE không chạy. **Chưa thử trên iPhone thật.**

## Mục đích

Cho mọi màn hình 2D dùng chung một phong cách hợp với game. Nút là phiến đá cổ phủ rêu, khối nội dung là tấm gỗ sẫm nẹp sắt (anh trai chốt ngày 2026-12-16, áp dụng toàn bộ game, nền đặc), tiêu đề có thanh phân cách hai bên. Toàn app dùng một font là Texturina. Anh trai chốt các lựa chọn này ngày 2026-12-14.

Đây là phần thuần giao diện: không dùng message WebSocket nào và không đổi hành vi của màn hình.

## Thành phần

Cách dùng chi tiết nằm ở [shared-functions.md](../shared-functions.md), mục _Component_.

| Component                         | Hình dạng                                                                                                                                                              |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                          | Phiến đá sần viền mấp mô, rêu trên mép (`::before`), chữ khắc. Vùng sau chữ được làm tối. Bấm thì lún 3px. `aria-pressed="true"` giữ trạng thái lún, chữ sáng hổ phách |
| `Panel`                           | Ván gỗ sẫm phủ lớp tối, nẹp sắt bốn cạnh và tấm ốp góc có đinh tán (`::before` với `border-image`)                                                                     |
| `Field`                           | Rãnh khoét lõm vào gỗ. Viền đỏ sói khi `aria-invalid`                                                                                                                  |
| `Title`, `Heading`                | Chữ Texturina đậm, hai bên là thanh phân cách Kenney (bên phải lật ngược)                                                                                              |
| Sheet phòng chờ, thanh mã phòng   | Dùng lại kiểu `Panel` bằng `composes: panel from '…/Screen.module.css'`                                                                                                |
| Công tắc, nhãn người chơi, banner | Rãnh đá, nền đá, màu lấy từ token đá rêu                                                                                                                               |

Bảng màu: `--color-moss`, `--color-moss-deep`, `--color-stone` và `--color-stone-dark` thêm vào `tokens.css`. Font: `--font-game`.

## Tài nguyên và giấy phép

| File                                                                  | Nguồn                                                                                                                                                     | Giấy phép                                      |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `public/ui/{wood,stone,iron-frame,moss-wide,moss-small}.png`          | Claude vẽ bằng `node scripts/make-ui-textures.mjs`, màu lấy từ `tokens.css`                                                                               | Không dùng tài nguyên ngoài                    |
| `public/ui/panel-border.png`                                          | Kenney _Fantasy UI Borders_ 1.0, `panel-border-008.png`, phóng to 4 lần (192×192). **Không còn dùng** từ ngày 2026-12-16, giữ lại chờ anh trai quyết định | CC0 (`public/ui/License.txt`)                  |
| `public/ui/divider.png`                                               | Cùng pack, `PNG/Default/Divider Fade/divider-fade-004.png`, phóng to 4 lần (384×56)                                                                       | CC0                                            |
| `public/fonts/texturina/texturina-{latin,latin-ext,vietnamese}.woff2` | Texturina (Omnibus-Type) tải từ Google Fonts, trục `wght` 400–700, chia theo `unicode-range`                                                              | SIL OFL 1.1 (`public/fonts/texturina/OFL.txt`) |

- Anh trai tải pack Kenney tay ngày 2026-12-14 và chọn khung số 008 cùng thanh `divider-fade-004`. Chỉ chép 2 file này, không chép cả pack.
- Sprite gốc chỉ 48×48 và 96×14 px. Ảnh được phóng to bằng nội suy láng giềng gần nhất để nét giữ sắc trên màn Retina. Thông số 9-slice (`32 / 12px`) tính theo ảnh đã phóng to.
- Ảnh Kenney là nét trắng, chỉ dùng làm **mask**. Màu thật lấy từ token, nên đổi màu khung không cần sửa ảnh.
- Tổng dung lượng font khoảng 99 KB, ảnh khoảng 3 KB.

## Texture và độ dễ đọc

- `wood.png` và `stone.png` chỉ chứa mảng tối/sáng trong suốt, màu nền do CSS quyết định. Đổi màu gỗ hay đá không cần vẽ lại ảnh.
- Ảnh vẽ gấp đôi kích thước hiển thị cho màn Retina: gỗ 320×240, đá 160×160, góc khung sắt 42px. Ảnh gỗ và đá lặp liền mạch.
- **Chữ được ưu tiên hơn vân** (anh trai góp ý ngày 2026-12-16 là bản đầu khó đọc): gỗ phủ lớp tối `--panel-veil` 60%, nút có vùng elip tối sau chữ, đá không có vết nứt.
- `Panel` đặt lại `--color-mist` sáng hơn cho mọi chữ phụ bên trong.
- `Panel` không còn `backdrop-filter`. `isolation: isolate` giữ khung sắt nằm trên nền gỗ và dưới nội dung.
- Texture màu cố định (sắt, rêu) đọc `tokens.css` lúc chạy script. Đổi các màu đó trong `tokens.css` thì chạy lại script.

## Hỗ trợ trình duyệt

- **Khung `Panel`** dùng `border-image`, không cần tiền tố hay `@supports`.
- **Thanh phân cách** dùng `mask` (Chrome 120+, Safari 15.4+).
- Font khai báo `font-display: swap`: lúc font chưa tải xong thì chữ hiện bằng Georgia/serif.

## Khả năng truy cập

- Nút cao tối thiểu 44px (`size="sm"`) hoặc 48px (mặc định). Focus bàn phím có viền hổ phách.
- Tỉ lệ tương phản tính từ điểm ảnh texture ghép với màu nền (trung vị): trên vùng tối của nút, chữ trăng 8,6:1, chữ nắng sớm 8,1:1, tên cặp đôi 4,6:1, tên đồng bọn Sói 4,5:1; trên gỗ, chữ phụ 7,5:1, chữ trăng 9,9:1, tên cặp đôi và đồng bọn 5,3:1. Chưa đo cho nút bị khóa, nút đỏ và chữ trong ô nhập.
- Khi máy bật `prefers-reduced-motion`, hiệu ứng lún và đổi rêu không chuyển động.
- Hoa văn đặt `aria-hidden`. Thẻ `h1`/`h2` vẫn chỉ chứa chữ tiêu đề.

## Kiểm thử

- Ngày 2026-12-16 đã xem: trang chủ, phòng chờ (sheet đóng và mở), lượt Sói, bỏ phiếu, hết ván, xem lại vai, thư viện vai, chat mẫu, cuốn phim, màn lỗi kết nối.
- Thay đổi thuần giao diện nên không có unit test mới. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` đều qua.
- Đã xem bằng Chrome trong Claude (khổ 375 và 390 px) các màn: màn chính, phòng chờ có sheet mở, bảng cài đặt (chip quản trò, nút +/−, công tắc), thanh mã phòng. Chưa xem `JoinScreen` và `EndNotice` sau khi đổi. Lớp QR làm lại theo chủ đề ngày 2026-12-14 rồi bỏ ngày 2026-12-15; mã QR nay nằm ở đầu trang phòng chờ, xem [lobby.md](lobby.md).
- **Chưa thử trên iPhone thật:** `border-image` và texture trên Safari iOS, độ nét khung trên Retina, tốc độ tải font qua 4G.

## Giới hạn

- Thanh kéo của sheet phòng chờ (`Lobby.tsx`, nút `handle`) vẫn là `<button>` riêng, vì đó là tay nắm mở sheet chứ không phải nút hành động.
- Nhãn tên trên đầu nhân vật trong cảnh 3D (`scene/Avatar.module.css`) mới đổi theo font, chưa đổi kiểu dáng.
- Trên màn hẹp, thanh phân cách của `Title` co lại và chỉ còn phần hoa văn để tên game giữ trên một dòng.
