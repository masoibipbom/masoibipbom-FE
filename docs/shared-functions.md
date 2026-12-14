# Thành phần dùng chung

> **Trạng thái:** có lớp mạng và store của F1; chưa có component dùng chung. Hành vi chi tiết: [features/room-connection.md](features/room-connection.md).

## Bảng màu

[src/styles/tokens.css](../src/styles/tokens.css) khai báo biến CSS trên `:root`, được nạp một lần qua [global.css](../src/styles/global.css). Component dùng `var(--color-…)` trong file `*.module.css` của mình, không viết mã màu rời rạc.

Giá trị lấy từ bảng màu của cutscene trong tài liệu BE (`docs/cutscene-prompt.md`, mục _Bảng màu_), để giao diện cùng tông với video.

| Biến                | Mã        | Vai trò                              |
| ------------------- | --------- | ------------------------------------ |
| `--color-night`     | `#0B1426` | Nền đêm, nền ứng dụng, `theme-color` |
| `--color-night-mid` | `#1C3A5E` | Đêm, mảng giữa                       |
| `--color-moonlight` | `#C9D6E3` | Ánh trăng, màu chữ mặc định          |
| `--color-amber`     | `#E8A33D` | Ánh sáng ngày, đuốc, đèn lồng        |
| `--color-sunrise`   | `#F4C97A` | Nắng sớm                             |
| `--color-dawn`      | `#F2B48C` | Bình minh u ám                       |
| `--color-wolf`      | `#8B1E2D` | Điểm nhấn Sói                        |
| `--color-lovers`    | `#E57A9A` | Điểm nhấn Cặp đôi                    |
| `--color-wood`      | `#5A4632` | Gỗ, đất                              |
| `--color-mist`      | `#8C96A3` | Sương                                |

## Cấu hình — [src/config.ts](../src/config.ts)

- **`resolveEndpoints(raw)`** → `{ httpBase, wsBase } | null`: đổi `VITE_API_URL` thành địa chỉ HTTP và WebSocket. `null` khi thiếu hoặc sai.
- **`endpoints`**: kết quả của hàm trên với biến môi trường lúc build. Màn hình phải xử lý trường hợp `null`.

## Giao thức — [src/protocol/](../src/protocol/)

- **`generated/`**: kiểu `ts-rs` từ BE (`ServerMessage`, `ClientMessage`, `StateView`, DTO HTTP…). Cập nhật bằng `pnpm sync:protocol`, không sửa tay.
- **`constants.ts`**: `PROTOCOL_VERSION`, `CloseCode`, `endForCloseCode(code)` → `ConnectionEnd | null`, `reconnectDelayMs(attempt)` (1s, 2s, 4s, 8s, tối đa 15s), `HEARTBEAT_INTERVAL_MS`, `REQUEST_TIMEOUT_MS`.
- **`guards.ts`**: `parseServerMessage(text)` → `ServerMessage | null`; `isCreateRoomResponse`, `isJoinRoomResponse`, `isRoomInfoResponse`, `isHttpErrorBody`. Chỉ kiểm tra nông.

## Mạng — [src/net/](../src/net/)

- **`createRoomsApi(httpBase, fetch?)`**: `createRoom`, `joinRoom`, `getRoom`, trả `HttpResult<T>`, không `throw`. **`roomSocketUrl(wsBase, code)`**: đường dẫn WebSocket của phòng.
- **`createCredentialStore(storage)`**: `load`, `save`, `clear` token theo mã phòng; nuốt lỗi của storage.
- **`createRoomConnection(options)`**: `start`, `stop`, `request(ClientMessage)` → `Promise<RequestResult>`. Nhận `socketFactory` để test; mặc định dùng `WebSocket` của trình duyệt.
- **`connectRoom(options)`**: reset store, mở kết nối, đổ message vào store, xóa token khi phiên kết thúc (`forgetsCredentials(end)`). Trả `RoomConnection`; màn hình phải gọi `stop()` khi rời phòng.

## Store — [src/store/](../src/store/)

- **`roomStore`**, **`useRoom(selector)`**: trạng thái phòng dùng chung cho UI 2D và cảnh 3D. **`createRoomStore()`** tạo store riêng cho test.
- **`applyServerMessage(snapshot, message, receivedAt)`**: hàm thuần cập nhật trạng thái theo một message.
- **`remainingMs(view, clockOffsetMs, now)`**, **`clockOffsetMs(serverTime, receivedAt)`**: thời gian còn lại của pha, đứng yên khi tạm dừng.

## Hỗ trợ test — [src/test/](../src/test/)

- **`lobbyState(version)`**, **`discussionState(serverTime, deadlineAt, paused)`**: `StateView` mẫu đúng kiểu.
- **`fakeSockets()`**, **`serverSends(socket, message)`**: socket giả cho `createRoomConnection`, ghi lại message đã gửi và cho test giả lập server.
