# Túi mù và các mode bí mật

> **Trạng thái:** code xong ngày 2026-12-18. Đã qua typecheck, lint, unit test và build. **Chưa chơi thử với BE thật trong trình duyệt, chưa thử trên iPhone.**

## Mục đích

Chủ phòng bật **túi mù** thì mỗi ván server bốc một mode bí mật. FE cho chủ phòng bật túi mù, chọn mode trong túi, và hiển thị từng mode đúng như `state` server gửi. Luật, cách bốc mode và hợp đồng nằm ở BE: `docs/features/secret-mode.md`, `shuffle-names.md`, `spin-mode.md`, `lone-alpha-mode.md`.

## Cài đặt ở phòng chờ

- Mục **Túi mù** trong [SettingsPanel.tsx](../../src/screens/room/SettingsPanel.tsx), dưới mục _Luật thêm_. Theo việc phía FE ghi trong kế hoạch BE.
  - Công tắc "Mỗi ván bốc ngẫu nhiên một mode bí mật" gửi `update_settings {secret_mode}`.
  - Bật túi mù thì hiện thêm một công tắc cho mỗi mode, kèm mô tả ngắn. Mỗi công tắc gửi `update_settings {secret_pool: {<mode>: bool}}`.
  - Tắt mode cuối cùng thì server tự tắt túi mù, FE chỉ hiển thị lại `state`.
- Người không phải chủ phòng thấy cùng mục này nhưng không bấm được, như các cài đặt khác.
- Tên và mô tả mode nằm ở `SECRET_MODES`, `SECRET_MODE_NAMES`, `SECRET_MODE_DESCRIPTIONS` trong [labels.ts](../../src/game/labels.ts).

## Từng mode

### Tráo tên (`shuffle_names`)

- FE không phải làm gì riêng. Server đã dịch mọi id, tên, ảnh mặt và ghế theo người xem, nên FE chỉ hiển thị `state` và gửi id lấy từ chính `state`.
- Ảnh mặt tải theo id đang hiện và số `face`, nên khớp với tên đang hiện.

### Đổi tên giả (`fake_names`)

- Tên giả nằm sẵn trong `players[].nickname`, FE hiển thị như tên thường. Tên giả dài tới 11 ký tự.
- Quản trò đứng ngoài và người cheat nhận thêm `players[].real_nickname`. Danh sách người chơi trong phần _Xem chi tiết_ ([GameDetails.tsx](../../src/screens/room/game/GameDetails.tsx)) hiện thêm nhãn "Tên thật: …" khi trường này khác tên đang hiện.

### Vòng quay (`spin`)

- Anh trai chốt ngày 2026-12-18:
  - BE thêm `prompt.spin_mode` để FE biết phải hiện nút quay trước khi quay.
  - Giao diện là bánh xe tròn.
- `isSpinPrompt(prompt)` ([prompt.ts](../../src/game/prompt.ts)): `true` khi `spin_mode` bật và prompt là thao tác đêm. `NightPanel` khi đó hiện [SpinPrompt.tsx](../../src/screens/room/game/SpinPrompt.tsx) thay cho màn chọn tay.
- **Bánh xe** ([SpinWheel.tsx](../../src/screens/room/game/SpinWheel.tsx)):
  - Vẽ bằng SVG, mỗi ô là một người trong `prompt.targets`, kim ở đỉnh.
  - Tên dài quá 11 ký tự thì bị cắt (`wheelLabel`).
- **Quay:**
  - Bấm "Quay" gửi lệnh `spin`. Server quyết định kết quả; FE chỉ diễn hoạt ảnh.
  - Khi `prompt.spin_result` chuyển từ `null` sang có giá trị, bánh xe quay 4 vòng bằng GSAP rồi chậm dần tới đúng ô kết quả.
  - Vai ra 2 người (Cupid, Thám tử, Kẻ thổi sáo) thì quay tiếp lần hai sau 0,5 giây.
  - Ô trúng tô màu hổ phách. Quay xong mới hiện câu kết quả, để chữ không lộ trước hoạt ảnh.
  - Hoạt ảnh chạy cả khi máy bật giảm chuyển động, theo quy ước trong [motion.md](motion.md).
- **Đã có kết quả từ trước** (vào lại phòng, hoặc Sói khác trong bầy đã quay trước khi màn này mở): bánh xe đứng sẵn ở ô kết quả, không quay lại.
- **Câu kết quả:**
  - Tiên tri và Thám tử thấy kết quả soi lấy từ `you.knowledge`.
  - Phù thủy thấy "Bình độc trúng …".
  - Các vai khác và thao tác giả thấy "Vòng quay chọn …".
