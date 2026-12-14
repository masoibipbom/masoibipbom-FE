# Màn hình trong ván và cutscene (F3)

> **Trạng thái:** xong mã F3 ngày 2026-12-14. Đã thử với BE thật trong trình duyệt của Claude (khổ 375×812): 1 người thật + 4 bot, chơi trọn một ván tới `win_village`, mở ván thứ hai rồi kết thúc bằng `end_game`. **Chưa thử trên iPhone thật**, chi tiết ở mục _Kiểm thử_.

## Mục đích

Khi phòng chuyển sang `in_game` hoặc `game_over`, người chơi thấy pha hiện tại, đồng hồ, việc mình cần làm và gửi lệnh trong ván. Cutscene phát toàn màn hình theo message `cutscene`. Cảnh 3D đổi ánh sáng ngày/đêm và cho người chết nằm xuống.

FE chỉ hiển thị `state` và gửi lệnh; mọi kiểm tra luật (mục tiêu hợp lệ, ai được làm gì) do server quyết định. Luật chơi: `../masoibipbom-BE/docs/game-rules.md`. Giao thức: `../masoibipbom-BE/docs/features/realtime-protocol.md` (mục _Lệnh client gửi lên_, _Sự kiện server gửi xuống_, _M3.1_, _M3.2_).

## Quyết định của anh trai (2026-12-14)

| Điểm                     | Chốt                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Phạm vi                  | Mọi màn 2D trong ván + ánh sáng ngày/đêm + nhân vật chết. Lật thẻ vai **3D** để sau                                     |
| Cutscene                 | Làm trong F3. Chép 12 video từ `assets/` sang `public/cutscenes/`, giữ tên                                              |
| Âm thanh                 | Mặc định phát tắt tiếng, có nút "Bật tiếng"                                                                             |
| Cách chiếu               | Toàn màn hình, không có nút bỏ qua, phát lần lượt; video lỗi thì bỏ                                                     |
| Tải trước                | `preload="auto"` cả 12 video khi ở trong phòng                                                                          |
| Thao tác giả (`decoy`)   | Cùng khung với hành động thật (danh sách + nút xác nhận), chỉ khác câu hướng dẫn. Phù thủy và Cupid có điều khiển riêng |
| Bỏ phiếu                 | Cạnh mỗi tên: số phiếu và tên người vote. Không đoán ai sẽ bị treo                                                      |
| Gia hạn                  | Một nút +30 giây                                                                                                        |
| Thẻ vai                  | Tên vai + mô tả ngắn do FE viết; Sói thấy đồng đội                                                                      |
| Người chết trong cảnh 3D | Phát hoạt ảnh `die` rồi giữ khung cuối                                                                                  |
| Ngày/đêm                 | Đêm: `lobby`, `role_reveal`, `night`. Ngày: `dawn`, `hunter_shot`, `discussion`, `vote`, `game_over`                    |
| Bố cục                   | Giống phòng chờ: thanh mã phòng trên cùng, cảnh 3D ở giữa, sheet đá phía dưới                                           |
| Quản trò đứng ngoài      | Thấy đủ bảng `moderator`                                                                                                |
| Kết thúc ván             | Xác nhận 2 bước                                                                                                         |

Sau đó anh trai cho phép Claude tự quyết theo phương án đề xuất. Những chi tiết Claude chọn được ghi "Claude chọn" bên dưới.

## Màn hình

[GameScreen.tsx](../../src/screens/room/game/GameScreen.tsx) thay cho câu chờ cũ trong `RoomScreen` khi `room.status` khác `lobby`.

- **Thanh trên:** mã phòng và nút "Bật tiếng". Ẩn nút QR và Mời vì người mới không vào được khi đang chơi.
- **Đầu sheet:** tên pha (`Đêm 2 · lượt Bảo vệ`…) và đồng hồ. Chạm để mở "Chi tiết".
- **Thân sheet**, theo thứ tự: bảng tạm dừng (nếu có), nội dung pha, bảng quản trò đứng ngoài (nếu có), nút quản trò (nếu có), phần chi tiết khi mở.

