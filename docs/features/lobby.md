# Vào phòng và phòng chờ (F2)

> **Trạng thái:** xong F2: ngày 2026-12-14 đã chạy với BE thật trong Chrome headless (giả lập màn 390×844, WebGL bằng SwiftShader), **chưa thử trên iPhone thật**. Kết quả ở mục _Kiểm thử_.

## Mục đích

Người chơi tạo phòng hoặc vào phòng bằng mã hay QR, ngồi quanh đống lửa trong phòng chờ. Chủ phòng chỉnh cài đặt, mời người ra, nhượng quyền rồi bắt đầu ván. Khi phòng chuyển sang `in_game` thì sang màn hình trong ván: [in-game.md](in-game.md). Thanh mã phòng có thêm nút "Bật tiếng" cho cutscene, và 12 video được tải trước ngay từ phòng chờ.

Hợp đồng gốc nằm ở BE: `docs/features/rooms.md` (HTTP) và `docs/features/realtime-protocol.md` (mục _Lobby_, _Cài đặt phòng_, _Mã lỗi_, _Mã đóng kết nối_). Lớp mạng dùng lại [room-connection.md](room-connection.md).

## Định tuyến

| Đường dẫn     | Màn hình                                                               | Mã                                                               |
| ------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `/`           | Menu chính: tạo phòng, nhập mã phòng, xem [main-menu.md](main-menu.md) | [HomeScreen.tsx](../../src/screens/HomeScreen.tsx)               |
| `/join/:code` | Xem phòng, nhập tên rồi vào. QR của phòng trỏ tới đây                  | [JoinScreen.tsx](../../src/screens/JoinScreen.tsx)               |
| `/roles`      | Thư viện vai trò: [role-library.md](role-library.md)                   | [roles/RolesScreen.tsx](../../src/screens/roles/RolesScreen.tsx) |
| `/room/:code` | Kết nối WebSocket, phòng chờ, thông báo kết thúc phiên                 | [room/RoomScreen.tsx](../../src/screens/room/RoomScreen.tsx)     |
| Khác          | Chuyển về `/`                                                          | [App.tsx](../../src/App.tsx)                                     |

- Đường dẫn `/join/{CODE}` theo tài liệu BE. `/room/:code` do Claude chọn.
- Lần đầu mở `/`, `/join/:code` hoặc `/roles` thì [ảnh bìa](cover.md) hiện trước, chạm mới vào màn hình.
- `VITE_API_URL` thiếu hoặc sai thì mọi đường dẫn chỉ hiện thông báo lỗi cấu hình.
- Mở thẳng `/join/...` hay `/room/...` cần server trả `index.html` cho mọi đường dẫn. `pnpm dev` đã làm vậy; trên Vercel dùng rewrite trong [vercel.json](../../vercel.json), xem [deploy.md](deploy.md).

## Luồng chính

1. **Tạo phòng:** nhập tên → `POST /api/v1/rooms` → lưu token theo mã phòng → `/room/{code}`.
2. **Vào bằng mã:** chọn **Vào phòng** ở menu chính, nhập 6 chữ số → `/join/{code}`. Quét QR cũng tới đây.
3. **`/join/{code}`:**
   - Đã có token của phòng này trong máy thì chuyển ngay sang `/room/{code}` để vào lại.
   - Chưa có token: gọi `GET /api/v1/rooms/{code}`, hiện số người. Phòng không ở `lobby` hoặc đã đủ người thì báo và không cho nhập tên. Server vẫn kiểm tra lại khi vào.
   - Nhập tên → `POST /api/v1/rooms/{code}/players` → lưu token → `/room/{code}` (thay lịch sử để nút Back không quay lại form).
4. **`/room/{code}`:** không có token thì chuyển về `/join/{code}`. Có token thì `connectRoom`; rời màn hình thì `stop()` và xóa store.

Tên được kiểm tra sớm ở FE (`lobby/validation.ts`): trim, 1–10 ký tự Unicode tính theo code point như `chars().count()` của BE. Mã phòng chỉ nhận đúng 6 chữ số ASCII.

## Phòng chờ

Cảnh 3D phủ nền ([village-scene.md](village-scene.md)), giao diện nổi bên trên (anh trai chốt ngày 2026-12-14):

