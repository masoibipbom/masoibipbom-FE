# Khóa vuốt tải lại và vuốt quay lại

## Mục đích

Anh trai yêu cầu ngày 2026-12-15: trên điện thoại, kéo trang xuống sẽ tải lại trang, còn vuốt từ mép trái hoặc phải sẽ quay lại hoặc tiến tới trang khác. Lỡ tay làm vậy khi đang chơi thì người chơi văng khỏi phòng: tải lại phải qua màn tải asset, quay lại thì rời `/room/:code` nên kết nối bị đóng và server tính là rớt mạng. Khóa này áp dụng cho **toàn bộ app** (anh trai chốt).

## Kiểm chứng trước khi làm

- Safari iOS không có API nào để tắt hai cử chỉ này. Không cách nào bên dưới chắc chắn 100% trên iPhone.
- `overscroll-behavior: none` tắt kéo xuống tải lại trên Chrome (theo [bài của Chrome](https://developer.chrome.com/blog/overscroll-behavior)). Trên Safari iOS thì không tắt được, theo [WebKit bug 275947](https://bugs.webkit.org/show_bug.cgi?id=275947): báo từ iOS 16 và vẫn gặp ở iOS 18, trạng thái còn mở.
- Gọi `preventDefault()` cho `touchstart` sát mép màn hình chặn được cử chỉ quay lại/tiến tới trên Safari iOS từ 13.4 ([pqina](https://pqina.nl/blog/blocking-navigation-gestures-on-ios-13-4)). Đây là cách làm truyền tai, Apple không ghi trong tài liệu, và có người báo không ăn.

## Cách làm

Có ba lớp (anh trai chốt dùng cả ba):

| Lớp                          | Vị trí                                                                                                                                                       | Chặn                                                                                                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `overscroll-behavior: none`  | `html, body` trong [global.css](../../src/styles/global.css)                                                                                                 | Kéo xuống tải lại và vuốt ngang chuyển trang trên Chrome; hiệu ứng nảy ở gốc trang                                                                                                                              |
| `blockSwipeNavigation()`     | [src/app/no-swipe.ts](../../src/app/no-swipe.ts), gọi một lần trong `main.tsx`, ngay sau `blockZoom()`                                                       | `touchstart` một ngón bắt đầu trong **16px** sát mép trái/phải (`EDGE_PX`, anh trai chốt). `touchmove` một ngón đi xuống nhiều hơn đi ngang (`isPullDown`) khi vùng cuộn gần nhất đang ở đầu (`scrollTop <= 0`) |
| `HistoryGuard` (giữ lịch sử) | [src/app/HistoryGuard.tsx](../../src/app/HistoryGuard.tsx) đặt trong `BrowserRouter` ở `App.tsx`, logic ở [history-guard.ts](../../src/app/history-guard.ts) | Cử chỉ quay lại vẫn lọt qua, kể cả cử chỉ Back của Android (không chặn được từ trang web): người chơi ở lại trang hiện tại, không báo gì (anh trai chốt)                                                        |

### Chặn chạm

- Listener gắn vào `document` với `{ passive: false }` để `preventDefault()` có tác dụng. `blockSwipeNavigation` trả về hàm gỡ; app không gọi vì khóa áp dụng suốt thời gian mở trang.
- "Vùng cuộn gần nhất" (`nearestScrollTop`): đi ngược từ phần tử được chạm lên tới `body`, lấy phần tử đầu tiên có `overflow-y: auto|scroll` và nội dung dài hơn khung (sheet trong ván, sheet phòng chờ, lớp "Xem lại vai"); không có thì lấy `document.scrollingElement`. Vùng đó đã cuộn xuống thì kéo xuống vẫn cuộn bình thường. Khi cuộn về tới đầu, phần còn lại của cử chỉ bị chặn để không chuyền lên thành kéo tải lại.
- Cử chỉ hai ngón do `blockZoom` lo ([no-zoom.md](no-zoom.md)); lớp này bỏ qua.

### Giữ lịch sử

- Mỗi khi `location.key` đổi (kể cả lần đầu mở trang), `ensureGuardEntry` đẩy thêm một mục lịch sử cùng URL. Mục này chép state của `react-router` (`usr`, `key`, `idx`) và thêm cờ `swipeGuard: true`. Mục đã có cờ thì không đẩy nữa, nên StrictMode chạy effect hai lần cũng không sinh thêm mục.
- Quay lại: trình duyệt về mục gốc cùng URL và cùng `idx`, nên router thấy vẫn là trang cũ (không gỡ `RoomScreen`, không đóng WebSocket). Listener `popstate` (`guardHistory`) đẩy lại mục có cờ ngay.
- Không dùng `useBlocker` của `react-router`, vì hook này chỉ chạy với data router mà app đang dùng `BrowserRouter`.
- Điều hướng trong app (`navigate`, `Link`) vẫn chạy như cũ. Không còn quay lại trang trước bằng cử chỉ hay nút Back của trình duyệt; muốn rời phòng thì dùng nút trong app (Rời phòng, Về màn hình chính).

Không dùng message WebSocket nào.

## Vuốt ngang để xoay camera

Từ 2026-12-15, trong phòng chờ và trong ván, vuốt ngang trên vùng cảnh trống (phần tử `<main>`) dùng để xoay camera ([village-scene.md](village-scene.md#thu-phóng-và-xoay)). Lúc đó `main` có `touch-action: pan-y`. Khóa vuốt mép 16px vẫn chạy như trên. **Chưa kiểm chứng** một lần vuốt bắt đầu trong 16px sát mép (bị `preventDefault()` ở `touchstart`) có còn xoay camera hay không; lần thử bằng Chrome headless chỉ vuốt ở giữa màn hình.

## Kiểm thử

- `src/app/no-swipe.test.ts`: chặn chạm sát mép trái/phải, để yên chạm ở giữa; chặn kéo xuống khi ở đầu, để yên khi vùng cuộn chưa ở đầu, kéo lên và vuốt ngang; bỏ qua hai ngón và lượt kéo sau khi nhấc tay; gỡ listener.
- `src/app/history-guard.test.ts`: đẩy bản sao giữ state router, không đẩy hai lần, quay lại nhiều lần vẫn ở cùng URL, gỡ listener.
- Đã thử ngày 2026-12-15 trong Chrome headless (Playwright, khổ 390×844, bật giả lập cảm ứng) với dev server và BE local:
  - `overscroll-behavior` của `html` và `body` là `none`.
  - Tạo phòng, vào phòng chờ, bấm Back của trình duyệt 3 lần: URL vẫn là `/room/<mã>`, không mở thêm WebSocket nào (màn phòng không bị gỡ), ảnh chụp vẫn là phòng chờ.
  - Sự kiện chạm giả (`TouchEvent`): `touchstart` ở x=5 và x=chiều rộng−5 bị chặn, ở giữa thì không; kéo xuống ở đầu trang bị chặn, kéo lên thì không. Nút "Chi tiết" ở giữa màn vẫn bấm được.
  - Không có lỗi console.
- **Chưa thử trên iPhone thật:** kéo xuống tải lại và vuốt từ mép trên Safari iOS (cả hai lớp JavaScript đều là cách làm truyền tai, xem _Kiểm chứng trước khi làm_), chạm vào nút sát mép, cuộn sheet trong ván. Chưa thử trên Android thật (cử chỉ Back của hệ thống).

## Giới hạn

- Chạm bắt đầu trong 16px sát mép trái/phải không bấm được nút. Các nút hiện nằm cách mép từ khoảng 12px, nên phần mép ngoài cùng của vài nút (nút loa ở góc) không nhận chạm.
- Nếu Safari iOS bỏ qua `preventDefault` của `touchstart` thì vuốt từ mép vẫn quay lại được; khi đó lớp giữ lịch sử giữ người chơi ở lại, nhưng có thể thấy hiệu ứng trang trượt.
- Back nhiều bước một lúc (giữ nút Back trên máy tính rồi chọn trang xa) vẫn rời được trang.
- Thêm vào Màn hình chính (chế độ standalone) chưa thử.
- Nếu app chuyển sang data router (`createBrowserRouter`) thì nên xem lại để dùng `useBlocker`.
