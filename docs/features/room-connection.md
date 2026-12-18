# Kết nối phòng (F1)

> **Trạng thái:** xong F1; F5 thêm `resume()` và `watchWake`. Màn hình F2–F4 dùng lớp này và đã chạy với BE thật trong trình duyệt trên máy tính ([lobby.md](lobby.md), [in-game.md](in-game.md)). **Chưa thử trên iPhone thật.**

## Mục đích

Gói mọi giao tiếp với BE vào một chỗ để màn hình chỉ cần đọc store và gửi lệnh:

- HTTP: tạo phòng, vào phòng, xem phòng.
- Lưu token theo mã phòng.
- WebSocket: `auth`, heartbeat, gửi lệnh có `req_id` và chờ kết quả, kết nối lại, xử lý mã đóng.
- Store zustand giữ `state` mới nhất, độ lệch đồng hồ, hàng đợi cutscene, lỗi.

Hợp đồng gốc nằm ở repo BE: `docs/features/rooms.md` và `docs/features/realtime-protocol.md`. Tài liệu này chỉ mô tả cách FE thực hiện.

## Luồng dữ liệu

```mermaid
flowchart LR
    ui["Màn hình (F2+)"] -->|createRoom / joinRoom| http["net/http.ts"]
    http -->|player_id, token| creds["net/credentials.ts (localStorage)"]
    ui -->|connectRoom| session["net/room-session.ts"]
    session --> conn["net/connection.ts (WebSocket)"]
    conn -->|ServerMessage| store["store/room-store.ts (zustand)"]
    store -->|useRoom| ui
    ui -->|connection.request(ClientMessage)| conn
    conn -.->|không mở được socket| http
```

## Kiểu dữ liệu

- Mọi kiểu message, `state` và DTO HTTP nằm trong `src/protocol/generated/`, do `ts-rs` sinh từ BE. **Không sửa tay**.
- Cập nhật: chạy `cargo test` trong repo BE (sinh lại `bindings/`), rồi `pnpm sync:protocol` ở FE. Lệnh này xóa sạch `src/protocol/generated/` rồi chép lại từ `../masoibipbom-BE/bindings`; muốn lấy từ chỗ khác thì truyền đường dẫn: `pnpm sync:protocol <thư-mục>`.
- Kiểu sinh ra chỉ có ở lúc biên dịch. Dữ liệu nhận từ mạng được kiểm tra **nông** trong `protocol/guards.ts`: đúng `type`, có `data` là object, có vài field chính (`version`, `server_time` của `state`; `code`, `message` của `error`…). Phần còn lại tin theo kiểu sinh từ BE vì server là nguồn sự thật.
- Mã đóng 4001–4006, `PROTOCOL_VERSION`, chu kỳ heartbeat và backoff không có trong kiểu sinh ra nên được viết tay trong `protocol/constants.ts`, bám bảng trong tài liệu BE.

## Cấu hình

| Biến           | Ý nghĩa                                       | Ví dụ                   |
| -------------- | --------------------------------------------- | ----------------------- |
| `VITE_API_URL` | Địa chỉ HTTP của BE, có thể có đường dẫn con. | `http://localhost:8080` |

- Dev: chép `.env.example` thành `.env.local`. Production: đặt trong cài đặt project trên Vercel.
- `resolveEndpoints` trong `src/config.ts` đổi `http→ws`, `https→wss`, bỏ `/` ở cuối. Giá trị thiếu, sai giao thức, có query, hash hoặc thông tin đăng nhập thì trả `null`; màn hình (F2) phải báo lỗi cấu hình khi `endpoints` là `null`.

## HTTP — `net/http.ts`

`createRoomsApi(httpBase, fetch?)` trả `createRoom(nickname)`, `joinRoom(code, nickname)`, `getRoom(code)`. Mỗi hàm trả `HttpResult<T>`, không `throw`:

| Kết quả                                      | Khi nào                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------ |
| `{ ok: true, data }`                         | HTTP 2xx và body đúng dạng                                                     |
| `failure.kind = 'server'` + `code`, `status` | Server trả lỗi theo hợp đồng `{"error":{"code","message"}}`                    |
| `failure.kind = 'network'`                   | `fetch` thất bại (mất mạng, CORS, DNS)                                         |
| `failure.kind = 'unexpected'` + `status`     | Body không parse được hoặc sai dạng (ví dụ trang lỗi HTML của proxy, 413 rỗng) |

Màn hình hiển thị theo `code`, không hiện nguyên `message` kỹ thuật.

## Token — `net/credentials.ts`