- **Đầu trang** ([RoomHeader.tsx](../../src/screens/room/RoomHeader.tsx)): mã phòng; nút icon **chép** ngay cạnh mã phòng (SVG vẽ trong `RoomHeader.tsx`, vùng chạm 44px) chép 6 chữ số vào clipboard và đổi sang icon dấu tích màu nắng sớm trong 2 giây; chép lỗi (ví dụ trang mở qua `http://` bằng IP LAN, không phải secure context nên không có `navigator.clipboard`) thì báo để người chơi chạm giữ mã và chép tay, mã đặt `user-select: all` cho dễ chọn; **mã QR** chứa `<origin>/join/{code}` luôn hiện ở ô bên phải đầu trang, cạnh mã phòng (xem _Ô QR trên đầu trang_ bên dưới); nút **Mời** chỉ có icon người kèm dấu cộng (anh trai yêu cầu 2026-12-15, `aria-label` "Mời bạn vào phòng") dùng Web Share API, máy không hỗ trợ thì chép link và icon đổi sang dấu tích trong 2 giây, chép cũng lỗi thì hiện link để tự chép.
  - **Thu lên, mở xuống** (anh trai yêu cầu ngày 2026-12-16): chạm thanh ở đáy bảng. Thu lên thì QR và các nút trượt lên rồi ẩn, chỉ còn một thanh mỏng có mã phòng (192px còn 83px ở khổ 360×640; ngày 2026-12-17 anh trai yêu cầu hạ vạch kéo sát viền dưới và làm mỏng đáy bảng, trước đó là 209px và 92px). Vùng chạm của thanh vẫn cao khoảng 44px nhờ `::after` phủ xuống viền bảng. Lề bảng đặt bằng `header.header` để không bị lề của `Panel` đè. Vào phòng thì bảng mở sẵn; trong ván cũng có thanh này. Trạng thái không lưu lại: đổi từ phòng chờ sang ván hoặc tải lại trang thì bảng mở.
- **Ảnh mặt**: nút đầu tiên trong hàng nút của đầu trang mở hộp thoại chọn và crop ảnh mặt cho nhân vật của mình; chỉ có ở phòng chờ. Chi tiết: [player-faces.md](player-faces.md).
- **Bảng dưới** ([Lobby.tsx](../../src/screens/room/Lobby.tsx)): chạm thanh trên cùng để mở hoặc thu gọn (chưa có kéo bằng tay). Phần mở thêm trượt chiều cao và mờ dần trong 280ms bằng `Collapse`: [motion.md](motion.md).
  - Luôn hiện: số người chơi / `max_players` (không tính quản trò đứng ngoài), bộ vai từ `room.role_setup` (FE không tự tính số Sói), cảnh báo khi `role_setup.valid = false` (quá nhiều Sói, bật nhiều vai Sói hơn số Sói, hoặc không còn Dân), nút **Chọn vai** và **Bắt đầu ván** cho chủ phòng hoặc dòng "Chờ … bắt đầu ván" cho người khác.
  - Khi mở: danh sách người chơi, cài đặt, nút **Rời phòng** có bước xác nhận.