| `phase.kind`  | Hiển thị                                                                                                                                                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role_reveal` | Thẻ úp, nút "Lật thẻ"/"Úp thẻ" (Claude chọn, để người ngồi cạnh không nhìn thấy). Mặt thẻ: tên vai, mô tả, đồng đội Sói. Nút "Sẵn sàng" gửi `ready`                                                                                           |
| `night`       | Theo `prompt.action`: danh sách `prompt.targets` (chung cho mọi người) và nút xác nhận. Không có `prompt` thì báo đã chết, đang làm quản trò, hoặc chờ lượt                                                                                   |
| `dawn`        | Người vừa chết (`last_deaths`, kèm vai nếu `players[].role` có giá trị) hoặc "Đêm qua không ai chết"                                                                                                                                          |
| `hunter_shot` | Thợ săn thấy danh sách để bắn (`hunter_shoot`); người khác thấy "Thợ săn đang chọn người để bắn"                                                                                                                                              |
| `discussion`  | Câu nhắc thảo luận và người vừa chết                                                                                                                                                                                                          |
| `vote`        | Người còn sống theo ghế, số phiếu, tên người vote. Chạm tên là gửi `vote` ngay (Claude chọn, vì được đổi phiếu tới hết giờ). Nút "Bỏ phiếu trắng" gửi `target: null`. Nút của chính mình và của người không có trong `prompt.targets` bị khóa |
| `game_over`   | Phe thắng hoặc "Không ai thắng", mọi người kèm vai, đánh dấu người thắng. Chủ phòng có "Về phòng chờ" (`return_to_lobby`)                                                                                                                     |

### Hành động ban đêm

[TargetPrompt.tsx](../../src/screens/room/game/TargetPrompt.tsx), câu chữ ở `PROMPT_COPY` trong [game/prompt.ts](../../src/game/prompt.ts).

| `prompt.action` | Lệnh gửi                   | Riêng                                                                                                                                                                                        |
| --------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cupid_pair`    | `cupid_pair {a, b}`        | Chọn 2 người, chọn thêm thì bỏ người chọn sớm nhất                                                                                                                                           |
| `guard_protect` | `guard_protect {target}`   | Nhắc người đã bảo vệ đêm trước (`knowledge.guard_last_target`)                                                                                                                               |
| `wolf_choose`   | `wolf_choose {target}`     | Cạnh mỗi tên ghi Sói nào đang chọn (`prompt.wolf_choices`). Gửi lại được để đổi                                                                                                              |
| `witch_act`     | `witch_act {save, poison}` | Hiện người bị cắn (`prompt.bitten_id`). Nút "Dùng bình cứu" khóa khi đã dùng hoặc không thấy ai bị cắn. Chọn một người trong danh sách là dùng bình độc. Gửi được cả khi không dùng bình nào |
| `seer_check`    | `seer_check {target}`      | Gửi xong hiện "X là Tốt/Xấu" lấy từ `knowledge.seer_results`                                                                                                                                 |
| `decoy`         | `decoy {target}`           | "Chọn người bạn nghi ngờ"                                                                                                                                                                    |
| `hunter_shoot`  | `hunter_shoot {target}`    | Dùng ở pha `hunter_shot`                                                                                                                                                                     |

Sau khi gửi (`prompt.submitted`) thì danh sách khóa và hiện câu chờ, trừ Sói. Lựa chọn trên màn được xóa khi sang bước mới (component có `key` theo đêm, bước, hành động).

### Chi tiết

- **Của bạn:** vai, người yêu (`you.lover_id`), đồng đội Sói, kết quả soi, bình thuốc, người đã bảo vệ đêm trước.
- **Người chơi:** chấm kết nối, ghế, tên (gạch ngang khi chết), nhãn Đã chết, vai (khi `players[].role` có giá trị), Bạn, Người yêu, Sói (đồng đội), Chủ phòng, Đứng ngoài.

### Quản trò

Nút nào hiện do `moderatorControls(view)` trong [game/moderator.ts](../../src/game/moderator.ts) quyết định, theo bảng quyền ở mục M3.2 của tài liệu BE. Server vẫn kiểm tra lại.

- `host_plays`, `host_spectates`: Bỏ qua (`mod_skip`, ẩn khi tạm dừng), +30 giây (`mod_extend`), Tạm dừng (`mod_pause`, ẩn khi quản trò đã tạm dừng), Kết thúc ván.
- `auto`: chỉ Bỏ qua và +30 giây ở `discussion`, `vote`; Kết thúc ván.
- "Kết thúc ván" hỏi lại "Kết thúc ván này? Không ai thắng." rồi mới gửi `end_game`.
- **Tạm dừng** (`room.paused`): sheet hiện người mất kết nối. Chủ phòng có "Chơi tiếp" (`mod_resume`). Khi chủ phòng đang mất kết nối, người khác có "Đồng ý chơi tiếp" (`vote_resume`, `aria-pressed` khi đã đồng ý) và số người đã đồng ý trên số người đang kết nối.
- **Quản trò đứng ngoài** (`view.moderator` khác `null`): bảng cặp đôi, bình thuốc, người Bảo vệ đêm trước, kết quả soi, Thợ săn đang bắn, và trong đêm: ai đã gửi, lựa chọn của Cupid, Bảo vệ, Sói, Phù thủy.

