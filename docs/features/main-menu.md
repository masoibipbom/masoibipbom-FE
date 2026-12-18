# Menu chính

Anh trai yêu cầu ngày 2026-12-18: menu kiểu màn tiêu đề của _Clair Obscur: Expedition 33_ (nền đen, logo ở giữa, danh sách mục chữ, mục đang chọn có khung vàng mảnh), và **chỉ tải làng 3D khi vào phòng**. Chỉ mượn cách trình bày, không chép logo hay hình của game đó.

## Màn hình và luồng

Route `/`, [HomeScreen.tsx](../../src/screens/HomeScreen.tsx). Mở game lần đầu thì qua màn intro trước, chạm vào thì menu hiện tại chỗ, xem [cover.md](cover.md#màn-intro).

Bốn mục, từ trên xuống (anh trai chốt; game chạy trên web nên không có mục Thoát):

| Mục              | Khi chạm                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| Tạo phòng        | Mở khung đá "Tạo phòng mới": ô "Tên của bạn" và nút **Tạo phòng**. Tạo xong thì sang `/room/<mã>` |
| Vào phòng        | Mở khung đá "Vào phòng có sẵn": ô "Mã phòng" và nút **Tiếp tục**, sang `/join/<mã>` như trước     |
| Thư viện vai trò | Sang `/roles`. Thay nút hình cuốn sách cũ                                                         |
| Cài đặt          | Mở lớp phủ Cài đặt sẵn có (`SettingsDialog`). Thay nút bánh răng ở góc trang chủ                  |

- **Khung đá nổi giữa màn** (anh trai chốt): dùng `Dialog` dùng chung, cùng kiểu với lớp phủ Cài đặt. Chạm ra ngoài khung hoặc bấm Esc để đóng. Mỗi lần mở, ô nhập trống lại. Kiểm tra tên, mã phòng và câu báo lỗi giữ nguyên như form cũ, xem [lobby.md](lobby.md).
- **Nút là ảnh anh trai tạo** (ngày 2026-12-18): thanh đá đen viền bạc sứt mẻ, hai đầu vát nhọn, nhánh cây khô ở góc trái. Bản gốc `scripts/ui/menu-button.png` (2172×724, nền trong suốt; tên gốc `Weathered Dark Fantasy Button.png`), bản dùng `public/ui/menu-button.webp` (cắt sát phần có hình, thu còn 75%, 1567×155, WebP chất lượng 0,9, 60 KB). Hai bản SVG tự vẽ trước đó đã bỏ.
- **Kéo giãn kiểu 9-slice** bằng `border-image`: giữ nguyên 400 px đầu trái (nhánh cây) và 80 px đầu phải (mũi vát) theo tỷ lệ chiều cao nút, chỉ kéo giãn đoạn giữa. Nhờ vậy nút dài ngắn khác nhau mà nhánh cây và mũi vát không bị méo.
- **Khung ở mọi mục** (anh trai chốt lại ngày 2026-12-18 khi được hỏi, dù ảnh mẫu chỉ có khung ở mục đang chọn). Bốn thanh rộng bằng mục dài nhất (lưới `width: max-content`), cao `2.9rem`, chữ căn giữa.
- **Mục đang chọn:** mục đang được chạm, đang có khung đá mở, đang được chọn bằng bàn phím, hoặc đang được di chuột (máy có chuột) thì ảnh nút sáng lên (`filter: brightness`) kèm quầng sáng mờ, chữ trắng và phát sáng nhẹ. Các mục khác hơi tối hơn ảnh gốc một chút.
- Các mục hiện dần lần lượt, mỗi mục cách nhau 0,08 giây. Bật giảm chuyển động thì hiện ngay.
- Góc trên bên phải chỉ còn nút loa (`CornerSoundToggle settings={false}`), vì Cài đặt đã nằm trong menu.
- Huy hiệu `GameTitle` không còn được màn nào dùng. Component và `public/game-title.webp` vẫn còn, chờ anh trai quyết định.

## Nền đêm dùng chung

[NightBackdrop.tsx](../../src/backdrop/NightBackdrop.tsx) gắn trong `App.tsx` cho **mọi trang trừ trang phòng**, theo trang đang hiện chứ không theo URL ([shown-page.ts](../../src/app/shown-page.ts)), nên lúc trang menu còn đang đóng sau khi bấm Tạo phòng thì nền đêm vẫn còn: màn intro, menu chính, màn nhập tên (`/join`) và thư viện vai trò (`/roles`).

- Nền đen `--color-void` (token thêm ngày 2026-12-18) phủ ảnh `public/ui/night-backdrop.webp` (khói sơn dầu, trái ánh đỏ thẫm, phải ánh bạc) và viền tối quanh mép. Ảnh trôi rất chậm (dời 2%, phóng 4% trong 22 giây rồi quay lại), chỉ đổi `transform`. Ảnh chưa tải xong thì thấy nền đen; ảnh hiện dần trong 2,4 giây.
- Hạt bay vẽ bằng canvas 2D trong [EmberCanvas.tsx](../../src/backdrop/EmberCanvas.tsx), không thêm thư viện. Hạt đỏ máu dồn về bên trái, hạt trắng ánh trăng dồn về bên phải. Hạt bay lên, lắc ngang, xoay lật như cánh hoa, mờ dần khi gần mép trên.
- Chuyển giữa các màn ngoài phòng thì nền không gắn lại, nên hạt bay liền mạch.

[TitleStage.tsx](../../src/backdrop/TitleStage.tsx) là khung bố cục chung của màn intro và menu: logo `intro-title.webp` cách mép trên 13% chiều cao màn (cộng vùng an toàn), rộng `min(84vw, 24rem, 40dvh)`, nội dung bên dưới. Hai màn dùng chung khung này nên logo nằm đúng một chỗ khi chuyển từ intro sang menu. Từ 2026-12-18 logo có vệt sáng lướt qua mỗi 6 giây, xem [cover.md](cover.md#logo-intro).

### Hạt bay

Anh trai góp ý ngày 2026-12-18 rằng bản đầu (chấm tròn có quầng) trông như đồ họa trẻ con. Bản hiện tại làm cho giống cánh hoa và tàn tro thật hơn:

- **Ba mức nét theo độ sâu:** 55% hạt xa thì nhỏ và nét, 37% hạt giữa thì hơi nhòe, 8% hạt rất gần camera thì to và nhòe như bokeh. Hạt càng gần càng bay nhanh và lắc rộng, tạo cảm giác có chiều sâu.
- **Hình:** hạt đỏ là cánh hoa (hai đường cong Bézier lệch nhau), hạt trắng là mảnh tròn dẹt. Mỗi hạt vừa xoay vừa lật như lật một mảnh giấy (bề ngang co theo cos, tối thiểu 14%), và sáng lên khi quay mặt về phía người xem.
- **Màu:** mỗi loại có hai sắc. Đỏ: lõi `--color-pack` viền `--color-wolf`, hoặc lõi `--color-lovers` viền `--color-pack`. Trắng: lõi `--color-moonlight` viền `--color-mist` hoặc `--color-dawn`. Hạt trắng vẽ chế độ cộng sáng (`lighter`) nên chồng lên nhau thì sáng hơn.
- **Gió:** lắc ngang là tổng hai sóng sin khác nhịp nên không đều, cả đám hơi trôi sang phải.
- **Sprite dựng sẵn:** lúc gắn canvas, 12 ảnh nhỏ 128×128 (2 loại × 3 mức nét × 2 sắc) được vẽ một lần; mỗi khung hình chỉ `drawImage` từng hạt. Độ nhòe làm bằng `shadowBlur` (vẽ hình ở ngoài khung rồi dời bóng vào) vì `filter` của canvas 2D chưa chắc có trên Safari. Hạt nét có quầng sáng cũng bằng `shadowBlur`.

Logic thuần nằm trong [embers.ts](../../src/backdrop/embers.ts), không đụng canvas nên test được:

| Hàm              | Việc                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| `emberCount`     | Số hạt theo diện tích màn: 1 hạt mỗi 2800 px², ít nhất 24, nhiều nhất 130 (390×844 ra 118 hạt)         |
| `spawnEmber`     | Sinh hạt: nửa đỏ, nửa trắng, mỗi loại nằm trong 62% bề rộng về phía mình; chọn mức nét, cỡ, độ mờ, sắc |
| `advanceEmber`   | Dời, xoay và lật hạt theo thời gian, mỗi bước tối đa 0,05 giây để hạt không nhảy khi khung hình trễ    |
| `emberOffsetX`   | Độ lắc ngang theo gió                                                                                  |
| `emberFlipWidth` | Bề ngang lúc lật                                                                                       |
| `isEmberGone`    | Hạt ra khỏi mép trên hoặc hai bên thì được thay bằng hạt mới sinh dưới mép dưới                        |
| `emberOpacity`   | Mờ dần trong 18% chiều cao trên cùng, sáng lên khi hạt quay mặt ra                                     |
| `fitEmbers`      | Đổi cỡ màn (thanh địa chỉ Safari co giãn) thì giữ hạt cũ, chỉ thêm hoặc bớt phần chênh                 |

Các con số do Claude chọn và chỉnh bằng mắt trong trình duyệt trên máy tính; anh trai muốn dày, thưa, sáng hay tối hơn thì chỉnh trong `FOCUS_LOOKS` và `AREA_PER_EMBER`.

- Canvas vẽ theo `devicePixelRatio`, tối đa 2. Effect hủy `requestAnimationFrame` và ngắt `ResizeObserver` khi nền gỡ (vào phòng).
- Máy bật `prefers-reduced-motion` thì hạt đứng yên (chỉ vẽ một khung), khói không trôi, mọi thứ hiện dần trong 0,6 giây.
- Ảnh nền anh trai tạo theo [night-backdrop-prompt.md](../night-backdrop-prompt.md).

## Khung bảng ngoài phòng

Anh trai tạo ảnh khung bảng ngày 2026-12-18 và chốt chỉ dùng ngoài game: mọi `Panel` và khối `composes: panel` ở ngoài `/room/` (khung nổi Tạo phòng, Vào phòng, Cài đặt, bảng nhập tên khi vào bằng QR, khung Thư viện vai trò và ô xem chi tiết vai) đổi từ tấm gỗ nẹp sắt sang tấm đá đen viền bạc kiểu gothic. Trong phòng vẫn là tấm gỗ.

- **Ảnh bảng dọc (mặc định):** bản gốc `scripts/ui/night-panel.png` (1024×1536; tên gốc `Weathered Gothic RPG Panel Background.png`). Bản dùng `public/ui/night-panel.webp`, 676×1014, WebP chất lượng 0,86, 122 KB. Ở bản dùng, Claude lấp hai hình thoi giữa hai cạnh bên bằng đoạn viền trơn ngay phía trên (sao một dải 120 px), vì cạnh bên bị kéo dài theo chiều cao bảng và hình thoi sẽ méo. Hình thoi giữa cạnh trên và dưới vẫn giữ.
- **Ảnh bảng ngang (Tạo phòng, Vào phòng):** anh trai chốt hai khung nổi này dùng khung ngang riêng. Bản gốc `scripts/ui/room-panel.png` (1701×924; tên gốc là một mã UUID). Bản dùng `public/ui/room-panel.webp`: cắt bỏ viền mờ bên ngoài (giữ điểm có độ đục trên 200/255), lấp hai hình thoi cạnh bên như bảng dọc, thu còn 50% (836×455), WebP chất lượng 0,86, 75 KB, cắt 100 px mỗi mép. `HomeScreen` truyền `className={styles.roomDialog}` cho `Dialog`; lớp này chỉ đổi hai biến `--panel-art` và `--panel-slice` mà `.panel` đọc.
- **Cách vẽ:** `border-image` kiểu 9-slice có `fill` trên `::before` của `.panel`, mặc định cắt 160 px mỗi mép, hiển thị mép rộng 56 px. Bốn góc hoa văn giữ nguyên tỷ lệ, chỉ phần giữa bị kéo giãn. Lề trong của bảng là `2.9rem 1.8rem 2.6rem` để chữ không đè lên hoa văn góc.
- **Chuyển theo đường dẫn:** `NightBackdrop` khi gắn thì đặt `data-backdrop="night"` lên thẻ `<html>`, khi gỡ (vào `/room/`) thì xóa. CSS trong [Screen.module.css](../../src/components/Screen.module.css) chọn khung theo thuộc tính này, nên khung nổi gắn bằng portal vào `body` cũng đổi theo.
- **Đồng bộ phần bên trong** (anh trai chốt ngày 2026-12-18), cũng chỉ ngoài phòng:
  - Lớp phủ sau khung nổi (`Dialog`, ô chi tiết vai) đổi từ xanh đêm sang `--color-void`.
  - Ô nhập (`Field`): nền đá gần đen, viền bạc mảnh 1px, góc gần vuông, viền sáng bạc khi đang gõ.
  - Nút chữ (`Button` trừ `ghost`): bỏ đá rêu, dùng ảnh `ui/menu-button.webp` kéo giãn 9-slice giống nút menu, chữ trên một dòng. `primary` chữ vàng, còn lại chữ trắng ngà. Chạm, di chuột hoặc chọn bằng bàn phím thì ảnh sáng lên.
  - Nút icon: `Button` có thuộc tính `data-icon` (loa, bánh răng, nút đóng ô chi tiết vai) dùng ảnh vuông `ui/icon-button.webp`, cỡ `2.9rem`. Bản gốc `scripts/ui/icon-button.png` (1254×1254; tên gốc `Blank weathered gothic silver icon button.png`), bản dùng cắt sát khung, thu còn 186×187, 9 KB. Loa đang bật thì icon vàng.
  - Thanh kéo trong Cài đặt kiểu gothic bạc (anh trai yêu cầu ngày 2026-12-18): rãnh mảnh viền bạc, góc vuông, phần đã kéo tô dải bạc sáng dần; nút kéo là hình thoi tối viền bạc có lõi bạc và quầng sáng mờ (ô vuông xoay 45°). Thanh chất lượng đồ họa dùng các mốc hình thoi nhỏ, mốc đang chọn to hơn như nút kéo. Số phần trăm và mức đang chọn đổi từ hổ phách sang bạc. CSS nằm cuối [SettingsButton.module.css](../../src/app/SettingsButton.module.css). Nút kéo xoay bằng `transform` trên `::-webkit-slider-thumb`, mới xem trên Chrome, chưa thử Safari iPhone.

## Làng 3D chỉ tải khi vào phòng

Trước ngày 2026-12-18, `VillageScene` gắn ở `App.tsx` cho mọi màn, nên mở trang chủ là tải three.js và 40 model. Giờ `Backdrop` trong [App.tsx](../../src/App.tsx) chọn theo đường dẫn:

- Đường dẫn bắt đầu bằng `/room/`: gắn `VillageScene` (nạp lazy, three.js ở chunk riêng). Màn tải phòng vẫn tải trước asset như cũ, xem [loading-screen.md](loading-screen.md).
- Các đường dẫn khác: gắn `NightBackdrop`, không tải chunk cảnh hay model nào.
- Rời phòng về menu thì `VillageScene` bị gỡ và nền đêm gắn lại. Model đã tải vẫn nằm trong bộ nhớ đệm của `useGLTF` và của trình duyệt nên vào phòng lần sau không tải lại từ mạng. Chưa đo bộ nhớ khi vào ra phòng nhiều lần trên iPhone.
- Thư viện vai trò vẫn mở được thẻ 3D (`LazyRoleCard3D`) vì thẻ có `<Canvas>` riêng, không cần cảnh làng; mở thẻ thì tải chunk three.js.

## Message WebSocket

Không dùng message nào. Tạo phòng và vào phòng vẫn qua HTTP như [lobby.md](lobby.md).

## Lỗi và rớt mạng

- Tạo phòng lỗi (mất mạng, server từ chối): câu lỗi hiện dưới ô tên trong khung đá, khung vẫn mở để thử lại.
- Ảnh logo lỗi thì hiện chữ `alt` "Ma Sói Bịp Bợm".

## Kiểm thử

- `src/backdrop/embers.test.ts`: số hạt, hạt đỏ trái và trắng phải, hạt mới sinh dưới mép, bước thời gian có trần, mờ dần ở mép trên, ba mức nét (hạt gần to hơn, mờ hơn, nhanh hơn), bề ngang khi lật, đổi cỡ màn giữ hạt cũ.
- Đã xem trong trình duyệt trên máy tính ngày 2026-12-18 ở khổ 390×844 giả lập điện thoại: intro rồi chạm ra menu, logo không nhảy; khung chọn vàng; mở và đóng (Esc) khung Tạo phòng; mở thư viện vai trò trên nền đêm; ở trang chủ chỉ có canvas hạt bay, không có canvas WebGL và không tải file `.glb` nào; mở `/room/<mã>` (dùng token giả trong `localStorage`, BE không chạy) thì cảnh làng gắn, tải 40 model và hiện màn tải.
- **Chưa thử với BE thật** luồng tạo phòng và vào phòng từ khung đá mới.
- **Chưa thử trên iPhone thật:** độ mượt của canvas với 118 hạt và chế độ cộng sáng, bàn phím ảo khi ô nhập nằm trong khung đá, vào phòng lần đầu giờ phải tải cả chunk three.js nên màn tải có thể lâu hơn trước.