- **Phù thủy:**
  - Nút "Dùng bình cứu" vẫn bấm tay.
  - Nút "Quay bình độc" chỉ hiện khi chưa dùng độc.
  - "Xác nhận" gửi `witch_act {save, poison: null}`. Muốn độc thì phải quay trước khi xác nhận, như luật BE.
- **Bầy Sói quay chung:** Sói nào quay trước thì cả bầy thấy kết quả đó, và mọi Sói đều đã nộp.
- Hình học bánh xe (chia ô, góc dừng, cắt tên) là hàm thuần trong [spin.ts](../../src/game/spin.ts).

### Sói Đầu Đàn đơn độc (`lone_alpha`)

- Prompt của Sói có `bite_count: 2` thì [TargetPrompt.tsx](../../src/screens/room/game/TargetPrompt.tsx) chuyển sang chế độ cắn 2:
  - Tiêu đề "Chọn 2 người để cắn", kèm ghi chú luật.
  - Chọn đúng 2 người: `selectionLimit` trả `bite_count`. Không chọn được chính mình: `blockedTargets` chặn khi cắn 2.
  - Gửi `wolf_choose {targets: [a, b]}` (`promptCommand`).
  - Nhãn "Sói chọn" và nút đang chọn lấy từ cả `wolf_choices` lẫn `wolf_second_choices` (`wolvesOn`). Sói vẫn đổi lựa chọn được tới khi hết giờ.
- Ván thường không có `bite_count`, nên màn Sói giữ nguyên như cũ.

## Quản trò và phim

- **Bảng quản trò** ([GameDetails.tsx](../../src/screens/room/game/GameDetails.tsx)):
  - Có thêm dòng "Túi mù ra" từ `moderator.secret_mode`.
  - Dòng "Sói đang chọn" ghi cả mục tiêu thứ hai.
  - Dòng "Sói chốt cắn" ghi cả `second_bitten`.
- **Phim cuối ván** ([build-film.ts](../../src/film/build-film.ts)):
  - Có `film.secret_mode` thì cảnh đầu tiên là "Túi mù ván này: …". Xem [truth-film.md](truth-film.md).
  - Mục đêm có `second_bitten` thì một cảnh kể Sói cắn cả hai người.

## Message WebSocket dùng tới

Theo `../masoibipbom-BE/docs/features/realtime-protocol.md`:

- Lệnh: `update_settings {secret_mode, secret_pool}`, `spin`, `wolf_choose {targets}`, `witch_act`.
- Trong `state`:
  - `room.settings.secret_mode` và `secret_pool`.
  - `players[].real_nickname`.
  - `prompt.spin_mode`, `spin_result`, `bite_count`, `wolf_second_choices`.
  - `moderator.secret_mode`, `moderator.night.wolf_second_choices`, `moderator.night.second_bitten`.
- Trong `film`: `secret_mode` và `second_bitten`.

## Lỗi và rớt mạng

- Lệnh bị từ chối thì hiện câu lỗi dưới nút như các lệnh khác (`useCommand`).
- Vào lại phòng giữa bước đêm: `state` mới có sẵn `spin_result`, nên bánh xe hiện ngay kết quả, không quay lại.

## Kiểm thử

- `pnpm test`:
  - [spin.test.ts](../../src/game/spin.test.ts): chia ô, góc dừng đúng tâm ô sau đủ số vòng, cắt tên.
  - [prompt.test.ts](../../src/game/prompt.test.ts): cắn 2 người, chặn chính mình, gom Sói theo hai mục tiêu, khi nào hiện vòng quay, lệnh `witch_act` của Phù thủy ở mode vòng quay.
  - [build-film.test.ts](../../src/film/build-film.test.ts): cảnh mở đầu có mode, cảnh cắn 2 người, máy cắn thay khi Sói không chọn.
- Chưa có test giao diện cho bánh xe; cần chơi thử một ván với pool chỉ bật `spin` để xem hoạt ảnh.

## Giới hạn

- Chưa chơi thử bất kỳ mode nào với BE thật, chưa thử trên iPhone.
- Tên trên bánh xe xoay theo ô, nên ô nằm bên trái bánh xe có chữ lộn ngược.
- Phòng chờ chỉ hiện bộ vai của chủ phòng; mode Sói Đầu Đàn đơn độc thay bộ vai lúc bắt đầu ván, đúng như BE thiết kế để không lộ mode.
