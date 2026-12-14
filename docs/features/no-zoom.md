# Khóa zoom màn hình

## Mục đích

Anh trai yêu cầu ngày 2026-12-14: người chơi không phóng to, thu nhỏ được trang. Khi đang chơi, lỡ chụm hai ngón hoặc chạm nhanh hai lần sẽ làm lệch cảnh 3D và các nút. Phải tự thu nhỏ lại thì mới chơi tiếp được.

## Cách làm

Có ba lớp, vì mỗi trình duyệt bỏ qua một phần:

| Lớp                                 | Vị trí                                                                       | Chặn                                                                                                                                                                   |
| ----------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maximum-scale=1, user-scalable=no` | thẻ viewport trong [index.html](../../index.html)                            | Zoom trên Chrome Android. Trên Safari iOS, `maximum-scale=1` còn ngăn trang tự phóng to khi chạm vào ô nhập chữ.                                                       |
| `touch-action: manipulation`        | `html, body` trong [global.css](../../src/styles/global.css)                 | Chạm hai lần để phóng to. Vẫn cho vuốt cuộn bằng một ngón.                                                                                                             |
| `blockZoom()`                       | [src/app/no-zoom.ts](../../src/app/no-zoom.ts), gọi một lần trong `main.tsx` | `gesturestart`/`gesturechange`/`gestureend` (sự kiện chụm riêng của Safari), `touchmove` có từ hai ngón trở lên, và `wheel` có giữ Ctrl (chụm trên touchpad máy tính). |

Safari iOS từ bản 10 bỏ qua `user-scalable=no`, nên phải chặn sự kiện bằng JavaScript như trên. Listener gắn với `{ passive: false }` để `preventDefault()` có tác dụng. `blockZoom` trả về hàm gỡ listener; app không gọi hàm này vì khóa zoom áp dụng suốt thời gian mở trang.

Không dùng message WebSocket nào; không liên quan tới rớt mạng.

## Kiểm thử

- `src/app/no-zoom.test.ts` kiểm tra:
  - chặn `gesturestart` và `gesturechange`, `touchmove` hai ngón, và `wheel` có Ctrl;
  - không chặn vuốt một ngón và cuộn thường;
  - không còn chặn gì sau khi gọi hàm gỡ.
- Đã thử trong trình duyệt của Claude ở dev server: thẻ viewport đúng, `touch-action` của `html` là `manipulation`. Sự kiện giả `gesturestart`, `touchmove` hai ngón và `wheel` có Ctrl đều bị `preventDefault`; vuốt một ngón và cuộn thường thì không.
- **Chưa thử trên iPhone thật:** chụm hai ngón, chạm hai lần, và chạm vào ô nhập chữ.

## Giới hạn

- Người cần phóng to để đọc không phóng to được trang nữa. Họ vẫn dùng được Thu phóng trong cài đặt Trợ năng của iOS, vì tính năng đó nằm ngoài trình duyệt.
- Cử chỉ hai ngón nào cũng bị chặn trên toàn trang. Hiện cảnh 3D không xoay bằng hai ngón nên chưa ảnh hưởng gì.
- Nếu iOS đổi cách xử lý cử chỉ chụm thì cần thử lại.
