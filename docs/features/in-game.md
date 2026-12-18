# Màn hình trong ván và cutscene (F3)

> **Trạng thái:** xong mã F3 và F4 ngày 2026-12-14. Đã thử với BE thật trong trình duyệt của Claude (khổ 375×812): 1 người thật + 4 bot, chơi trọn một ván tới `win_village`, mở ván thứ hai rồi kết thúc bằng `end_game`. **Chưa thử trên iPhone thật**, chi tiết ở mục _Kiểm thử_.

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
| Tải trước                | Màn tải khi mở trang phòng, xem [loading-screen.md](loading-screen.md)                                                  |
| Thao tác giả (`decoy`)   | Cùng khung với hành động thật (danh sách + nút xác nhận), chỉ khác câu hướng dẫn. Phù thủy và Cupid có điều khiển riêng |
| Bỏ phiếu                 | Cạnh mỗi tên: số phiếu và tên người vote. Không đoán ai sẽ bị treo                                                      |
| Gia hạn                  | Một nút +30 giây                                                                                                        |
| Thẻ vai                  | Tên vai + mô tả ngắn do FE viết; Sói thấy đồng đội                                                                      |
| Người chết trong cảnh 3D | Phát hoạt ảnh `die` rồi giữ khung cuối                                                                                  |
| Ngày/đêm                 | Đêm: `lobby`, `role_reveal`, `night`. Ngày: `dawn`, `discussion`, `vote`, `game_over`                                   |
| Bố cục                   | Giống phòng chờ: thanh mã phòng trên cùng (thu lên được), cảnh 3D ở giữa, sheet đá phía dưới                            |
| Quản trò đứng ngoài      | Thấy đủ bảng `moderator`                                                                                                |
| Kết thúc ván             | Xác nhận 2 bước                                                                                                         |

Sau đó anh trai cho phép Claude tự quyết theo phương án đề xuất. Những chi tiết Claude chọn được ghi "Claude chọn" bên dưới.

**F4 (Claude chọn, anh trai chưa duyệt):** không tài liệu nào định nghĩa F4. Claude lấy phạm vi là các việc F3 để lại: lật thẻ vai 3D, ngừng vẽ cảnh làng lúc chiếu video, và thêm thông báo cặp đôi.

## Màn hình

[GameScreen.tsx](../../src/screens/room/game/GameScreen.tsx) thay cho câu chờ cũ trong `RoomScreen` khi `room.status` khác `lobby`.

- **Thanh trên:** mã phòng, nút "Xem lại vai" (icon thẻ bài, xem _Xem lại vai_ bên dưới) và nút loa (bật/tắt tiếng). Ẩn mã QR và nút Mời vì người mới không vào được khi đang chơi.
- **Đầu sheet:** tên pha (`Đêm 2 · lượt Bảo vệ`…) và đồng hồ. Chạm để **thu xuống** hoặc **mở lên** (anh trai yêu cầu, vì có máy bị sheet che mất cảnh 3D). Thu xuống thì chỉ còn thanh này ở đáy màn (khoảng 112px ở khổ 375×812, so với khoảng 585px khi mở), nhãn "Thu xuống"/"Mở lên", `aria-expanded`. Khi đang thu mà có `prompt` chưa gửi thì hiện nhãn "Cần thao tác" (`awaitsAction`). Ban đêm mọi người đều có `prompt` (kể cả thao tác giả) nên nhãn này không làm lộ vai. Riêng `shaman_hex` **không** hiện nhãn: ban ngày chỉ Sói Pháp Sư có `prompt`, hiện nhãn là người ngồi cạnh đoán ra vai. Sheet mặc định mở; không tự mở lại khi sang pha (Claude chọn). Thân sheet chỉ bị ẩn bằng `hidden`, không gỡ khỏi cây, nên lựa chọn đang dở không mất.
- **Nút chat mẫu** nổi trên mép sheet; người chết và quản trò đứng ngoài không có nút trong ván: [quick-chat.md](quick-chat.md).
- **Thân sheet**, theo thứ tự: bảng tạm dừng (nếu có), thông báo cặp đôi (nếu có), nội dung pha, bảng quản trò đứng ngoài (nếu có), nút quản trò (nếu có), nút "Xem chi tiết"/"Ẩn chi tiết" và phần chi tiết khi mở. Thu/mở sheet và phần chi tiết đều trượt chiều cao, mờ dần trong 280ms; lớp "Xem lại vai" mờ vào và nhô lên khi mở. Xem [motion.md](motion.md).

| `phase.kind`  | Hiển thị                                                                                                                                                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role_reveal` | Thẻ vai 3D úp (từ F4, xem _Cảnh 3D_). Chạm vào thẻ hoặc nút "Lật thẻ"/"Úp thẻ" để lật. Mặt thẻ ghi tên vai; mô tả và đồng đội Sói hiện dưới thẻ khi đã lật. Nút "Sẵn sàng" gửi `ready`                                                        |
| `night`       | Theo `prompt.action`: danh sách `prompt.targets` (chung cho mọi người) và nút xác nhận. Không có `prompt` thì báo đã chết, đang làm quản trò, hoặc chờ lượt                                                                                   |
| `dawn`        | Người vừa chết (`last_deaths`, kèm vai nếu `players[].role` có giá trị) hoặc "Đêm qua không ai chết"; thêm câu "Đêm qua làng nghi … nhất." khi `suspects` có tên (_linh cảm của làng_, `docs/features/village-hunch.md` ở repo BE)            |
| `discussion`  | Câu nhắc thảo luận và người vừa chết, kèm câu linh cảm của làng như ở `dawn`                                                                                                                                                                  |
| `vote`        | Người còn sống theo ghế, số phiếu, tên người vote. Chạm tên là gửi `vote` ngay (Claude chọn, vì được đổi phiếu tới hết giờ). Nút "Bỏ phiếu trắng" gửi `target: null`. Nút của chính mình và của người không có trong `prompt.targets` bị khóa |
| `game_over`   | Phe thắng hoặc "Không ai thắng", mọi người kèm vai, đánh dấu người thắng. Chủ phòng có "Về phòng chờ" (`return_to_lobby`). Sau video kết thúc ván, máy tự chiếu [cuốn phim sự thật](truth-film.md); nút "Xem lại cuốn phim sự thật" chiếu lại |

### Hành động ban đêm

[TargetPrompt.tsx](../../src/screens/room/game/TargetPrompt.tsx), câu chữ ở `PROMPT_COPY` trong [game/prompt.ts](../../src/game/prompt.ts).

| `prompt.action`     | Lệnh gửi                     | Riêng                                                                                                                                                                                                          |
| ------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cupid_pair`        | `cupid_pair {a, b}`          | Chọn 2 người, chọn thêm thì bỏ người chọn sớm nhất                                                                                                                                                             |
| `guard_protect`     | `guard_protect {target}`     | Nhắc người đã bảo vệ đêm trước (`knowledge.guard_last_target`)                                                                                                                                                 |
| `beast_hunter_trap` | `beast_hunter_trap {target}` | Nhắc bẫy canh từ đêm sau. Khóa nút của người đang có bẫy (`knowledge.trap_target`), kèm chữ "Đang có bẫy". Được chọn chính mình                                                                                |
| `hunter_aim`        | `hunter_aim {target}`        | Hiện đang nhắm ai (`knowledge.hunter_target`) hoặc nhắc là chưa nhắm ai, kèm chữ "Đang nhắm" cạnh tên. Khóa nút của chính mình                                                                                 |
| `wolf_choose`       | `wolf_choose {target}`       | Cạnh mỗi tên ghi Sói nào đang chọn (`prompt.wolf_choices`), Sói Đầu Đàn thêm "(x2)" (`knowledge.wolf_roles`), và "Đang bị yểm" cạnh người bị yểm (`knowledge.hexed`). Nhắc luật đếm phiếu. Gửi lại được để đổi |
| `witch_act`         | `witch_act {save, poison}`   | Hiện người bị cắn (`prompt.bitten_id`). Nút "Dùng bình cứu" khóa khi đã dùng hoặc không thấy ai bị cắn. Chọn một người trong danh sách là dùng bình độc. Gửi được cả khi không dùng bình nào                   |
| `seer_check`        | `seer_check {target}`        | Gửi xong hiện "X là Tốt/Xấu/Không rõ" lấy từ `knowledge.seer_results`                                                                                                                                          |
| `detective_check`   | `detective_check {targets}`  | Chọn đúng 2 người, khóa nút của chính mình. Gửi xong hiện "X và Y: Cùng phe/Khác phe" lấy từ kết quả mới nhất của đúng cặp đó trong `knowledge.detective_results`                                              |
| `piper_charm`       | `piper_charm {targets}`      | Chọn đúng `prompt.charm_count` người (2, hoặc 1 khi chỉ còn 1). Khóa nút của chính mình và người đã bị mê hoặc (`knowledge.charmed`), kèm chữ "Đã bị mê hoặc" (`blockedTargets`)                               |
| `decoy`             | `decoy {target}`             | "Chọn người bạn nghi ngờ"                                                                                                                                                                                      |

