# Client realtime

Mã hiện có và hành vi đã chốt: `docs/features/room-connection.md` (lớp `net/`, `store/`, `protocol/`). Dùng lại các module đó, không viết kết nối mới.

Hợp đồng chi tiết nằm ở `../masoibipbom-BE/docs/features/rooms.md` và `../masoibipbom-BE/docs/features/realtime-protocol.md`. Tài liệu này chỉ nêu cách FE nên tuân theo; khi hai nơi lệch nhau thì tài liệu BE đúng, và phải báo anh trai.

## Vào phòng

- Tạo phòng `POST /api/v1/rooms`, vào phòng `POST /api/v1/rooms/{code}/players`, kiểm tra mã `GET /api/v1/rooms/{code}` trước khi cho nhập nickname. Lỗi theo dạng `{"error":{"code","message"}}`; hiển thị theo `code`, không hiển thị nguyên `message` kỹ thuật.
- Mã phòng là chuỗi 6 chữ số, giữ số 0 ở đầu. Nickname được server trim, dài 1..=10 ký tự; FE kiểm tra sớm để báo lỗi nhanh nhưng server vẫn là nơi quyết định.
- Lưu token trong `localStorage` theo mã phòng. Không đưa token lên URL, không log token.

## Kết nối

- Mở `/api/v1/rooms/{code}/ws`, gửi `auth {token, protocol_version}` ngay sau khi mở; server chỉ chờ 10 giây.
- Gửi `ping` mỗi 25 giây. Mỗi frame là JSON text tối đa 4 KiB; server giới hạn 10 message/giây.
- Xử lý mã đóng đúng bảng của BE: 4001 xóa token và về màn vào phòng; 4002 báo bị kick; 4003 báo đang mở ở thiết bị khác và **không** tự kết nối lại; 4004 về màn chính; 4005 yêu cầu tải lại trang; 4006 xóa token và không kết nối lại. Các trường hợp đóng khác thì kết nối lại theo backoff 1s, 2s, 4s… tối đa 15s rồi gửi lại `auth`. Upgrade trả 404 nghĩa là phòng không còn.
- Dọn WebSocket, timer heartbeat và timer backoff khi rời màn hình hoặc đổi phòng.

## `state` và lệnh

- Server gửi lại toàn bộ góc nhìn mỗi lần đổi. Thay cả `state` trong store, bỏ message có `version` nhỏ hơn bản đang giữ; không tự ghép diff.
- Đồng hồ: lấy độ lệch giữa `server_time` và giờ máy, tính thời gian còn lại từ `deadline_at`. Khi `room.paused` khác `null` thì hiện số giây đứng yên, không đếm ngược.
- Gắn `req_id` cho lệnh cần biết kết quả; chờ `ack` hoặc `error` cùng `req_id`. Không cập nhật lạc quan những gì server có thể từ chối.
- Chỉ hiển thị những gì `state` có. Không suy ra vai, cặp đôi hay kết quả đêm từ dữ liệu khác. Ban đêm mọi người đều nhận `prompt`; màn thao tác giả (`decoy`) phải trông và mất thời gian giống màn hành động thật.
- `cutscene` đến bằng message riêng, có thể nhiều cái liền nhau: xếp hàng phát lần lượt. Người vào lại phòng không nhận lại cutscene đã phát.