- **Nút thư viện vai trò** (icon quyển sách) trên đầu trang, cạnh nút loa, có cả trong ván: [role-library.md](role-library.md).
- **Nút chat mẫu** nổi trên mép bảng dưới: [quick-chat.md](quick-chat.md).
- **Nút thu phóng, về góc gốc và vuốt xoay camera** (cũng có trong ván), xếp dọc ngay trên nút chat: [village-scene.md](village-scene.md#thu-phóng-và-xoay).
- **Danh sách người chơi** ([PlayerList.tsx](../../src/screens/room/PlayerList.tsx)): theo `seat`, tên của mình màu vàng, chấm sáng khi đang kết nối, nhãn _Bạn_, _Chủ phòng_, _Đứng ngoài_. Chủ phòng thấy nút **Nhượng** (tắt khi người kia mất kết nối, vì BE trả `invalid_target`) và **Mời ra**, cả hai có bước xác nhận.
- **Cài đặt** ([SettingsPanel.tsx](../../src/screens/room/SettingsPanel.tsx)): người thường chỉ xem. Mục _Bộ vai trong ván_ là dải tranh nhỏ ([RoleStrip.tsx](../../src/screens/room/RoleStrip.tsx)) gồm Sói thường, các vai đang bật và Dân, ai cũng chạm được để xem luật vai. Số Sói và vai đặc biệt chỉnh ở [bảng chọn vai](#bảng-chọn-vai). Phần còn lại chủ phòng chỉnh ngay tại đây:
  - Chế độ quản trò (3 lựa chọn).
  - `max_players` (bước 1), `night_step_secs` (bước 5 giây), `discussion_secs` (bước 30 giây), `vote_secs` (bước 5 giây). Nút +/− dừng ở giới hạn ghi trong tài liệu BE; server vẫn là nơi kiểm tra. Bước nhảy do Claude chọn.
  - `reveal_role_on_death`, `witch_sees_bite_after_save`, `announce_suspects` (nhãn "Linh cảm của làng").
  - Mục **Túi mù**: `secret_mode` và một công tắc cho mỗi mode trong `secret_pool`. Xem [secret-mode.md](secret-mode.md).
- **Người cheat j97** chọn vai của mình trong dải _Bộ vai trong ván_: [cheat-code.md](cheat-code.md).

Mỗi thao tác gửi một lệnh rồi **chờ `state` mới**, không cập nhật lạc quan. Trong lúc chờ `ack`, nhóm nút liên quan bị khóa; riêng bảng chọn vai chỉ khóa lá vừa chạm.

### Bảng chọn vai

Từ ngày 2026-12-17, thay danh sách 14 công tắc xếp dọc trong cài đặt (anh trai yêu cầu tối ưu khi có nhiều vai; bố cục do Claude chọn). Mã: [RolePicker.tsx](../../src/screens/room/RolePicker.tsx). Chỉ chủ phòng mở được, bằng nút **Chọn vai** luôn hiện cạnh **Bắt đầu ván**. Đang mở mà bị chuyển quyền chủ phòng thì bảng tự đóng. Ô Sói căn tranh riêng (`.wolves`) để con Sói nằm gọn giữa khoảng trống bên trái bộ nút, không bị nút che.

- **Lưới thẻ** 3 cột, chia theo phe của thư viện vai (`ROLE_GROUPS`): Phe Sói, Phe Dân, Chơi một mình. Đầu mỗi nhóm ghi số vai đang bật.
- **Chạm lá** để bật hoặc tắt: bật thì tranh có màu, viền hổ phách và dấu tích; tắt thì tranh xám tối. Nút **i** ở góc lá mở luật của vai (`RoleDetail`, dùng chung với [thư viện vai trò](role-library.md)).
- **Ô Sói** có nút −/+ từ 1 tới `role_setup.max_wolves` (ít hơn một nửa số người). Chưa chỉnh thì ghi "Theo số người"; bấm là gửi `wolves` và giữ nguyên số đó, ghi "Tự chọn". Sau đó có người rời làm số Sói vượt mức thì hiện cảnh báo và server không cho bắt đầu.
- **Sói Đầu Đàn và Sói Pháp Sư** (từ 2026-12-17) nằm trong số Sói, không cộng thêm người. Đang bật thì ô Sói ghi "Gồm N lá Sói đang bật", dòng đếm không tính vào vai đặc biệt, và dòng bộ vai ghi dạng "3 Sói (có Sói Đầu Đàn)". Bật nhiều hơn số Sói thì cảnh báo và server không cho bắt đầu. Dải tranh hiện số Sói **thường** còn lại.
- **Ô Dân** chỉ để xem, lấy từ `role_setup.villagers`.
- **Chân bảng** đứng yên khi cuộn: thanh màu tỉ lệ Sói / vai đặc biệt / Dân, dòng đếm kèm số người mà bộ vai đang chia (dưới 5 người thì server tính cho 5), hoặc câu cảnh báo khi `role_setup.valid = false`. Nút **Về gợi ý** gửi `roles: "suggested"` (số Sói cũng về tự động); đang theo gợi ý thì nút bị khóa và ghi "Đang gợi ý".
- **Bật liền nhiều vai:** mỗi lần chạm gửi `update_settings` chỉ có vai đó. BE giữ nguyên trường không gửi, nên các lệnh gửi gần nhau không ghi đè nhau. Lá đang chờ server thì mờ nhịp nhàng và bỏ qua lần chạm thêm.
- Sói Đầu Đàn, Sói Pháp Sư và mười vai từ Bán sói trở đi trong `ROLE_ORDER` không có trong bộ gợi ý nên chủ phòng tự bật.

## Lệnh WebSocket dùng tới

| Lệnh              | Gửi từ                                              |
| ----------------- | --------------------------------------------------- |
| `update_settings` | Cài đặt, bảng chọn vai; chỉ gửi phần thay đổi       |
| `kick`            | Danh sách người chơi                                |
| `transfer_host`   | Danh sách người chơi                                |
| `start_game`      | Nút Bắt đầu ván                                     |
| `leave`           | Nút Rời phòng; server đóng 4006 → về màn hình chính |
| `chat`            | Nút chat mẫu                                        |

Lệnh đi qua `useCommand()` ([room-commands.ts](../../src/screens/room/room-commands.ts)), trả `true/false` và giữ câu lỗi tiếng Việt cho thao tác đó.

## Lỗi và rớt mạng

- **Lỗi HTTP:** hiện theo `code` qua `httpFailureText` ([lobby/messages.ts](../../src/lobby/messages.ts)); lỗi mạng và response lạ có câu riêng. Không hiện nguyên `message` của server.
- **Lỗi lệnh:** `commandErrorText` cho mọi `ErrorCode` của BE, cộng `disconnected` và `timeout` của FE. Hiện ngay dưới thao tác vừa bấm.
- **Đang kết nối lại:** dải thông báo "Mất kết nối, đang thử lại…" ở đầu màn hình; vẫn hiện `state` cũ.
- **Phiên kết thúc** ([EndNotice.tsx](../../src/screens/room/EndNotice.tsx)), theo bảng mã đóng của BE:

| `ConnectionEnd`    | Hiện                                | Nút chính                                    |
| ------------------ | ----------------------------------- | -------------------------------------------- |
| `auth_failed`      | Phiên vào phòng đã hết hiệu lực     | Vào lại phòng → `/join/{code}`               |
| `kicked`           | Bạn đã bị mời ra khỏi phòng         | Về màn hình chính                            |
| `session_replaced` | Phòng đang mở ở nơi khác            | Dùng ở máy này: mở kết nối mới bằng token cũ |
| `room_closed`      | Phòng đã đóng                       | Về màn hình chính                            |
| `reload_required`  | Cần tải lại trang                   | Tải lại trang                                |
| `room_gone`        | Phòng không còn tồn tại             | Về màn hình chính                            |
| `left`             | Không hiện, về thẳng màn hình chính | —                                            |

**Mascot sói** ([Mascot.tsx](../../src/components/Mascot.tsx), anh trai yêu cầu ngày 2026-12-15), ảnh trang trí nên `alt` rỗng:

- Sói đi lạc (`lost`): `room_gone`, `room_closed`; ở `/join/:code` khi BE trả `not_found` hoặc mã sai định dạng.
- Sói vấp dây (`error`): `auth_failed`, `reload_required`; ở `/join/:code` khi tra phòng gặp lỗi khác (mất mạng, server lỗi).
- `kicked`, `session_replaced` và phòng đầy hoặc đang chơi thì không có ảnh, vì không phải lỗi (Claude chọn).

Ảnh không nằm trong danh sách tải trước; khi mất mạng có thể chưa tải được, lúc đó chỉ còn chữ. Nguồn ảnh: [mascot-prompt.md](../mascot-prompt.md).

"Dùng ở máy này" chỉ chạy khi người dùng bấm, nên hai thiết bị không tự giành phiên của nhau (Claude chọn).

## Kiểm thử

Chạy `pnpm test`, môi trường Node, không cần BE:

- `lobby/validation.test.ts`: tên (trim, đếm Unicode, quá dài), mã phòng (giữ số 0, chặn chữ số không phải ASCII), link QR.
- `lobby/messages.test.ts`: ánh xạ lỗi HTTP theo `code`, lỗi mạng, hành động của từng `ConnectionEnd`.
- `lobby/settings.test.ts`: bước +/− dừng ở giới hạn, định dạng thời gian, đếm người chơi bỏ quản trò đứng ngoài, chuỗi bộ vai, chia vai theo phe và dòng đếm của bảng chọn vai.

Component React chưa có test vì môi trường test chưa có DOM; thêm thư viện test DOM thì cần anh trai duyệt.

**Thử với BE thật** (2026-12-14): BE chạy `cargo run`, FE chạy `pnpm dev`, Chrome headless điều khiển qua DevTools Protocol, mỗi người chơi một browser context riêng (localStorage riêng). Đã qua:

- Tạo phòng, 4 người vào bằng `/join/{code}`; cả 5 thấy nhau, nhân vật ngồi quanh lửa.
- Chủ phòng tăng thời gian thảo luận, bật Phù thủy; người thường thấy ngay giá trị mới và bộ vai mới, không có nút chỉnh.
- Mời ra (số người giảm, người đó biến khỏi danh sách), nhượng chủ phòng (người cũ chuyển sang "Chờ … bắt đầu ván"), rời phòng (về `/`, token bị xóa).
- Tắt BE: các máy hiện "Mất kết nối, đang thử lại…". Bật lại BE: phòng trong RAM đã mất nên mọi máy chuyển sang "Phòng không còn tồn tại".

**Ô QR trên đầu trang (anh trai chốt 2026-12-15).** Trước đây nút **QR** mở một lớp phủ có mã QR lớn. Anh trai thấy ô bên phải mã phòng còn trống nên chọn cho QR luôn hiện sẵn ở đó, bỏ nút QR và bỏ lớp phủ (`QrInvite`).

- Đầu trang chia hai cột: bên trái là mã phòng, nút chép, rồi hàng nút (loa, Mời); bên phải là mã QR, cao gần bằng cả khối bên trái.
- Mã QR rộng 7,5rem (khoảng 106px trong Chrome thử), nằm trên tấm nền màu giấy cũ (trộn `moonlight` với `sunrise`, đổi qua biến `--qr-light` của `QrCode`), viền gỗ, không có quầng sáng. Ô QR vẫn tối trên nền sáng và không có gì đè lên mã.
- Chỉ hiện ở phòng chờ (`invite` mặc định `true`). Trong ván `GameScreen` đặt `invite={false}` nên không có QR và nút Mời; đầu trang giữ bố cục một hàng như cũ.
- Dòng báo lỗi chép mã hay hiện link nằm dưới, trải hết bề ngang đầu trang.

Đã chụp trong Chrome headless ngày 2026-12-15 ở khổ 375, 390 và 430px: QR nằm gọn bên phải, không đè lên mã phòng hay nút, không có lỗi console. **Chưa quét thử bằng camera iPhone** ở kích thước nhỏ này.

**Bảng chọn vai** (2026-12-17): đã thử trong trình duyệt của app Claude (Chromium, 390×844 và 360×640) với BE thật chạy local, phòng 8 người tạo qua HTTP:

- Chạm ba vai liền nhau không chờ, cả ba đều bật. Bật đủ 14 vai, đổi số Sói, về gợi ý đều đúng theo `state`.
- Cảnh báo hiện khi hết chỗ cho Dân và mất khi bớt vai.
- Mở và đóng luật vai từ nút **i** thì bảng chọn vai vẫn mở.
- Không tràn ngang, mọi nút trong bảng từ 44px trở lên.
- Người thường không có nút **Chọn vai**, vẫn chạm được dải tranh để xem luật.

**Chưa thử trên iPhone thật**, chưa thử lúc rớt mạng và lúc bị chuyển quyền khi bảng đang mở.

Lỗi tìm thấy khi thử và đã sửa: lớp QR bị bảng dưới đè; nhà phía trước che đống lửa; nhân vật của phòng đã mất vẫn ngồi quanh lửa khi phiên kết thúc.

Một lần trong lúc thử, một máy bị đóng 4001 (`auth_failed`) ngay sau khi vào phòng. Dựng lại đúng trình tự kết nối hai lần của React StrictMode bằng script Node gửi `auth` ngay: 12/12 lần thành công, nên nhiều khả năng do Chrome headless vẽ 5 cảnh WebGL bằng CPU làm tab đó gửi `auth` trễ quá 10 giây. Chưa chứng minh được chắc chắn; cần để ý khi thử trên điện thoại thật.

Thử trên iPhone qua LAN cần thêm origin LAN vào `CORS_ALLOWED_ORIGINS` của BE.

## Giới hạn

- Chưa thử trên iPhone thật (Safari, safe area, bàn phím ảo, Web Share).
- Bảng mã phòng và bảng dưới mở/thu bằng chạm hoặc vuốt trên tay nắm (từ 2026-12-17, xem [motion.md](motion.md)); bảng không bám theo ngón tay. Vuốt chưa thử trên iPhone thật.
- Khi bảng mã phòng đang thu thì phải mở ra mới bấm được các nút trên đó (thư viện vai, loa, mời, xem lại vai).
- Kiểm tra "đủ người" ở `/join` dựa trên `player_count`/`max_players` lúc tải trang; server vẫn quyết định khi vào.
- Bundle: từ 2026-12-17 cảnh 3D và thẻ vai 3D nạp lazy. Đo ngày 2026-12-17: trước khi tách là một file 1.844 KB (gzip 573 KB); sau khi tách, file chính 495 KB (gzip 162 KB), three.js và R3F nằm trong chunk dùng chung khoảng 920 KB (gzip 244 KB, Rolldown tự đặt tên theo `palette`), cảnh làng 432 KB (gzip 169 KB). Giao diện 2D hiện trước, cảnh 3D hiện sau khi chunk tải xong.