- `createCredentialStore(localStorage)` lưu `{ playerId, token }` dưới key `masoibipbom:room:<mã phòng>` (Claude chọn tên key).
- Lỗi của storage (Safari chế độ riêng tư, đầy bộ nhớ) bị nuốt: `load` trả `null`, `save`/`clear` không làm gì. Hệ quả là người chơi phải vào phòng lại nếu tải lại trang.

## WebSocket — `net/connection.ts`

`createRoomConnection(options)` trả `start()`, `stop()`, `request(message)`.

- **Mở kết nối:** ngay khi socket mở thì gửi `auth {token, protocol_version: 1}` và bắt đầu `ping` mỗi 25 giây. Trạng thái chỉ thành `open` khi nhận `welcome`.
- **Hạn chờ `welcome`** (thêm ngày 2026-12-18, anh trai chốt hướng sửa): quá 15 giây (`WELCOME_TIMEOUT_MS`) sau khi gửi `auth` mà chưa có `welcome` thì đóng socket bằng mã 1000 và kết nối lại theo backoff, như mất mạng. Trước đây màn tải có thể đứng mãi ở "Đang vào phòng…".
- **Gửi lệnh:** `request(ClientMessage)` gắn `req_id` dạng `c-1`, `c-2`… rồi chờ `ack` hoặc `error` có cùng `req_id`. Kết quả:
  - `{ ok: true }` khi nhận `ack`.
  - `{ ok: false, code }` với `code` là mã lỗi của server, `'disconnected'` (chưa nhận `welcome`, hoặc mất kết nối trước khi có trả lời) hoặc `'timeout'` (quá 10 giây; Claude chọn).
  - Không cập nhật lạc quan: giao diện đợi `state` mới từ server.
- **Message nhận về:** `ack` và `error` có `req_id` đang chờ chỉ dùng để trả kết quả lệnh. `pong` bị bỏ qua. `closing {code, reason}` được xử lý như nhận close frame cùng mã: FE tự đóng socket bằng mã 1000 và bỏ qua close frame của socket đó nếu nó tới sau. Có message này vì trên server production (Render) close frame của server không tới được client, xem bảng mã đóng trong `realtime-protocol.md` của BE (thêm ngày 2026-12-18; trước đó bấm Rời phòng thì kẹt trong phòng). Mọi message khác (`welcome`, `state`, `cutscene`, `error` không gắn lệnh như `rate_limited`) chuyển cho store. Message hỏng bị bỏ qua.
- **Mã đóng kết thúc phiên** (không kết nối lại):

| Mã   | `ConnectionEnd`    | Token |
| ---- | ------------------ | ----- |
| 4001 | `auth_failed`      | Xóa   |
| 4002 | `kicked`           | Xóa   |
| 4003 | `session_replaced` | Giữ   |
| 4004 | `room_closed`      | Xóa   |
| 4005 | `reload_required`  | Giữ   |
| 4006 | `left`             | Xóa   |
| —    | `room_gone`        | Xóa   |

- **Kết nối lại:** mọi mã đóng khác (1000 `heartbeat_timeout`, 1006 mất mạng, 1013 `try_again_later`…) thì chờ 1s, 2s, 4s, 8s rồi 15s cho mỗi lần sau, mở lại và gửi lại `auth` bằng token cũ. Nhận `welcome` thì đếm lại từ 1 giây. Lệnh đang chờ bị trả `'disconnected'`.
- **Phòng đã mất (`room_gone`):** trình duyệt không cho biết mã HTTP khi upgrade WebSocket thất bại, nên không thấy được 404 như tài liệu BE mô tả. Vì vậy, khi socket đóng mà **chưa từng mở được**, FE gọi `GET /api/v1/rooms/{code}`: 404 thì kết thúc với `room_gone`; mạng lỗi hoặc phòng vẫn còn thì kết nối lại như thường (Claude chọn).
- **Kết nối lại khi app quay lại (F5):** `RoomScreen` gọi `watchWake` ([net/wake.ts](../../src/net/wake.ts)) để nghe `visibilitychange` (chỉ khi trang hiện lại), `online` và `pageshow`, rồi gọi `connection.resume()`. Nếu đang chờ backoff thì mở lại ngay, báo `reconnecting`, đếm lại từ 1 giây. Nếu socket đang mở thì gửi `ping` thử: nhận bất kỳ message nào trong 5 giây (`RESUME_PROBE_MS`) thì giữ nguyên; im lặng thì đóng socket cũ bằng mã 1000, trả `'disconnected'` cho lệnh đang chờ và mở socket mới ngay (Claude chọn, vì sau khi iPhone khóa màn hình socket có thể đã chết mà chưa báo `close`). Socket đang mở dở hoặc đang có `ping` thử thì `resume()` không làm gì.
- **`stop()`:** đóng socket bằng mã 1000, hủy heartbeat và hẹn giờ kết nối lại, trả `'disconnected'` cho lệnh đang chờ. Sự kiện đến muộn từ socket cũ bị bỏ qua.

