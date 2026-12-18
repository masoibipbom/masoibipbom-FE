# Cheat code j97

> **Trạng thái:** code xong ngày 2026-12-18. Đã qua typecheck, lint, unit test và build. **Chưa chơi thử với BE thật (cần `CHEAT_CODE_ENABLED=true`), chưa thử trên iPhone.**

## Mục đích

Người có `j97` trong tên được chọn trước vai của mình ở phòng chờ, và trong ván thấy vai mọi người cùng bảng quản trò. Luật, điều kiện bật và mã lỗi nằm ở BE: `docs/features/cheat-code.md`.

FE biết một người đang có quyền cheat khi `you.cheat` khác `null`. FE không tự xét tên có `j97` hay không.

## Màn hình

Anh trai chốt ngày 2026-12-18: chọn vai và xem thông tin phải kín đáo, vì người ngồi cạnh có thể nhìn màn hình.

- **Chọn vai ở phòng chờ** ([RoleStrip.tsx](../../src/screens/room/RoleStrip.tsx)):
  - Chạm một lá ở dải *Bộ vai trong ván* để mở luật vai như mọi người.
  - Riêng người cheat thấy thêm nút nhỏ "Lấy vai này" dưới thẻ, hoặc "Bỏ chọn" nếu đang chọn vai đó.
  - Nút gửi `pick_role {role}` hoặc `pick_role {role: null}`.
  - Lá đang chọn có một chấm nhỏ màu trăng ở góc trên trái.
  - Dải này chỉ có các lá đang có trong bộ bài xem trước (Sói thường khi còn chỗ, vai đặc biệt đang bật, Dân khi còn chỗ), khớp điều kiện của BE. Server vẫn kiểm tra lại.
  - Nút nằm trong `RoleDetail` qua prop `action`.
- **Trong ván** ([GameScreen.tsx](../../src/screens/room/game/GameScreen.tsx)):
  - Bảng quản trò của người cheat **không** hiện ở nội dung chính. Nó nằm cuối phần *Xem chi tiết* (đóng sẵn), với tiêu đề trung tính "Ghi chú thêm".
  - Quản trò đứng ngoài vẫn thấy "Bảng quản trò" như cũ.
  - Vai của mọi người hiện trong danh sách người chơi ở *Xem chi tiết*, như với quản trò.
  - Danh sách người vừa chết ở màn chính **không** ghi vai khi phòng tắt "Lộ vai khi chết", để người cheat không lộ ra trước người ngồi cạnh. Claude thêm theo tinh thần "kín đáo" anh trai chọn. Hết ván thì ghi vai như mọi người.
  - Nút quản trò (bỏ qua, gia hạn, tạm dừng…) vẫn chỉ hiện với chủ phòng (`moderatorControls` xét `host_id`), đúng lưu ý của BE.

## Message WebSocket dùng tới

- Lệnh `pick_role {role}`, chỉ ở phòng chờ.
- `you.cheat`, `players[].role`, `moderator`: xem `../masoibipbom-BE/docs/features/cheat-code.md`.

## Lỗi và rớt mạng

- `pick_role` bị từ chối (`invalid_target`, `invalid_phase`…) thì hiện câu lỗi dưới nút, như các lệnh khác.
- Vào lại phòng thì `you.cheat.picked_role` trong `state` cho biết vai đang chọn.

## Kiểm thử

- Chưa có test riêng: phần này chỉ là giao diện đọc `you.cheat` và gửi một lệnh.
- Thử tay: bật `CHEAT_CODE_ENABLED=true` ở BE, vào phòng với tên có `j97`, chọn một vai, bắt đầu ván rồi kiểm tra vai được chia và phần *Xem chi tiết*.

## Giới hạn

- Chưa chơi thử với BE thật, chưa thử trên iPhone.