Sau khi gửi (`prompt.submitted`) thì danh sách khóa và hiện câu chờ, trừ Sói. Lựa chọn trên màn được xóa khi sang bước mới (component có `key` theo đêm, bước, hành động).

Hai trường hợp riêng của [túi mù](secret-mode.md):

- Prompt Sói có `bite_count: 2` (mode Sói Đầu Đàn đơn độc) thì phải chọn 2 người, không chọn được mình, và gửi `wolf_choose {targets}`.
- Prompt có `spin_mode: true` (mode vòng quay) thì `NightPanel` hiện bánh xe quay ([SpinPrompt.tsx](../../src/screens/room/game/SpinPrompt.tsx)) thay cho danh sách chọn tay.

### Sói Pháp Sư yểm

Thêm ngày 2026-12-17 (luật: [game-rules.md](../../../masoibipbom-BE/docs/game-rules.md#sói-pháp-sư-yểm)). Pha `discussion`, máy của Sói Pháp Sư còn sống nhận `prompt.action = shaman_hex`; `DiscussionPanel` đặt khung `TargetPrompt` dưới phần thảo luận chung. `targets` do server lọc sẵn (không có Sói). Gửi xong thì danh sách biến mất, chỉ còn một dòng "Đã yểm …". Máy khác không hiện gì.

Chỉ bầy Sói thấy người đang bị yểm: ở màn cắn, dòng "Đang bị yểm" trong Chi tiết và thẻ vai, nhãn "Bị yểm" trong danh sách người chơi. Không có thông báo nào cho người bị yểm hay Tiên tri.

### Mục Sư vẩy nước thánh

Thêm ngày 2026-12-17 (luật: [game-rules.md](../../../masoibipbom-BE/docs/game-rules.md#nước-thánh-của-mục-sư)). Pha `discussion`, máy của Mục Sư còn lượt nhận `prompt.action = priest_splash`; `DiscussionPanel` đặt khung `TargetPrompt` cùng chỗ với khung yểm, ghi rõ vẩy trúng người không phải Sói thì Mục Sư chết. Chọn tên rồi bấm **Vẩy** là gửi luôn, không hỏi lại (anh trai chốt). Vẩy xong server bỏ `prompt` nên khung biến mất.

- **Không lộ Mục Sư:** như khung yểm, thu sheet xuống không có nhãn "Cần thao tác" (`isDaytimeAction`). Máy khác không hiện gì.
- **Công bố:** server phát `holy_water`, rồi màn thảo luận và bỏ phiếu hiện "Nước thánh đã lấy mạng: …" từ `phase.holy_water_deaths` (`HolyWaterDeaths`), tách với "Người vừa chết" của đêm qua. Danh sách gồm cả người chết theo. Vai chỉ hiện khi phòng bật lộ vai.
- **Chi tiết:** Mục Sư có dòng "Nước thánh: Chưa dùng" hoặc "Đã vẩy lên …" (`knowledge.holy_water_target`); quản trò đứng ngoài có dòng "Mục Sư đã vẩy nước thánh" (`moderator.holy_water_target`).
- **Người đang chọn chết giữa chừng:** từ khi có nước thánh, người mà Sói Pháp Sư đang chọn có thể chết ngay trong pha thảo luận. `withoutGoneTargets` bỏ người không còn trong `prompt.targets` nên nút gửi tự khóa lại.

### Chi tiết

- **Của bạn:** vai, người yêu (`you.lover_id`), đồng đội Sói kèm "(Sói Đầu Đàn)" hoặc "(Sói Pháp Sư)" nếu có (Kẻ phản bội thấy nhãn "Sói trong làng", không kèm vai vì server không gửi), người đang bị yểm (chỉ bầy Sói), kết quả soi, kết quả điều tra của Thám tử (`you.knowledge.detective_results`, mỗi cặp ghi "Cùng phe" hoặc "Khác phe"), bình thuốc, người đã bảo vệ đêm trước. Thợ săn có dòng "Đang nhắm" (`you.knowledge.hunter_target`), Thợ săn quái thú có dòng "Đang có bẫy" (`you.knowledge.trap_target`). Thợ săn người có dòng "Mục tiêu của bạn" (`you.knowledge.headhunter`), thêm "đã chết, về phe Dân" khi `joined_village`. Già làng có dòng "Bị Sói cắn trúng" (`you.knowledge.elder_bitten`). Kẻ thổi sáo và người đã bị mê hoặc có dòng "Đã bị mê hoặc" liệt kê mọi người trong `you.knowledge.charmed`. Khi `phase.powers_lost` là `true` và vai nằm trong `ROLES_LOSING_POWER` (Tiên tri, Thám tử, Bảo vệ, Phù thủy, Thợ săn, Người nuôi gấu, Thợ săn quái thú, Mục Sư) thì có dòng "Năng lực: Đã mất tới hết ván…". Danh sách vai này lặp lại `Role::loses_power_when_elder_lynched` của BE chỉ để hiển thị; ván vẫn do server quyết, người mất năng lực nhận `decoy` như mọi người.
- **Người chơi:** chấm kết nối, ghế, tên (của mình màu vàng; người chết thì in đậm, gạch ngang, opacity 25%, kèm icon đầu lâu [SkullIcon](../../src/components/SkullIcon.tsx), anh trai chốt ngày 2026-12-15), vai (khi `players[].role` có giá trị), Bạn, Người yêu, vai trong bầy (đồng đội: Sói, Sói Đầu Đàn hoặc Sói Pháp Sư), Bị yểm (chỉ bầy Sói thấy), "Tên thật: …" (khi có `players[].real_nickname`, xem [secret-mode.md](secret-mode.md)), Chủ phòng, Đứng ngoài.
- **Người cheat j97:** bảng quản trò nằm cuối phần này với tiêu đề "Ghi chú thêm", không hiện ở nội dung chính. Xem [cheat-code.md](cheat-code.md).

### Quản trò

Nút nào hiện do `moderatorControls(view)` trong [game/moderator.ts](../../src/game/moderator.ts) quyết định, theo bảng quyền ở mục M3.2 của tài liệu BE. Server vẫn kiểm tra lại.

- `host_plays`, `host_spectates`: Bỏ qua (`mod_skip`, ẩn khi tạm dừng), +30 giây (`mod_extend`), Tạm dừng (`mod_pause`, ẩn khi quản trò đã tạm dừng), Kết thúc ván.
- `auto`: chỉ Bỏ qua và +30 giây ở `discussion`, `vote`; Kết thúc ván.
- "Kết thúc ván": từ 2026-12-14 anh trai đổi bước xác nhận thành **nhấn giữ 5 giây** (`END_GAME_HOLD_MS`) vì nút dễ bị bấm nhầm. Nút "Giữ 5 giây để kết thúc ván" nằm riêng một hàng dưới các nút quản trò; khi giữ thì có lớp tối chạy từ trái sang và chữ "Giữ thêm N giây…". Thả tay, kéo ngón tay làm mất pointer capture hoặc rời focus thì hủy; giữ đủ 5 giây thì gửi `end_game`. Bàn phím: giữ phím cách hoặc Enter. Nút đặt `touch-action: none` để kéo nhẹ ngón tay không thành cuộn trang và tự hủy.
- **Tạm dừng** (`room.paused`): sheet hiện người mất kết nối. Chủ phòng có "Chơi tiếp" (`mod_resume`). Khi chủ phòng đang mất kết nối, người khác có "Đồng ý chơi tiếp" (`vote_resume`, `aria-pressed` khi đã đồng ý) và số người đã đồng ý trên số người đang kết nối.
- **Quản trò đứng ngoài** (`view.moderator` khác `null`): bảng cặp đôi, bình thuốc, người Bảo vệ đêm trước, kết quả soi, kết quả điều tra của Thám tử (`moderator.detective_results`), người đã bị mê hoặc, mục tiêu của Thợ săn, bẫy đang canh, mục tiêu của Thợ săn người (`moderator.headhunter`, có từ lúc xem vai), người đang bị yểm (`moderator.hexed`), mode túi mù đã bốc (`moderator.secret_mode`), và trong đêm: ai đã gửi, lựa chọn của Cupid, Bảo vệ, Thợ săn quái thú, Sói (cả mục tiêu thứ hai khi Sói cắn 2 người), Phù thủy, Kẻ thổi sáo.

### Thông báo cặp đôi

Từ F4: khi `you.lover_id` có giá trị và ván đang chạy, đầu sheet hiện khung viền màu `lovers` "Bạn và _tên_ là cặp đôi. Một người chết thì người kia chết theo." (`LoverNotice` trong `PhasePanels.tsx`). Nút "Đã hiểu" ẩn khung; thông báo hiện lại nếu trang tải lại. Tên lấy từ `players`, FE không tự suy ra cặp đôi.

Bán sói: khi `you.role = half_wolf` và `you.turned = true`, người còn sống và ván đang chạy, đầu sheet hiện "Đêm qua bạn bị Sói cắn và đã hóa Sói…" kèm tên đồng đội lấy từ `you.knowledge.wolf_team` (`TurnedNotice` trong `PhasePanels.tsx`), nút "Đã hiểu" để ẩn. Nơi hiện vai (bảng chi tiết, người vừa chết, kết quả hết ván) dùng `roleName(role, turned)`, nên Bán sói đã hóa hiện "Bán sói (đã hóa Sói)". FE không tự suy ra việc hóa Sói, chỉ đọc `turned` server gửi. Luật: [game-rules.md](../../../masoibipbom-BE/docs/game-rules.md).

### Già làng, gấu gầm và mất năng lực

Thêm ngày 2026-12-15 cùng ba vai mới (luật: [game-rules.md](../../../masoibipbom-BE/docs/game-rules.md)). FE chỉ đọc cờ server gửi, không tự tính luật:

- **Gấu gầm** (`phase.bear_growl`): màn trời sáng và thảo luận hiện dòng "Gấu gầm! Có Sói đang ngồi sát bên Người nuôi gấu." (`BEAR_GROWL_TEXT` trong `PhasePanels.tsx`), không kèm tên ai. Không gầm thì không hiện gì. Chưa có tiếng gấu gầm.
- **Già làng sống sót** (`you.knowledge.elder_bitten = true`): khi Già làng còn sống và ván đang chạy, đầu sheet hiện "Bạn đã bị Sói cắn trúng nhưng vẫn sống sót…" (`ElderNotice`), nút "Đã hiểu" để ẩn, tải lại trang thì hiện lại. Chỉ máy của Già làng nhận cờ này.
- **Mất năng lực** (`phase.powers_lost`): từ khi làng treo cổ Già làng, mọi máy thấy khung "Làng đã treo cổ Già làng. Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Người nuôi gấu, Thợ săn quái thú, Thám tử và Mục Sư mất năng lực tới hết ván." (`PowersLostNotice`, `POWERS_LOST_TEXT`), nút "Đã hiểu" để ẩn. Không có cutscene riêng.
- **Kẻ phản bội**: thẻ xem vai và "Xem lại vai" có thêm dòng "Sói trong làng: …" lấy từ `you.knowledge.wolf_team` (gồm cả Sói đã chết). Tên Sói hiện màu đỏ như với Sói (mục dưới).

### Bị mê hoặc

Thêm ngày 2026-12-16 cùng vai Kẻ thổi sáo. Khi `you.knowledge.charmed` có chính mình, người đó còn sống và ván đang chạy, đầu sheet hiện "Bạn đã bị Kẻ thổi sáo mê hoặc…" kèm tên mọi người đã bị mê hoặc (`CharmedNotice` trong `PhasePanels.tsx`). Nút "Đã hiểu" ẩn khung, tải lại trang thì hiện lại. Danh sách dài thêm ở các đêm sau thì không báo lại, xem ở phần Chi tiết. Máy của người chưa bị mê hoặc không nhận gì từ server. Kẻ thổi sáo không có khung này vì danh sách không bao giờ chứa chính họ.

### Báo kết quả bẫy

Thêm ngày 2026-12-16 cùng vai Thợ săn quái thú. Khi `you.knowledge.trap_outcome` có giá trị và ván đang chạy, đầu sheet hiện một trong hai câu ở `TRAP_OUTCOME_TEXT` (`TrapNotice` trong `PhasePanels.tsx`): bẫy đã nổ và một Sói chết, hoặc bẫy đã chặn một đòn không phải của Sói. Câu báo không nêu tên ai. Server chỉ gửi trường này cho Thợ săn quái thú, kể cả khi đã chết, từ lúc trời sáng tới khi đêm sau bắt đầu; nút "Đã hiểu" ẩn khung, lần báo ở sáng khác thì hiện lại.

### Mục tiêu của Thợ săn người

Thêm ngày 2026-12-16 cùng vai Thợ săn người. FE chỉ đọc `you.knowledge.headhunter` `{target, joined_village}`, không tự tính luật:

- **Xem vai** và **Xem lại vai** (`RoleFacts` trong `PhasePanels.tsx`): dòng "Mục tiêu của bạn: _tên_." trên phần mô tả vai, chỉ hiện khi đã lật thẻ. Đã về phe Dân thì dòng này đổi thành "Mục tiêu _tên_ đã chết, bạn thuộc phe Dân."
- **Về phe Dân** (`joined_village = true`): khi ván đang chạy, đầu sheet hiện khung "Mục tiêu _tên_ đã chết mà không phải do bị treo cổ…" (`HeadhunterNotice`), kể cả khi Thợ săn người đã chết, vì họ vẫn thắng cùng Dân. Nút "Đã hiểu" ẩn khung, tải lại trang thì hiện lại.
- Máy của mục tiêu và của người khác không nhận gì từ server. Treo đúng mục tiêu thì hết ván ngay, có video `win_headhunter` và nhạc `win_fool`.
- Ban đêm Thợ săn người chọn mồi nhử (`decoy`) như Dân.

### Thợ săn chọn trước trong đêm

Từ ngày 2026-12-16 không còn pha `hunter_shot` và lệnh `hunter_shoot`. Thợ săn chọn người ở bước đêm `hunter`; khi Thợ săn chết thì server cho người đó chết theo. Cutscene `hunter_shot` vẫn còn, server chỉ gửi khi Thợ săn chết ban ngày. Bản FE này phải chạy với BE cùng đợt thay đổi.

### Màu tên theo vai

Anh trai yêu cầu ngày 2026-12-15. Màu chỉ hiện trên máy của người được biết, lấy từ `you.knowledge` qua `nameColor` ([name-color.ts](../../src/game/name-color.ts)):

- **Cupid** thấy tên cả hai người trong cặp đôi **màu hồng** (`cupid_pair`, `--color-lovers`), từ khi bước Cupid kết thúc, kể cả khi máy ghép ngẫu nhiên.
- **Sói** (kể cả Bán sói đã hóa) thấy tên đồng bọn **màu đỏ** (`wolf_team`, `--color-pack`). Tên của chính mình không đổi màu. **Kẻ phản bội** cũng thấy tên mọi Sói màu đỏ; Sói không thấy Kẻ phản bội (server không gửi).
- Áp dụng cho tên nổi trên đầu nhân vật, danh sách chọn mục tiêu, bỏ phiếu và danh sách người chơi ở phần Chi tiết. Không áp dụng trong lúc chiếu phim cuối ván.
- Trên nút đá chỉ đổi **màu chữ**, nền nút giữ như các nút khác (anh trai chốt ngày 2026-12-15). Khi nút đã khóa, [KnownName.tsx](../../src/screens/room/game/KnownName.tsx) đánh dấu tên để `Button` làm tối phần đá mà không làm xám chữ.
- **Hai người yêu** thấy tên của nhau **màu hồng** (`lover_id`), tên của chính mình không đổi màu. Người yêu cũng là đồng bọn Sói thì hiện màu hồng (Claude chọn); nhãn "Sói" ở phần Chi tiết vẫn còn.
- Giới hạn: người ngồi cạnh liếc vào máy có thể thấy tên màu đỏ hoặc hồng.

### Chân dung người chơi

Anh trai chọn làm ngày 2026-12-17, để khung chọn và bỏ phiếu không chỉ có chữ khi bảng che cảnh 3D. Component [Portrait.tsx](../../src/components/Portrait.tsx), ảnh chụp từ chính nhân vật của ghế đó: [village-scene.md](village-scene.md#chân-dung-người-chơi). Người có ảnh mặt thì chân dung là ảnh mặt đó: [player-faces.md](player-faces.md).

- **Khung chọn mục tiêu:** lưới 3 cột, chân dung nằm trên tên. Ô đang chọn có viền hổ phách. Thao tác giả dùng chung khung này nên trông giống hệt thao tác thật.
- **Bỏ phiếu:** chân dung nằm trong nút, bên trái tên. Cột người bầu vẫn là chữ.
- **Hết ván:** chân dung đứng đầu hàng, vai nằm dưới tên; người chết thì chân dung xám, tên vẫn gạch ngang mờ 25% như cũ.
- Tên dài thì xuống dòng, không cắt.
- Chân dung chỉ phụ thuộc số ghế (công khai), không nói gì về vai. Phòng trên 13 người thì ghế 14, 15 trùng nhân vật với ghế 1, 2, nên vẫn phải nhìn tên.
- Chân dung để trang trí (`aria-hidden`). Chưa chụp xong hoặc không chụp được thì chỉ thấy khung tròn trống, tên và nút vẫn dùng bình thường.

Đã xem ngày 2026-12-17 trong trình duyệt của app Claude với dữ liệu giả, không qua BE: 8 người ở 390×844, 15 người có tên 10 ký tự ở 360×640; không cắt tên, không tràn ngang, không có lỗi WebGL. **Chưa thử trên iPhone thật.**

### Thư viện vai trò

Icon quyển sách ở cột nút bên phải cảnh làng (trên nút Về góc nhìn gốc, từ 2026-12-17; trước đó nằm trên thanh trên) mở lớp phủ tra luật của mọi vai, ai cũng có ở mọi pha. Bảng dưới mở rộng thì nút ẩn cùng cột: [role-library.md](role-library.md).

### Xem lại vai

Anh trai yêu cầu ngày 2026-12-15: người chơi xem lại được vai của mình sau màn xem vai, nhưng không để người ngồi cạnh nhìn thấy.

- **Khi nào có nút:** `reviewableRole(view)` trong [game/role-review.ts](../../src/game/role-review.ts) trả về vai khi `room.status = in_game`, pha là `night`, `dawn`, `discussion` hoặc `vote`, và `you.role` có giá trị. Không có nút ở phòng chờ, màn xem vai (đã có thẻ ở đó) và lúc hết ván (vai đã công khai). Người đã chết vẫn có nút. Quản trò đứng ngoài không có vai nên không có nút.
- **Nút:** icon thẻ bài trên thanh trên, cạnh nút loa, `aria-label`/`title` "Xem lại vai" ([RoleReview.tsx](../../src/screens/room/game/RoleReview.tsx)). Chạm thì mở lớp phủ (`createPortal` vào `body`, `z-index` 20, nằm dưới lớp cutscene).
- **Lớp phủ:** nền tối gần kín, khung đá rộng tối đa 21rem đặt gần đầu màn để thẻ không xê dịch khi chữ bên dưới đổi. Thẻ vai 3D (`RoleCard3D`, khung vẽ cao `clamp(14rem, 100svh - 21rem, 29rem)`) **luôn úp**, chỉ lật khi **nhấn giữ** thẻ; buông tay là thẻ úp lại. Trong lúc giữ, dưới thẻ hiện đồng đội Sói rồi tới mô tả vai (`RoleFacts`, dùng chung với màn xem vai); khi không giữ thì hiện câu nhắc "Che màn hình rồi nhấn giữ thẻ để xem vai…". Nút "Đóng" hoặc chạm ra ngoài khung để đóng. Lớp phủ tự gỡ khi sang pha không còn nút (ví dụ hết ván).
- **Cỡ thẻ (anh trai yêu cầu phóng to 2026-12-16):** chiều cao trừ sẵn 21rem cho phần chữ, vì tay đang giữ thẻ thì không cuộn được. Hình thẻ khoảng 270×405px ở khổ 390×844 và 191×286px ở khổ 390×664. Trường hợp chữ dài nhất đã xem (Bán sói đã hóa) vẫn hiện đủ chữ ở cả hai khổ. Thẻ to hơn nên người ngồi cạnh dễ nhìn thấy hơn.
- **Nhả thẻ:** thẻ úp lại khi `pointerup`, `pointercancel`, mất pointer capture, nút mất focus, cửa sổ mất focus (`blur`) hoặc trang bị ẩn (`visibilitychange`). Bàn phím: giữ phím cách hoặc Enter. Vùng thẻ đặt `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none` và chặn `contextmenu` để nhấn giữ trên iPhone không bật menu hay bôi chọn chữ (chưa thử trên iPhone thật).
- **Bán sói đã hóa** (`turned = true`, anh trai chốt): mặt thẻ vẫn là ảnh và tên "Bán sói"; bên dưới thêm dòng "Bạn đã hóa Sói và thuộc phe Sói." và đồng đội Sói từ `you.knowledge.wolf_team`. `knowsWolfTeam(role, turned)` quyết định có hiện dòng đồng đội: ba vai Sói, hoặc Bán sói đã hóa. Kẻ phản bội có dòng riêng "Sói trong làng". Tên dài "Bán sói (đã hóa Sói)" không đặt lên mặt thẻ vì dải tên trên thẻ hẹp; trình đọc màn hình vẫn nghe "Vai của bạn: Bán sói (đã hóa Sói)".
- Thả tay sinh sự kiện `click` nên có tiếng bấm `tap` khi bật tiếng (như mọi nút không phải `Button`).

### Đồng hồ

`phaseClock(view, offset, now)` trong [store/clock.ts](../../src/store/clock.ts):

- Lúc cutscene còn chiếu (`now < cutscene_until`): đứng yên ở thời lượng pha (`deadline_at - cutscene_until`), ghi "Chờ video".
- Lúc tạm dừng: đứng yên như `remainingMs`, ghi "Tạm dừng".
- Còn lại thì đếm ngược. Màn hình vẽ lại mỗi 250 ms (`useNow`).

## Cutscene

[CutsceneStage.tsx](../../src/cutscene/CutsceneStage.tsx) bọc phòng chờ và màn trong ván.

- Một thẻ `<video playsInline>` duy nhất, luôn được gắn, đặt trong lớp phủ toàn màn hình (`createPortal` vào `body`). Lớp phủ ẩn bằng `visibility: hidden` khi hàng đợi rỗng.
- Phát cái đầu hàng đợi `cutscenes` của store. Hết video (`ended`), video lỗi (`error`) hoặc quá **20 giây** (`CUTSCENE_WATCHDOG_MS`, Claude chọn, dài hơn video dài nhất 15 giây) thì gọi `shiftCutscene()` sang cái tiếp theo.
- **Chuyển cảnh mượt (anh trai yêu cầu 2026-12-14):** lớp phủ hiện dần trong 400ms khi bắt đầu và mờ dần trong 500ms khi hết hàng đợi để lộ lại cảnh 3D. Video bắt đầu ở trạng thái tối, hiện dần khi có sự kiện `playing`; khi còn 0,9 giây (`CUTSCENE_FADE_SECS`, `shouldFadeOut`) thì tối dần trong 700ms. Mốc này kiểm bằng `timeupdate`, sự kiện chỉ bắn khoảng 4 lần mỗi giây, nên thực tế bắt đầu mờ khi còn khoảng 0,65–0,9 giây. Cùng lúc tiếng video nhỏ dần qua `GainNode` (`engine.setVideoLevel`); khi bật tiếng, video được nối vào `AudioContext` bằng `createMediaElementSource`. Nhạc nền đang nhỏ lại cũng to dần lên trong khoảng 1 giây sau video. Thử trong trình duyệt: `night_falls` bắt đầu mờ ở 7,71/8,04 giây khi khoảng chờ còn 0,6 giây, nên đã nới ra 0,9; `no_winner` bắt đầu mờ ở 5,28/6,04 giây.
- **Chữ "Đêm thứ N" trên video đêm xuống (anh trai yêu cầu 2026-12-15):** khi đang chiếu `night_falls`, lớp phủ hiện "Đêm thứ N" ở khoảng 22% chiều cao tính từ trên xuống (cộng safe area). Chữ dùng `--font-heading`, màu nắng sớm, có bóng gỗ và quầng đêm. Số đêm lấy từ `phase.night` của `state`: BE gửi `cutscene` rồi gửi `state` ngay sau, lúc đó đã sang pha `night` của đêm mới (`after_game_change` rồi `broadcast_state` trong `room.rs` của BE). `cutsceneCaption(id, phase)` trong [cutscenes.ts](../../src/cutscene/cutscenes.ts) trả về chữ khi video là `night_falls`, pha là `night` và `night` có giá trị; ngoài ra trả về `null` và không hiện gì. Chữ chỉ bắt đầu khi video bắn sự kiện `playing`, và chỉ hiện trong **3 giây đầu** (`CAPTION_SECS`): hiện dần và trượt xuống trong khoảng 0,45 giây, giữ nguyên, rồi mờ đi từ giây 2,25 đến giây 3. Bật giảm chuyển động thì chỉ mờ, không trượt. Nếu `night_falls` phát sau `lynch` thì vẫn đúng số đêm, vì lúc đó `state` đã là đêm mới.
- `play()` có tiếng bị trình duyệt chặn thì tự tắt tiếng rồi phát lại; vẫn lỗi thì bỏ qua video đó. Giao diện vẫn bám `state`, không chờ sự kiện của video.
- Store có thêm `cutsceneSeq`, tăng mỗi lần `shiftCutscene`, để hai cutscene trùng tên liền nhau vẫn được phát hai lần.
- **Nút loa** ([SoundToggle.tsx](../../src/audio/SoundToggle.tsx)) có ở thanh trên của phòng chờ, màn trong ván, góc lớp phủ khi đang chiếu, và từ 2026-12-15 ở góc trên bên phải màn hình chính và màn nhập tên (`CornerSoundToggle`). Từ 2026-12-14 nút chỉ có icon (anh trai yêu cầu): loa có sóng khi đang bật, loa gạch chéo khi đang tắt, vẽ bằng SVG trong mã như các icon khác của repo. Nút có `aria-pressed` và `aria-label`/`title` "Bật tiếng" hoặc "Tắt tiếng". Nút này điều khiển chung tiếng video, tiếng bấm và nhạc nền (xem _Âm thanh_). Khi bật lúc không có video, FE gọi `play()` rồi `pause()` ngay trong thao tác chạm để trình duyệt cho phép thẻ video đó phát có tiếng về sau. Nếu tiếng được bật từ màn hình chính (lúc đó chưa có thẻ video), lần chạm đầu tiên trong phòng sẽ làm việc mở khóa này. Video không phát có tiếng được thì FE tắt tiếng chung (cả nhạc) và phát video không tiếng. Trạng thái tiếng giữ nguyên khi đi từ màn hình chính vào phòng nhưng không lưu: tải lại trang thì trở về tắt tiếng. Chạm [ảnh bìa](cover.md) cũng bật tiếng.
- **Tải trước:** từ 2026-12-14 do màn tải lo ([loading-screen.md](loading-screen.md)): 15 thẻ `<video preload="auto" muted>` ẩn được giữ trong `body` suốt thời gian trang mở. `CutsceneStage` không còn tự gắn thẻ tải trước.
- Video tĩnh nằm ở `public/cutscenes/<cutscene.id>.mp4`, chép từ `assets/` ngày 2026-12-14 (anh trai đồng ý). Cùng ngày, anh trai đồng ý bỏ thư mục `assets/` vì 12 video ở đó giống hệt từng byte bản trong `public/cutscenes/`; `public/cutscenes/` giờ là bản duy nhất. Đổi video thì thay file ở đó và cập nhật thời lượng ở BE (`Cutscene::secs`).
- **Nén (2026-12-17, anh trai đồng ý):** cả 16 video được xuất lại bằng ffmpeg 9.0.2 theo đúng lệnh ở mục 6 của [cutscene-prompt.md](../../../masoibipbom-BE/docs/cutscene-prompt.md) (720×1280, 30 fps, H.264 High CRF 23, `maxrate 2800k`, AAC 128 kbps stereo, faststart). Tổng từ khoảng 97 MB còn khoảng 40,6 MB, file lớn nhất `dawn_no_death` 3,4 MB, tất cả dưới 4 MB. Độ dài `ffprobe` đọc được giữ nguyên từng mili giây nên không phải sửa `Cutscene::secs`. SSIM so với bản gốc khoảng 0,98. Bản gốc còn trong lịch sử git (commit trước ngày 2026-12-17).

### Thời lượng video và BE

Đo từ header MP4 ngày 2026-12-14, sau khi anh trai thay `dawn_no_death`, `lynch`, `night_falls`, `no_lynch`, `win_werewolves` cùng ngày: `cupid_pair` 15 s, `lynch`, `no_lynch` và `hunter_shot` 12 s, `dawn_deaths`, `dawn_no_death`, `night_falls`, `win_werewolves` 10 s, `lover_died`, `win_village`, `win_lovers` 8 s, `no_winner` 6 s. Ngày 2026-12-15 anh trai thêm `win_fool` dài 11,03 s (6,8 MB, cùng quy cách). Ngày 2026-12-16 anh trai thêm `win_piper` dài 10,03 s (6,1 MB, cùng quy cách). Cùng ngày thêm `win_headhunter` dài 10,03 s (4,2 MB, cùng quy cách). Tất cả H.264 + AAC, 720×1280, có faststart. 13/15 file vượt 4 MB (lớn nhất `dawn_no_death` 7,9 MB, tổng khoảng 86 MB), lệch quy cách của BE. Thời gian server chờ từng video nằm ở bảng M3.1 của tài liệu giao thức BE.

Cùng ngày, `Cutscene::secs` ở BE (`src/realtime/game.rs`) được đổi từ 10 giây chung sang thời lượng từng video làm tròn lên. **BE đang chạy phải khởi động lại** mới dùng số mới.

## Âm thanh

Anh trai chốt ngày 2026-12-14: tiếng bấm tự tạo bằng Web Audio, áp cho mọi nút; nhạc nền do anh trai gửi file, đổi theo ngày/đêm; cả hai đi theo nút loa, mặc định tắt. Từ 2026-12-15, chạm ảnh bìa khi mở game thì bật tiếng luôn ([cover.md](cover.md)). Ngày 2026-12-15 anh trai gửi thêm nhạc màn hình chính, phòng chờ và chiến thắng (xem bảng dưới).

Từ 2026-12-17 có thêm thanh âm lượng Nhạc (nhạc nền và tiếng cutscene) và Hiệu ứng trong [bảng cài đặt](settings.md), lưu trên từng máy. Nút loa vẫn là công tắc tổng.

- [AudioProvider.tsx](../../src/audio/AudioProvider.tsx) bọc mọi route trong `App.tsx` và giữ **một** engine cho cả app ([audio-engine.ts](../../src/audio/audio-engine.ts)), nên nhạc chạy tiếp khi đi từ màn hình chính vào phòng. Provider chọn bản nhạc, nghe tiếng bấm và cung cấp `SoundContext`. `CutsceneStage` lấy engine qua `AudioEngineContext` để nối tiếng video, và bọc lại `SoundContext` để thêm việc mở khóa video.
- Engine tạo một `AudioContext` lần đầu khi bật tiếng (trong thao tác chạm). Tạo khi bật tiếng chứ không tạo sẵn, vì trình duyệt chỉ cho chạy âm thanh sau thao tác của người dùng.
- **Tiếng bấm:** `AudioProvider` nghe `click` ở pha capture trên `document`; nút không bị `disabled` thì phát tiếng theo `data-variant` của `Button` (`primary` → `confirm` hai nốt lên, `danger` → `danger` trầm đi xuống, còn lại → `tap` ngắn). Tiếng là sóng `OscillatorNode` dưới 0,25 giây ([sounds.ts](../../src/audio/sounds.ts)), không có file nào. Nút thường không phải `Button` (ô chọn người, thanh sheet) phát `tap`. Từ 2026-12-15 có tiếng ở mọi màn vì màn nào cũng có nút loa.
- **Nhạc nền** (`musicTrackFor` trong [sounds.ts](../../src/audio/sounds.ts)), mọi bản đều phát lặp:

  | Bản              | File trong `public/music/` | Phát khi                                                                                                                                                                                                                                                                       |
  | ---------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `loading`        | `loading.mp3`              | Mọi màn ngoài `/room/`: màn tải khi mở game, màn hình chính, thư viện vai, màn nhập tên khi quét QR (`/join`); và màn tải khi vào phòng (anh trai đổi cùng ngày). Anh trai thêm ngày 2026-12-18 (`screenTrack`). Đi từ menu vào phòng thì bài chạy liền, không phát lại từ đầu |
  | `room`           | `room.mp3`                 | Phòng chờ, từ lúc màn tải vào phòng bắt đầu mờ. Ngày 2026-12-18 anh trai đổi tên file từ `menu.mp3` thành `room.mp3` (bản nhạc `menu` thành `room`) và cho màn tải vào phòng dùng `loading`. Trước đó bài này phát ở màn hình chính, màn nhập tên và màn tải vào phòng         |
  | `night`          | `night.mp3`                | Xem vai, ban đêm                                                                                                                                                                                                                                                               |
  | `day`            | `day.mp3`                  | Trời sáng, thảo luận, bỏ phiếu; hết ván mà không ai thắng                                                                                                                                                                                                                      |
  | `win_village`    | `win_villager.mp3`         | Hết ván, Dân làng thắng                                                                                                                                                                                                                                                        |
  | `win_werewolves` | `win_werewolves.m4a`       | Hết ván, phe Sói thắng                                                                                                                                                                                                                                                         |
  | `win_lovers`     | `win_cupid.mp3`            | Hết ván, Cặp đôi thắng                                                                                                                                                                                                                                                         |
  | `win_fool`       | `win_fool.mp3`             | Hết ván, Gã hề thắng (anh trai thêm ngày 2026-12-15) hoặc Kẻ thổi sáo thắng (dùng lại bài này, anh trai chốt 2026-12-16), Thợ săn người thắng (2026-12-16)                                                                                                                     |
  - Nhạc chiến thắng chờ video `win_*` chiếu xong mới vang lên, rồi lặp cho tới khi chủ phòng về phòng chờ (anh trai chốt 2026-12-15). Trong lúc chiếu video, `musicLevel` cho bản này mức 0; các bản khác chỉ nhỏ còn 15% (`MUSIC_DUCK`).
  - Phòng chỉ chọn nhạc theo pha khi `RoomScreen` báo đã vào xong (`setRoomReady` trong [room-ready.ts](../../src/loading/room-ready.ts): màn tải đã hết hoặc đang mờ). Mặc định là chưa, nên khoảng 0,18 giây URL đã đổi sang `/room/` mà trang phòng chưa gắn vẫn giữ `loading`, không chọn nhầm `room` rồi quay lại làm `loading` phát lại từ đầu.
  - `loading`, `room` và nhạc thắng phát lại từ đầu mỗi lần được chọn (ví dụ từ phòng về màn hình chính, hay về phòng chờ sau khi hết ván) (`startsFromBeginning`); `day` và `night` phát tiếp từ chỗ dừng lần trước. Tắt tiếng rồi bật lại mà bài không đổi thì **mọi bản đều phát tiếp từ chỗ đã tắt** (anh trai chốt 2026-12-15): engine chỉ phát từ đầu khi `setMusic` vừa đổi sang bài khác (`trackChanged`).
  - Engine có **hai** thẻ `<audio>` dùng luân phiên: bản mới phát trên thẻ đang rảnh, to dần trong khoảng 1 giây, còn bản cũ nhỏ dần rồi dừng. Chỉ bản đang dùng được tải, không tải cả 8 file cùng lúc. Cả hai thẻ được "mở khóa" ngay trong lần chạm bật tiếng: thẻ thứ hai phát một đoạn WAV im lặng 2 mẫu (tạo trong mã, dạng `data:`) rồi dừng, để sau này đổi bài mà không cần chạm lại. Cách mở khóa này chưa kiểm chứng trên Safari iOS.
  - Độ lớn đi qua `GainNode`, vì `volume` của thẻ media không đặt được trên Safari iOS (chưa kiểm chứng trên máy thật). Thiếu file thì thẻ audio báo lỗi rồi dừng, app im lặng, không báo gì cho người chơi. Tắt tiếng thì dừng cả hai thẻ.
  - **Nguồn và quyền dùng:** theo tag ID3, `room.mp3` (tên cũ `menu.mp3`), `night.mp3`, `day.mp3`, `win_villager.mp3`, `win_cupid.mp3` lấy từ soundtrack game _Clair Obscur: Expedition 33_ (Sandfall Interactive; hai bài thắng ghi ℗ Sandfall Interactive under license to Laced Music Ltd t/a Laced Records). `win_werewolves.m4a` không có tag nên không rõ nguồn. Ngày 2026-12-15 Claude báo rằng đây là nhạc có bản quyền và deploy công khai là phát tán; anh trai xác nhận **có quyền dùng**. Claude chưa xem giấy phép. `win_fool.mp3` (thêm sau, cùng ngày) theo tag cũng thuộc soundtrack này (bài "Monoco"); anh trai chưa xác nhận riêng cho bài này. `loading.mp3` (thêm ngày 2026-12-18) theo tag ID3 có nghệ sĩ "Sandfall Interactive", tên "Clair Obscur: Expedition 33 | Alicia [Official Music Video]", cũng thuộc soundtrack này; anh trai chưa xác nhận quyền dùng riêng cho bài này.
  - **Dung lượng** (đo từ header, 2026-12-15): MP3 320 kbps 48 kHz stereo: `room` (đo lúc còn tên `menu`) 3:39 8,3 MB, `night` 3:42 8,5 MB, `day` 3:52 8,9 MB, `win_cupid` 6:57 15,9 MB, `win_villager` 11:00 25,2 MB, `win_fool` 2:10 5,0 MB. `win_werewolves.m4a` AAC khoảng 194 kbps, 3:38, 5,0 MB, `moov` nằm cuối file (trình duyệt phải đọc đuôi file trước khi phát). Tổng khoảng 77 MB. `loading.mp3` thêm ngày 2026-12-18 nặng 6 772 947 byte (khoảng 6,5 MB), chưa đo thời lượng và bitrate. Màn tải asset không tải trước nhạc.

- Gỡ `CutsceneStage` thì engine bỏ nối thẻ video (`attachVideo(null)`). Engine chỉ `dispose()` khi gỡ `AudioProvider`, tức là khi đóng app.
- Thử trong trình duyệt ngày 2026-12-15 (khổ 800×600, BE local, 1 người thật + 4 bot), xem qua các request mạng: bật loa ở màn hình chính thì tải `menu.mp3`; tạo phòng thì chuyển sang `in_room.mp3` (bản này đã bỏ sau đó); bắt đầu ván thì tải `night.mp3` và ngắt `menu.mp3`; nút loa giữ trạng thái bật khi vào phòng. Không nghe được tiếng thật trong trình duyệt của Claude. Nhạc ngày và nhạc chiến thắng mới kiểm bằng unit test, chưa chạy tới hết ván để xem.
- Thử lại ngày 2026-12-18 (dev server và BE local), xem qua request mạng: chạm bìa thì tải `loading.mp3`; tạo phòng thì tải `menu.mp3` còn request `loading.mp3` bị ngắt (`ERR_ABORTED`) sau khi nhỏ dần. Chưa thử đi từ phòng về màn hình chính (việc phát lại từ đầu mới kiểm bằng unit test), chưa nghe bằng tai.
- Thử lại ngày 2026-12-18 sau khi đổi sang `room.mp3` (khổ 390×844, BE local), ghi lại mỗi lần thẻ audio gọi `play()`: chạm bìa thì `loading.mp3` phát từ 0 giây; tạo phòng và suốt màn tải không có lần `play()` nào khác (bài chạy liền); khoảng 12,9 giây sau khi chạm bìa, màn tải xong thì `room.mp3` phát. Chưa nghe bằng tai.

## Cảnh 3D

- [Daylight.tsx](../../src/scene/Daylight.tsx): nền, sương, đèn bán cầu, đèn hướng chuyển dần giữa đêm và ngày trong 3 giây (`DAYLIGHT_TRANSITION_SECS`). Ban ngày ẩn sao. Màu lấy từ `tokens.css`: từ 2026-12-16 trời ngày là hổ phách mờ sương (`mist` pha `sunrise`), đèn lửa ban ngày còn 30%; xem [village-scene.md](village-scene.md#chu-kỳ-ngày-ở-phòng-chờ). Pha nào là ngày: `isDaytime` trong [day-cycle.ts](../../src/scene/day-cycle.ts).
- [RoleCard3D.tsx](../../src/scene/RoleCard3D.tsx) (F4): `<Canvas>` riêng, cỡ theo biến `--role-card-height` của nơi dùng. Ở màn nhận vai khung vẽ cao `clamp(16rem, 100svh - 24rem, 29rem)`, sheet được cao gần kín màn (`data-phase="role_reveal"`), hàng nút Lật thẻ và Sẵn sàng ghim ở đáy phần cuộn; ở khổ 390×664 phải cuộn để đọc hết mô tả vai. Canvas dùng `frameloop="demand"` nên chỉ vẽ lúc đang lật. Thẻ là một hộp mỏng; mặt sau và mặt trước là `CanvasTexture` vẽ bằng Canvas 2D ([role-card-texture.ts](../../src/scene/role-card-texture.ts)): mặt sau sọc đá với mặt trăng, mặt trước nền đêm với hoa văn và dải tên. Texture không có chữ. Lật nửa vòng trong 0,7 giây, nhấc thẻ lên giữa chừng ([role-card.ts](../../src/scene/role-card.ts)). Texture được `dispose()` khi gỡ. Canvas để `aria-hidden`; tên vai được đọc qua một dòng ẩn trong vùng `role="status"`.
- **Ảnh thẻ (anh trai chốt 2026-12-14):** thẻ nạp `/cards/back.webp` cho mặt sau và `/cards/<id vai>.webp` cho mặt trước (`cardArtUrl`, `loadCardArt`). Có ảnh thì vẽ ảnh kín mặt thẻ. Ở mặt trước, FE phủ tối 26% dưới cùng (`NAME_BAND`) và vẽ hai hoa văn; tên vai nằm giữa hai hoa văn đó nhưng là lớp chữ riêng (xem dưới). Ảnh lỗi hoặc chưa có (Vite và Vercel trả `index.html` cho file thiếu nên ảnh không giải mã được) thì vẽ kiểu cũ. Canvas của texture giờ là 1024×1536 (gấp đôi tọa độ vẽ 512×768) cho nét trên màn Retina. Anh trai tự tạo ảnh theo [../card-art-prompt.md](../card-art-prompt.md); từ 2026-12-14 đã có đủ 9 ảnh trong `public/cards/`, ngày 2026-12-15 thêm `fool.webp`, `traitor.webp`, `bear_tamer.webp`, `elder.webp`, ngày 2026-12-16 thêm `piper.webp`. Đã thử trong trình duyệt: cả 9 mặt nạp được ảnh; xóa ảnh thì thẻ vẽ lại kiểu cũ (thử bằng ảnh mẫu tạm trước khi có ảnh thật).
- **Tên vai không lật cùng thẻ (anh trai yêu cầu 2026-12-14):** tên là thẻ `<span>` HTML đè lên `<Canvas>`, chữ nắng sớm có bóng gỗ, `pointer-events: none`. Vị trí tính bằng `titleLayout()` trong `role-card.ts` từ góc nhìn camera (32°, cách 6), chiều cao thẻ (3) và `NAME_BAND`, ra tâm dải tên cách đáy khung 17,7%, rồi nâng thêm 1,5% chiều cao thẻ (`TITLE_RAISE`, anh trai yêu cầu ngày 2026-12-15 vì dấu dưới chữ làm tên trông thấp), thành 19%; cỡ chữ bằng 12% chiều cao thẻ trên màn (`TITLE_HEIGHT`). Lật ngửa: chữ chờ `TITLE_DELAY_SECS` (0,49 giây, 70% thời gian lật) rồi hiện dần trong 0,35 giây và trượt lên 0,9rem về chỗ. Úp lại: chữ mờ ngay trong 0,25 giây và trượt xuống. Bật giảm chuyển động (`prefers-reduced-motion`) thì chỉ mờ, không trượt. Đo trong trình duyệt (khổ 717×870, phòng thử có 4 bot): úp thì độ mờ về 0 sau khoảng 0,3 giây; lật thì chữ bắt đầu hiện ở khoảng 0,55 giây và rõ hẳn ở khoảng 0,9 giây; ảnh chụp lúc đang lật không có chữ, lật xong thì "Dân" nằm đúng giữa hai hoa văn. Chưa thử trên iPhone thật.
- [VillageScene.tsx](../../src/scene/VillageScene.tsx) (F4): khi hàng đợi cutscene khác rỗng, `frameloop="never"` để không vẽ cảnh làng phía sau video. `Daylight` giới hạn `delta` mỗi khung 0,1 giây để khung đầu sau video không nhảy thẳng sang ngày.
- [Avatar.tsx](../../src/scene/Avatar.tsx): `alive = false` thì phát `die` một lần và giữ khung cuối; từ 2026-12-17 thẻ tên trong cảnh có icon đầu lâu ở trên, tên gạch ngang và đọc rõ, xem [village-scene.md](village-scene.md#thẻ-tên). Avatar được gắn khi người đó đã chết (vào lại giữa ván) thì nhảy thẳng tới khung cuối. Về phòng chờ (`alive` lại `true`) thì ngồi lại.

## Message WebSocket dùng tới

- Nhận: `state`, `cutscene`, `film` (khi hết ván, xem [truth-film.md](truth-film.md)).
- Gửi: `ready`, `cupid_pair`, `guard_protect`, `beast_hunter_trap`, `hunter_aim`, `wolf_choose`, `witch_act`, `seer_check`, `detective_check`, `piper_charm`, `shaman_hex`, `priest_splash`, `decoy`, `vote`, `vote_resume`, `mod_skip`, `mod_extend`, `mod_pause`, `mod_resume`, `end_game`, `return_to_lobby`. Định nghĩa: mục _Lệnh client gửi lên_ của tài liệu giao thức BE.

## Lỗi và rớt mạng

- Lệnh bị từ chối: dòng lỗi tiếng Việt (`commandErrorText`) ngay dưới chỗ thao tác, không cập nhật lạc quan.
- Mất kết nối: banner "Mất kết nối, đang thử lại…" như phòng chờ. Kết nối lại thì nhận `state` đầy đủ nhưng không nhận lại cutscene đã phát.
- Người khác rớt mạng: bảng tạm dừng như mục _Quản trò_.

## Kiểm thử

Unit test (Vitest, môi trường Node, không có DOM):

- `components/hold.test.ts`: tiến độ giữ, số giây còn lại, phím giữ.
- `audio/audio-engine.test.ts`: tắt rồi bật tiếng thì nhạc phát tiếp, đổi bài thì phát từ đầu (dùng `Audio` và `AudioContext` giả).
- `audio/sounds.test.ts`: chọn tiếng theo kiểu nút, tiếng ngắn và nhỏ, độ lớn nhạc theo ngày/đêm, tắt tiếng và lúc chiếu cutscene.
- `game/prompt.test.ts`: chọn 1 hay 2 người, Kẻ thổi sáo theo `charm_count`, người bị khóa của Kẻ thổi sáo, Thợ săn và Thợ săn quái thú, bỏ chọn, lệnh gửi lên cho từng `prompt.action`, Phù thủy gửi khi không dùng bình, `awaitsAction` (không báo cho `shaman_hex`, `priest_splash`), `withoutGoneTargets`.
- `game/pack.test.ts`: ghi vai và "x2" cạnh tên trong bầy.
- `game/votes.test.ts`: gom phiếu theo mục tiêu, xếp theo ghế, phiếu trắng.
- `game/moderator.test.ts`: nút quản trò theo chế độ, pha, tạm dừng; `canVoteResume`.
- `game/players.test.ts`: tra tên, ghế; định dạng đồng hồ.
- `game/role-review.test.ts`: pha nào có nút "Xem lại vai" (có cả người đã chết, không có người đứng ngoài), ai thấy đồng đội Sói (`knowsWolfTeam`).
- `store/clock.test.ts`: `phaseClock` lúc chiếu cutscene, sau khi chiếu, tạm dừng giữa lúc chiếu.
- `store/room-store.test.ts`: `cutsceneSeq`.
- `scene/day-cycle.test.ts`: pha ngày/đêm, bước chuyển ánh sáng.
- `scene/role-card.test.ts`: tiến độ lật, góc xoay và độ nhấc, thu nhỏ cỡ chữ theo độ rộng.
- `cutscene/cutscenes.test.ts`: đủ 16 cutscene và mỗi cái có file trong `public/cutscenes/`; chữ "Đêm thứ N" chỉ có ở `night_falls` khi `state` đã sang đêm.

Đã thử bằng tay trong trình duyệt của Claude (Chromium, khổ 375×812) với BE local, 1 người thật làm chủ phòng ở `host_plays` + 4 bot bằng script Node:

- Xem vai (lật thẻ, Sẵn sàng), `night_falls` phát toàn màn tắt tiếng, đêm với thao tác giả (chọn có `aria-pressed`, xóa lựa chọn khi sang bước), sáng có người chết (ánh sáng ngày, nhân vật nằm), Bỏ qua thảo luận, bảng bỏ phiếu cập nhật trực tiếp, Tạm dừng → Chơi tiếp, +30 giây, `lynch` + `win_village` phát lần lượt, màn hết ván, Về phòng chờ (cảnh về đêm, mọi người ngồi lại), Kết thúc ván có xác nhận → `no_winner`, nút Bật tiếng.
- Nút giữ 5 giây, tiếng bấm, nút loa (khổ 800×600, BE local, 1 người thật + 5 bot): bấm nhanh không kết thúc ván; giữ 2 giây rồi thả thì chữ hiện "Giữ thêm 4 giây…" rồi trở lại, ván vẫn chạy; giữ đủ 5 giây (bằng phím Enter) thì ván kết thúc và phát `no_winner`. Bật tiếng thì `AudioContext` chạy và mỗi lần bấm nút tạo `OscillatorNode` (đếm bằng script). Không nghe được tiếng thật trong trình duyệt của Claude. Nhạc nền chưa thử vì chưa có file.
- Thu xuống/mở lên sheet (khổ 800×600 có ảnh chụp, khổ 375×812 đo bằng script): thanh thu gọn hiện tên pha, đồng hồ, "Mở lên" và "Cần thao tác" ở màn xem vai; mở lại thì thẻ vai và nút vẫn còn; "Xem chi tiết" mở danh sách người chơi.
- F4, khổ 375×812 và 800×600, 1 người thật + 5 bot, có Cupid: chạm vào thẻ để lật (vai Phù thủy), nút Lật thẻ (vai Bảo vệ) với ảnh chụp giữa lúc lật và khi lật xong (chữ đúng chiều), texture mặt sau và mặt trước có dấu tiếng Việt, thông báo cặp đôi sau lượt Cupid và nút Đã hiểu, không có lỗi console mới. Chưa kiểm chứng bằng số liệu rằng cảnh làng ngừng vẽ trong lúc chiếu video (chỉ dựa vào prop `frameloop`).
- **Chữ "Đêm thứ N" và "Xem lại vai" (2026-12-15)**, Chrome headless khổ 375×812 lái bằng Playwright, BE local, 1 người thật (không phải chủ phòng) + 5 bot Node, 2 lượt chạy (vai Phù thủy, vai Dân):
  - Đêm 1: chữ "Đêm thứ 1" có độ mờ 1 sau 0,7 giây và 0 sau 3,4 giây. Ảnh chụp cho thấy chữ nằm trên vùng trời của video, đọc rõ.
  - Đêm 2: `night_falls` vào hàng sau `no_lynch`; chữ "Đêm thứ 2" chỉ hiện khi `night_falls` bắt đầu chạy, khoảng 13 giây sau `no_lynch`, và tắt sau 3 giây.
  - Màn xem vai không có nút "Xem lại vai"; đêm 1 có nút. Lớp phủ mở ra với thẻ úp (ảnh `back.webp`). Giữ chuột 1,3 giây thì `aria-pressed=true`, thẻ lật ra ảnh và tên vai, hiện mô tả. Thả tay thì `aria-pressed=false`, thẻ úp lại, câu nhắc hiện lại. Nút Đóng gỡ lớp phủ.
  - Không có lỗi console.
  - Chưa thử: Sói và Bán sói đã hóa xem lại vai (dòng đồng đội), nhấn giữ bằng phím, người đã chết.
- **Chưa thử trên iPhone thật ("Xem lại vai", "Đêm thứ N"):** nhấn giữ có bật menu/kính lúp không, `pointercancel` khi cuộn hay chuyển app, hai WebGL context cùng lúc (cảnh làng + thẻ), vị trí chữ đêm so với tai thỏ.
- **Chưa thử trên màn của người thật:** hành động của Sói, Tiên tri, Bảo vệ, Phù thủy, Cupid, Thợ săn (bot đã gửi các lệnh này và server nhận, nhưng giao diện của các vai đó chưa được xem); quản trò đứng ngoài; `vote_resume` khi chủ phòng rớt mạng; tạm dừng do rớt mạng; chế độ `auto`.
- **Chưa thử trên iPhone thật:** phát video có tiếng sau khi chạm "Bật tiếng" (cách mở khóa bằng `play()` + `pause()` chưa được kiểm chứng trên Safari iOS), `playsinline`, `preload="auto"` (Safari iOS có thể bỏ qua), hiệu năng cảnh 3D khi đổi ánh sáng, hai WebGL context cùng lúc ở màn xem vai (cảnh làng + thẻ), safe area của nút loa trên lớp phủ, tiếng bấm và nhạc nền trên Safari iOS (công tắc im lặng của iPhone có thể tắt tiếng Web Audio; nhạc nền có bị video cutscene ngắt không), nhấn giữ 5 giây bằng ngón tay thật.

Gã hề, thử ngày 2026-12-15 trong trình duyệt của Claude (Chromium, khổ 375×812), BE tạm không nối DB, 1 người thật + 4 bot: lobby có công tắc Gã hề; thẻ lật ra đúng ảnh, tên và mô tả; bị treo thì chiếu `lynch` rồi `win_fool`, sau đó là cuốn phim và màn "Gã hề thắng". Bài `win_fool.mp3` được thêm sau lần thử này nên mới kiểm bằng unit test. Chưa nghe tiếng và chưa thử trên iPhone thật.

Kẻ thổi sáo, thử ngày 2026-12-16 trong trình duyệt của Claude (Chromium, khổ 390×844), BE local không nối DB, 2 ván với 1 người thật + bot: thẻ trong thư viện; chọn 2 người (chọn 1 thì nút "Mê hoặc" còn khóa), đêm sau chọn 1 người, người đã bị mê hoặc bị khóa; phần Chi tiết; `win_piper` chiếu sau `dawn_deaths`; cảnh mê hoặc trong cuốn phim; màn "Kẻ thổi sáo thắng"; ở ván thứ hai, khung báo bị mê hoặc trên máy của Dân, nút "Đã hiểu" và tải lại trang. Không có lỗi console. Chưa xem: công tắc ở phòng chờ, bảng của quản trò đứng ngoài, tiếng và iPhone thật.

Thợ săn và Thợ săn quái thú, thử ngày 2026-12-16 trong trình duyệt của Claude (Chromium, khổ 390×844), BE local không nối DB, 2 ván với 1 người thật + 4 bot: thẻ trong thư viện và ở màn xem vai; màn đặt bẫy, người đang có bẫy bị khóa, tự đặt lên mình; khung báo bẫy chặn bình độc và bẫy giết Sói; dòng "Đang có bẫy" ở phần Chi tiết; màn nhắm của Thợ săn, không đổi thì giữ người cũ; bị treo cổ thì người bị nhắm chết theo và có video `hunter_shot`; cảnh đặt bẫy và nhắm trong cuốn phim; công tắc ở phòng chờ. Không có lỗi console. Chưa xem: bảng của quản trò đứng ngoài, dòng "Đang nhắm" trên màn chọn ở đêm sau, cảnh bẫy nổ trong phim, tiếng và iPhone thật.

Thợ săn người, thử ngày 2026-12-16 trong trình duyệt của Claude (Chromium, khổ 390×844), BE local không nối DB, 3 ván với 1 người thật + bot. Ván 1: dòng mục tiêu lúc xem vai và ở phần Chi tiết, treo đúng mục tiêu thì hết ván và chỉ Thợ săn người thắng, lúc đó chưa có `win_headhunter.mp4` nên app bỏ qua rồi chiếu phim. Ván 2: mục tiêu bị Sói cắn thì có khung báo về phe Dân, "Xem lại vai" đổi câu, rồi thắng cùng Dân. Ván 3: công tắc ở phòng chờ, bảng của quản trò đứng ngoài có mục tiêu và cập nhật khi mục tiêu chết. Cả ba không có lỗi console. Chưa xem: ảnh thẻ và video thật, cặp đôi với Thợ săn người, tiếng và iPhone thật.

Thám tử, thêm ngày 2026-12-16: **chưa thử trong trình duyệt** và chưa thử trên iPhone. Mới kiểm bằng `pnpm typecheck`, `pnpm lint`, `pnpm test` (lệnh gửi, số người phải chọn, khóa chính mình, cảnh trong cuốn phim, bộ tài nguyên) và `pnpm build`. Ảnh thẻ `detective.webp` có từ 2026-12-16.

Mục Sư, thử ngày 2026-12-17 trong trình duyệt của Claude (Chromium, khổ 390×844), BE tạm không nối DB, 2 ván 8 người (1 màn hình thật, còn lại là bot). Ván 1: bảng chọn vai, khung vẩy, thu sheet xuống không có "Cần thao tác", vẩy trúng Sói thì đồng hồ dừng ("Chờ video") rồi chạy tiếp phần còn lại, dòng "Nước thánh đã lấy mạng" ở thảo luận và bỏ phiếu, phần Chi tiết, hai cảnh trong cuốn phim. Ván 2: vẩy trượt, phòng bật lộ vai, bảng của quản trò đứng ngoài, màn của Mục Sư đã chết, thư viện vai. Không có lỗi console. Lúc thử chưa có video và ảnh thẻ nên app bỏ qua video, thẻ chỉ có khung và tên. Chưa xem: người yêu và Thợ săn chết theo (có test ở BE), người Sói Pháp Sư đang chọn bị chết giữa chừng (có unit test), tiếng và iPhone thật.

## Giới hạn

- Tải trước 16 video (khoảng 40,6 MB sau khi nén) vẫn tốn dữ liệu di động; chưa đo trên 4G thật.
- Video phát trên mỗi máy theo lúc nhận message, nên các máy có thể lệch nhau tùy tốc độ tải.
- Màn xem vai và lớp "Xem lại vai" mở thêm một WebGL context cho thẻ; Safari iOS giới hạn số context, nhưng chỉ có hai context nên chưa chạm giới hạn đó (chưa thử trên máy thật).
- Nút trong danh sách mục tiêu không có `aria-label` riêng; tên đọc ra là chữ trong nút.

Sói Pháp Sư và Sói Đầu Đàn, thử ngày 2026-12-17 trong trình duyệt của Claude (Chromium, khổ 390×844), BE tạm không nối DB, 1 ván 9 người (1 màn hình thật lần lượt vào vai chủ phòng, Sói Đầu Đàn, Sói Pháp Sư, còn lại là bot): bảng chọn vai và cảnh báo khi số vai Sói nhiều hơn số Sói; thẻ, lưới thư viện và màn xem vai khi chưa có ảnh; màn cắn lúc bầy chọn lệch (`x2`, "Đang bị yểm"), người có 2 phiếu của Sói Đầu Đàn chết; khung yểm lúc thảo luận, gửi xong khung đóng, thu sheet xuống không có "Cần thao tác", hôm sau yểm được người khác; Tiên tri soi người bị yểm ra Xấu (kiểm ở `state` của bot); các câu trong cuốn phim. Không có lỗi console. Chưa xem: bốc ngẫu nhiên khi hòa phiếu (có test ở BE), bảng của quản trò đứng ngoài, màn của Tiên tri, tiếng và iPhone thật. Ảnh hai lá được thêm sau ván thử này, đã xem trong thư viện vai (lưới và thẻ 3D).
