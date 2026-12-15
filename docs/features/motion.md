# Hiệu ứng mở rộng và thu gọn

## Mục đích

Mọi phần mở ra hay thu lại trên giao diện đều có chuyển động, kể cả khi máy bật giảm chuyển động (`prefers-reduced-motion`). Anh trai yêu cầu ngày 2026-12-15 và chốt:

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

**Chưa thử trên iPhone thật.**

## Giới hạn

- Hiệu ứng chạy cả khi người dùng bật giảm chuyển động, theo yêu cầu của anh trai. Người nhạy cảm với chuyển động vẫn thấy hiệu ứng.
- Bảng dưới chỉ mở và thu bằng chạm, chưa kéo bằng tay.
- Mỗi lần mở, GSAP đo chiều cao bằng cách đọc layout. Với các sheet hiện có thì không đáng kể; chưa đo trên iPhone.