`connectRoom` trong `net/room-session.ts` nối các phần trên: reset store, mở kết nối, đổ message vào store, xóa token theo bảng trên khi phiên kết thúc.

## Store — `store/room-store.ts`

`roomStore` (zustand vanilla) và hook `useRoom(selector)`. Trạng thái:

| Field           | Ý nghĩa                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| `status`        | `idle` \| `connecting` \| `open` \| `reconnecting` \| `closed`                                                    |
| `end`           | `ConnectionEnd` khi phiên kết thúc, ngược lại `null`                                                              |
| `playerId`      | Lấy từ `welcome`                                                                                                  |
| `view`          | `StateView` mới nhất. `state` có `version` **nhỏ hơn** bản đang giữ bị bỏ; bằng hoặc lớn hơn thì thay cả          |
| `clockOffsetMs` | `server_time` trừ giờ máy lúc nhận `state`, tính lại mỗi lần nhận                                                 |
| `cutscenes`     | Hàng đợi `cutscene.id` theo thứ tự nhận; `shiftCutscene()` lấy ra cái đầu sau khi phát xong và tăng `cutsceneSeq` |
| `film`          | Phim cuối ván `{view, autoplay}`, `null` khi phòng không ở `game_over`. Chi tiết: [truth-film.md](truth-film.md)  |
| `lastError`     | `error` không gắn lệnh nào (ví dụ `rate_limited`, `bad_message`); `clearError()` để xóa                           |

Nhận `state` bằng `version` hiện tại vẫn thay (Claude chọn) vì sau khi kết nối lại server gửi lại `state` đầy đủ có thể cùng `version`.

## Đồng hồ — `store/clock.ts`

`remainingMs(view, clockOffsetMs, Date.now())` trả số mili giây còn lại tới `phase.deadline_at`, không âm, `null` khi không có deadline. Khi `room.paused` khác `null` thì trả `deadline_at - server_time` để số giây đứng yên, đúng như BE quy định. Độ lệch đồng hồ chưa trừ thời gian truyền tin, nên có thể sai vài trăm mili giây.

## Kiểm thử

`pnpm test` chạy trong môi trường Node, không cần BE:

- `config.test.ts`: đổi URL, từ chối giá trị sai.
- `protocol/constants.test.ts`, `protocol/guards.test.ts`: mã đóng, backoff, kiểm tra message.
- `net/http.test.ts`: đường dẫn, body, lỗi server, lỗi mạng, response sai dạng (dùng `fetch` giả).
- `net/credentials.test.ts`: lưu theo mã phòng, dữ liệu hỏng, storage ném lỗi.
- `net/connection.test.ts`: `auth`, `ping`, `req_id` với `ack`/`error`, hết hạn chờ, mã đóng kết thúc phiên, message `closing` (kết thúc phiên, kết nối lại đúng một lần, `auth_failed` trước `welcome`), hạn chờ `welcome`, backoff, `room_gone`, `stop()`, `resume()` (bỏ qua backoff, `ping` thử giữ hoặc bỏ socket, bỏ qua sự kiện của socket cũ).
- `net/wake.test.ts`: gọi lại khi trang hiện lại, `online`, `pageshow`; bỏ qua khi trang bị ẩn; gỡ listener. Dùng socket giả (`src/test/fake-socket.ts`) và đồng hồ giả của Vitest.
- `net/room-session.test.ts`, `store/*.test.ts`: nối vào store, xóa token, bỏ `state` cũ, hàng đợi cutscene, đồng hồ khi tạm dừng.

## Giới hạn

- `resume()` đã thử trong trình duyệt trên máy tính bằng cách phát sự kiện giả và chặn `WebSocket.send` (F5): socket còn sống thì chỉ gửi `ping`; socket bị chặn thì 5 giây sau mở socket mới và gửi lại `auth`, phòng chờ vẫn giữ. **Chưa thử trên iPhone thật** (khóa màn hình, chuyển app, tắt Wi-Fi).
- Thêm lệnh mới ở BE mà quên thêm vào `ClientMessage` thì FE không có kiểu cho lệnh đó (xem tài liệu BE, mục _Kiểu TypeScript cho FE_).