### Đồng hồ

`phaseClock(view, offset, now)` trong [store/clock.ts](../../src/store/clock.ts):

- Lúc cutscene còn chiếu (`now < cutscene_until`): đứng yên ở thời lượng pha (`deadline_at - cutscene_until`), ghi "Chờ video".
- Lúc tạm dừng: đứng yên như `remainingMs`, ghi "Tạm dừng".
- Còn lại thì đếm ngược. Màn hình vẽ lại mỗi 250 ms (`useNow`).

## Cutscene

[CutsceneStage.tsx](../../src/cutscene/CutsceneStage.tsx) bọc phòng chờ và màn trong ván.

- Một thẻ `<video playsInline>` duy nhất, luôn được gắn, đặt trong lớp phủ toàn màn hình (`createPortal` vào `body`). Lớp phủ ẩn bằng `visibility: hidden` khi hàng đợi rỗng.
- Phát cái đầu hàng đợi `cutscenes` của store. Hết video (`ended`), video lỗi (`error`) hoặc quá **20 giây** (`CUTSCENE_WATCHDOG_MS`, Claude chọn, dài hơn video dài nhất 15 giây) thì gọi `shiftCutscene()` sang cái tiếp theo.
- `play()` có tiếng bị trình duyệt chặn thì tự tắt tiếng rồi phát lại; vẫn lỗi thì bỏ qua video đó. Giao diện vẫn bám `state`, không chờ sự kiện của video.
- Store có thêm `cutsceneSeq`, tăng mỗi lần `shiftCutscene`, để hai cutscene trùng tên liền nhau vẫn được phát hai lần.
- **Bật tiếng** ([SoundToggle.tsx](../../src/cutscene/SoundToggle.tsx)) có ở thanh trên của phòng chờ, màn trong ván và góc lớp phủ khi đang chiếu. Nút có `aria-pressed`. Khi bật lúc không có video, FE gọi `play()` rồi `pause()` ngay trong thao tác chạm để trình duyệt cho phép thẻ video đó phát có tiếng về sau. Trạng thái tiếng không lưu; tải lại trang thì trở về tắt tiếng.
- **Tải trước:** 12 thẻ `<video preload="auto" muted>` ẩn, có mặt suốt khi ở trong phòng.
- Video tĩnh nằm ở `public/cutscenes/<cutscene.id>.mp4`, chép từ `assets/` ngày 2026-12-14 (anh trai đồng ý). File gốc trong `assets/` giữ nguyên. Đổi video thì chép lại cả hai chỗ, và cập nhật thời lượng ở BE (`Cutscene::secs`).

### Thời lượng video và BE

Đo từ header MP4 ngày 2026-12-14: `cupid_pair` 15 s, `lynch` và `hunter_shot` 12 s, `dawn_deaths` 10 s, `night_falls`, `lover_died`, `win_*` 8 s, `no_winner` 6 s, `dawn_no_death` và `no_lynch` 4 s. Tất cả H.264 + AAC, có faststart. 8/12 file vượt 4 MB (lớn nhất 6,6 MB, tổng khoảng 60 MB), lệch quy cách của BE.

Cùng ngày, `Cutscene::secs` ở BE (`src/realtime/game.rs`) được đổi từ 10 giây chung sang thời lượng từng video làm tròn lên. **BE đang chạy phải khởi động lại** mới dùng số mới.

## Cảnh 3D

- [Daylight.tsx](../../src/scene/Daylight.tsx): nền, sương, đèn bán cầu, đèn hướng chuyển dần giữa đêm và ngày trong 3 giây (`DAYLIGHT_TRANSITION_SECS`). Ban ngày ẩn sao. Màu lấy từ `tokens.css`: trời ngày trộn `dawn` và `sunrise`, đất `wood`, nắng `sunrise`. Pha nào là ngày: `isDaytime` trong [day-cycle.ts](../../src/scene/day-cycle.ts).
- [Avatar.tsx](../../src/scene/Avatar.tsx): `alive = false` thì phát `die` một lần và giữ khung cuối; nhãn tên gạch ngang. Avatar được gắn khi người đó đã chết (vào lại giữa ván) thì nhảy thẳng tới khung cuối. Về phòng chờ (`alive` lại `true`) thì ngồi lại.

