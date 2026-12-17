# Chat mẫu

> **Trạng thái:** xong ngày 2026-12-15. Đã thử với mã BE mới trong trình duyệt trên máy tính (khổ 390×844), **chưa thử trên iPhone thật**.

## Mục đích

Người chơi bấm một trong 12 câu có sẵn để cả phòng cùng thấy, không tự gõ chữ. Luật (ai gửi được, thời gian chờ, mã lỗi) và bảng câu nằm ở BE: `docs/features/quick-chat.md`.

## Giao diện

- **Nút chat** ([QuickChat.tsx](../../src/screens/room/QuickChat.tsx)): icon bong bóng ở góc phải, nằm ngay trên mép bảng dưới của phòng chờ và của màn trong ván, di chuyển theo bảng khi mở hoặc thu. Bảng đang mở rộng thì nút mờ đi và không bấm được, thu bảng xuống thì hiện lại (anh trai chốt ngày 2026-12-15). Trong ván bảng mở sẵn, nên phải thu xuống mới chat được.
  - `canChat(view)` quyết định có nút hay không: ở `lobby` và `game_over` thì ai cũng có; `in_game` thì chỉ người chơi còn sống. Server vẫn kiểm tra lại.
  - Gửi xong, nút bị khóa 2 giây (`CHAT_COOLDOWN_MS`, khớp thời gian chờ của BE).
- **Bảng 12 câu**: mở phía trên nút. Không đủ chỗ phía trên thì bảng tụt xuống, đè tạm lên bảng dưới (`panelTop`). Gửi được thì tự đóng (anh trai chốt); bị từ chối thì giữ mở và hiện lỗi. Chạm ra ngoài hoặc nhấn Escape để đóng. Mở và đóng dùng hiệu ứng lớp phủ trong [motion.md](motion.md). `z-index` 15: dưới lớp "Xem lại vai" (20) và cutscene (50).
- **Câu chat hiện trong 4 giây** (`BUBBLE_MS`, Claude chọn), ở một trong hai chỗ:
  - **Bong bóng trên đầu nhân vật** ([ChatBubble.tsx](../../src/scene/ChatBubble.tsx)) khi nhìn thấy nhân vật. Bong bóng được giữ trong mép trái và phải màn hình (`clampBubbleX`).
  - Từ 2026-12-17 (anh trai chọn): đầu bong bóng có tên người nói (chữ nhỏ màu `wood`, dài quá 7rem thì cắt bằng dấu ba chấm), và các bong bóng tự né nhau: cùng nhịp 0,1 giây với thẻ tên, `arrangeBubbles` ([chat-bubbles.ts](../../src/scene/chat-bubbles.ts)) đo bong bóng đang hiện rồi dùng `spreadLabels` đẩy cái đè nhau ra, tối đa 64px mỗi chiều (`BUBBLE_MAX_SHIFT`).
  - **Âm báo** (2026-12-17): người khác gửi câu mới thì phát tiếng `chat` hai nốt cao, nhỏ, tự tạo bằng Web Audio ([sounds.ts](../../src/audio/sounds.ts)); câu của chính mình không kêu. `incomingChatSeq` trong [quick-chat.ts](../../src/chat/quick-chat.ts) quyết định; âm lượng theo thanh Hiệu ứng trong [bảng cài đặt](settings.md).
  - **Dòng "Tên: câu"** cạnh nút chat ([ChatFeed.tsx](../../src/screens/room/ChatFeed.tsx)) khi bảng dưới cao quá nửa màn hình và che nhân vật (`coversGathering`, đo bằng `ResizeObserver`). Hiện tối đa 2 câu mới nhất. Lúc này bong bóng 3D được ẩn qua [avatar-cover.ts](../../src/scene/avatar-cover.ts) để không hiện trùng. Cách hiện này do Claude thêm, vì lúc bảng che nhân vật thì không ai thấy bong bóng.

## Dữ liệu

- Lệnh gửi `chat {phrase}` và message nhận `chat {player_id, phrase}`: xem tài liệu BE.
- `parseServerMessage` bỏ qua `phrase` không có trong `CHAT_TEXT` ([phrases.ts](../../src/chat/phrases.ts)), nên BE thêm câu mới trước thì FE cũ không lỗi, chỉ không hiện câu đó.
- Store giữ câu mới nhất của từng người trong `chats`, mỗi câu có `seq` tăng dần. `watchChatExpiry` ([chat-expiry.ts](../../src/chat/chat-expiry.ts)) xóa từng câu sau 4 giây; `RoomScreen` bật nó cùng kết nối.

**Thêm hoặc bỏ câu:** sửa BE trước, chạy `cargo test` ở BE, `pnpm sync:protocol`, rồi sửa `CHAT_TEXT`. Thiếu câu thì `pnpm typecheck` báo lỗi. Chỉ đổi chữ thì sửa `CHAT_TEXT` và bảng ở BE.

## Lỗi và rớt mạng

- Mất kết nối, gửi quá nhanh hay bị từ chối: hiện câu lỗi trong bảng 12 câu qua `useCommand`.
- Vào lại phòng thì không thấy câu cũ, vì BE không gửi lại.

## Kiểm thử

- Vitest: `src/chat/*.test.ts`, `src/store/room-store.test.ts`, `src/protocol/guards.test.ts`.
- Đã thử trong trình duyệt với 5 người chơi giả: cả 6 người chat cùng lúc ở phòng chờ và lúc thảo luận; chat ban đêm khi bảng che nhân vật; mở "Xem chi tiết" giữa chừng; tin tự mất; người đã chết có lại nút khi hết ván; quản trò đứng ngoài không có nút trong ván nhưng vẫn thấy tin.
- Thử lại cùng ngày với cảnh 3D đã có rừng, sông và hiệu ứng ánh sáng, phòng 15 người (1 người thật, 14 người chơi giả): bong bóng rõ ở phòng chờ và ban đêm, dòng "Tên: câu" đúng khi mở bảng.

## Giới hạn

- Câu gửi lúc đang chiếu cutscene bị video che và có thể hết 4 giây trước khi video xong.
- Bong bóng chỉ né nhau tối đa 64px mỗi chiều; phòng 15 người mà cả phòng cùng chat thì vẫn có thể còn chồng một phần. Né nhau, tên người nói và âm báo **chưa thử trong phòng thật** (BE không chạy lúc làm, ngày 2026-12-17); mới có test logic.
- Âm báo phát cả khi câu bị video cutscene che.
