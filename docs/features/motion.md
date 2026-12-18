# Hiệu ứng mở, đóng và chuyển trang

## Mục đích

Mọi phần mở ra hay thu lại trên giao diện đều có chuyển động, kể cả khi máy bật giảm chuyển động (`prefers-reduced-motion`). Anh trai yêu cầu ngày 2026-12-15 và chốt (bảng mã phòng trên đầu thêm ngày 2026-12-16, cũng dùng `Collapse`):

- **Phạm vi:** 3 sheet và 2 lớp phủ. Sheet gồm bảng dưới của phòng chờ, sheet pha trong ván và phần "Xem chi tiết" trong sheet pha. Lớp phủ gồm lớp "Xem lại vai" và lớp QR. Lớp QR đã bỏ ngày 2026-12-15, khi mã QR chuyển lên đầu trang (xem [lobby.md](lobby.md#phòng-chờ)).
- **Kiểu:** sheet trượt chiều cao và mờ dần; lớp phủ mờ dần, khung bên trong nhô lên.
- **Thời lượng:** 280ms (`MOTION_SECS`).
- **Thư viện:** GSAP (gói `gsap` 3.15.1, anh trai yêu cầu dùng). GSAP không tự đọc `prefers-reduced-motion`, nên hiệu ứng luôn chạy. Không dùng `@gsap/react`.

Giấy phép của GSAP là "Standard 'no charge' license": dùng miễn phí nhưng không phải mã nguồn mở.

## Thành phần

Mã nằm ở [src/components/motion.ts](../../src/components/motion.ts) và [src/components/Collapse.tsx](../../src/components/Collapse.tsx). Cách gọi từng hàm: [shared-functions.md](../shared-functions.md#component--srccomponents).

- **`Collapse`** bọc phần nội dung co giãn được.
  - Mở: GSAP đo chiều cao thật (`height: 'auto'`) rồi trượt từ chiều cao hiện tại tới đó, độ mờ lên 1, ease `power2.out`. Xong thì xóa các thuộc tính inline để nội dung tự co giãn như thường.
  - Thu: trượt về 0 và mờ đi, ease `power2.inOut`.
  - Để khoảng `gap` của khối cha không còn sót lại khi đã thu, `marginTop` được kéo âm đúng bằng `row-gap` của cha.
  - Khi đóng, phần tử có `inert` và `aria-hidden`, nên không chạm được và trình đọc màn hình bỏ qua.
- **`shrink`**: mặc định `Collapse` không co theo flex (`flex-shrink: 0`). Chỉ hai sheet ngoài cùng (phòng chờ, sheet pha) bật `shrink` để nội dung co lại và cuộn bên trong khi màn thấp. Lỗi đã gặp: lúc mọi `Collapse` đều co được, phần "Xem chi tiết" nằm trong vùng cuộn bị ép còn khoảng 16px.
- **Lớp phủ:** `usePresence(open)` giữ lớp phủ trong DOM tới khi hiệu ứng đóng chạy xong. `useOverlayMotion(closing, onExited)`:
  - Hiện: nền mờ dần vào; khung đi từ mờ, thấp hơn 18px, thu nhỏ 0,96 về chỗ.
  - Đóng: làm ngược lại. Trong lúc đóng, lớp phủ có `data-closing="true"` và `pointer-events: none`.
  - Hết hiệu ứng thì gỡ lớp phủ khỏi DOM.
- Sheet pha còn chuyển `padding-bottom` bằng CSS trong 0,28 giây, để khoảng đệm dưới thay đổi cùng nhịp với nội dung.

## Chuyển trang

Anh trai yêu cầu ngày 2026-12-16. Thời lượng và kiểu do Claude chọn theo nhịp các hiệu ứng có sẵn.

- **Đóng trang:** [PageTransition.tsx](../../src/app/PageTransition.tsx) bọc `<Routes>` trong `App.tsx`. Khi `pathname` đổi, trang cũ được giữ lại thêm `PAGE_EXIT_SECS` (0,18 giây) để mờ và trôi lên 14px (`usePageExit`), rồi mới đổi sang trang mới. Trong lúc đóng, trang cũ có `inert` nên bấm tiếp không ăn. `PageTransition` cũng ghi đường dẫn trang đang hiện vào `shownPage` để nền (đêm hay làng) chỉ đổi khi trang mới đã gắn. Hộp thoại (`Dialog`) portal ra `body` nên không mờ theo trang cũ; nó vẫn hiện nguyên tới khi trang cũ gỡ.
- **Mở trang:** `Screen` gọi `usePageEnter` khi gắn vào DOM: từng khối con trực tiếp hiện dần và nhô lên 18px trong 0,28 giây, khối sau trễ hơn khối trước 0,06 giây. Vì nằm ở `Screen` nên các màn trong phòng (màn tải, phòng chờ, trong ván, cuốn phim) cũng có hiệu ứng này khi đổi màn, nhưng không có hiệu ứng đóng.
- Hiệu ứng đặt lên từng khối, không đặt lên `<main>`: khối có `transform` làm lệch con `position: fixed`. Khối con trực tiếp đang `fixed` chỉ mờ, không dịch chuyển. Xong thì xóa thuộc tính inline.
- Vào phòng chậm thêm 0,18 giây, vì trang phòng chỉ gắn vào DOM (và mở WebSocket) sau khi trang cũ đóng xong.
- Trang bị ẩn hoặc cửa sổ bị che thì trình duyệt ngừng vẽ, hiệu ứng chờ và chạy tiếp khi trang hiện lại.

## Vuốt tay nắm

Anh trai chọn ngày 2026-12-17: tay nắm của bảng mã phòng (trên), bảng dưới phòng chờ và bảng dưới trong ván mở/thu được bằng vuốt, ngoài chạm như cũ. `useSwipeToggle` ([swipe-toggle.ts](../../src/components/swipe-toggle.ts)) ghi vị trí lúc đặt ngón (`pointerdown`, có `setPointerCapture`) và lúc nhấc (`pointerup`):

- Dịch dưới 24px (`SWIPE_PX`) là chạm, `click` đảo trạng thái như trước.
- Vuốt về hướng mở (bảng dưới: lên; bảng trên: xuống) thì mở, ngược lại thì thu; hiệu ứng GSAP của `Collapse` chạy như khi chạm. Vuốt về phía trạng thái đang có thì không đổi gì. Sau một lần vuốt, `click` theo sau bị bỏ qua để không đảo ngược lại.
- Tay nắm có `touch-action: none` để trình duyệt không cuộn trang khi vuốt trên nó.

## Message WebSocket

Không dùng. Đây là phần giao diện thuần.

## Lỗi và rớt mạng

Không có trạng thái lỗi riêng. Nếu `state` mới đổi `open` khi hiệu ứng đang chạy, tween cũ bị hủy (`overwrite`, `kill`) và tween mới chạy tiếp từ chiều cao hiện tại.

## Kiểm thử

Chưa có test tự động vì môi trường Vitest chưa có DOM. Ngày 2026-12-15, Claude thử bằng Chrome headless (Playwright) trên khổ 390×844, giả lập `reducedMotion: 'reduce'`, BE và dev server chạy trên máy:

- Bảng dưới phòng chờ: khi mở, chiều cao đo được tăng dần 0 → 314 → 433 → 438px và độ mờ tăng theo; khi thu, chiều cao và độ mờ giảm dần.
- Sheet pha trong ván: khi thu, chiều cao đi 460px → 5px (khoảng 140ms) → 0px; khi mở lại, đi 452px → 460px. Bấm "Xem chi tiết" thì phần chi tiết mở hết, sheet cuộn được (nội dung 772px trong khung 460px).
- Lớp QR (lúc còn lớp này): độ mờ giảm dần khi đóng và lớp được gỡ khỏi DOM sau khoảng 300ms, thử hai lượt liên tiếp.
- Không có lỗi console.

Ngày 2026-12-16, Claude thử chuyển trang chủ ↔ thư viện vai trong trình duyệt của app Claude, khổ 390×664. Cửa sổ lúc đó bị che nên nhịp GSAP được chạy bằng `setInterval` để lấy mẫu độ mờ: trang cũ mờ dần rồi đổi trang sau khoảng 0,2 giây, các khối của trang mới lần lượt lên 1, hết thuộc tính inline. Chưa xem bằng mắt độ mượt thật.

Cùng ngày, bảng mã phòng ở khổ 390×844 (nhịp GSAP cũng chạy bằng `setInterval`): khi thu, chiều cao đi 213 → 195 → 149 → 106 → 92px; khi mở, đi 92 → 179 → 210 → 213px. Chưa xem bằng mắt độ mượt thật.

**Chưa thử trên iPhone thật.**

## Giới hạn

- Hiệu ứng chạy cả khi người dùng bật giảm chuyển động, theo yêu cầu của anh trai. Người nhạy cảm với chuyển động vẫn thấy hiệu ứng.
- Bảng mã phòng và bảng dưới không bám theo ngón tay khi kéo: vuốt chỉ kích hoạt hiệu ứng mở/thu như chạm (xem _Vuốt tay nắm_).
- Mỗi lần mở, GSAP đo chiều cao bằng cách đọc layout. Với các sheet hiện có thì không đáng kể; chưa đo trên iPhone.