## Message WebSocket dùng tới

- Nhận: `state`, `cutscene`. Không có message mới.
- Gửi: `ready`, `cupid_pair`, `guard_protect`, `wolf_choose`, `witch_act`, `seer_check`, `decoy`, `hunter_shoot`, `vote`, `vote_resume`, `mod_skip`, `mod_extend`, `mod_pause`, `mod_resume`, `end_game`, `return_to_lobby`. Định nghĩa: mục _Lệnh client gửi lên_ của tài liệu giao thức BE.

## Lỗi và rớt mạng

- Lệnh bị từ chối: dòng lỗi tiếng Việt (`commandErrorText`) ngay dưới chỗ thao tác, không cập nhật lạc quan.
- Mất kết nối: banner "Mất kết nối, đang thử lại…" như phòng chờ. Kết nối lại thì nhận `state` đầy đủ nhưng không nhận lại cutscene đã phát.
- Người khác rớt mạng: bảng tạm dừng như mục _Quản trò_.

## Kiểm thử

Unit test (Vitest, môi trường Node, không có DOM):

- `game/prompt.test.ts`: chọn 1 hay 2 người, bỏ chọn, lệnh gửi lên cho từng `prompt.action`, Phù thủy gửi khi không dùng bình.
- `game/votes.test.ts`: gom phiếu theo mục tiêu, xếp theo ghế, phiếu trắng.
- `game/moderator.test.ts`: nút quản trò theo chế độ, pha, tạm dừng; `canVoteResume`.
- `game/players.test.ts`: tra tên, ghế; định dạng đồng hồ.
- `store/clock.test.ts`: `phaseClock` lúc chiếu cutscene, sau khi chiếu, tạm dừng giữa lúc chiếu.
- `store/room-store.test.ts`: `cutsceneSeq`.
- `scene/day-cycle.test.ts`: pha ngày/đêm, bước chuyển ánh sáng.
- `cutscene/cutscenes.test.ts`: đủ 12 cutscene và mỗi cái có file trong `public/cutscenes/`.

Đã thử bằng tay trong trình duyệt của Claude (Chromium, khổ 375×812) với BE local, 1 người thật làm chủ phòng ở `host_plays` + 4 bot bằng script Node:

- Xem vai (lật thẻ, Sẵn sàng), `night_falls` phát toàn màn tắt tiếng, đêm với thao tác giả (chọn có `aria-pressed`, xóa lựa chọn khi sang bước), sáng có người chết (ánh sáng ngày, nhân vật nằm), Bỏ qua thảo luận, bảng bỏ phiếu cập nhật trực tiếp, Tạm dừng → Chơi tiếp, +30 giây, `lynch` + `win_village` phát lần lượt, màn hết ván, Về phòng chờ (cảnh về đêm, mọi người ngồi lại), Kết thúc ván có xác nhận → `no_winner`, nút Bật tiếng.
- **Chưa thử trên màn của người thật:** hành động của Sói, Tiên tri, Bảo vệ, Phù thủy, Cupid, Thợ săn (bot đã gửi các lệnh này và server nhận, nhưng giao diện của các vai đó chưa được xem); quản trò đứng ngoài; `vote_resume` khi chủ phòng rớt mạng; tạm dừng do rớt mạng; chế độ `auto`.
- **Chưa thử trên iPhone thật:** phát video có tiếng sau khi chạm "Bật tiếng" (cách mở khóa bằng `play()` + `pause()` chưa được kiểm chứng trên Safari iOS), `playsinline`, `preload="auto"` (Safari iOS có thể bỏ qua), hiệu năng cảnh 3D khi đổi ánh sáng, safe area của nút Bật tiếng trên lớp phủ.

## Giới hạn

- Tải trước 12 video (khoảng 60 MB) có thể tốn nhiều dữ liệu di động; chưa đo trình duyệt có tải hết hay không.
- Video phát trên mỗi máy theo lúc nhận message, nên các máy có thể lệch nhau tùy tốc độ tải.
- Chưa giảm tần suất vẽ cảnh 3D trong lúc chiếu video.
- Thẻ vai là 2D; lật thẻ 3D để sau.
- Nút trong danh sách mục tiêu không có `aria-label` riêng; tên đọc ra là chữ trong nút.
- Người yêu chỉ được báo trong phần "Chi tiết", chưa có thông báo nổi.
