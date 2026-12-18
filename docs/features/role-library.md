# Thư viện vai trò

> **Trạng thái:** xong ngày 2026-12-15. Đã xem trong trình duyệt của Claude (Chromium, khổ 390×844) với BE chạy local, **chưa thử trên iPhone thật**.

## Mục đích

Người chơi tra được cả 19 vai (thêm Kẻ phản bội, Người nuôi gấu, Già làng ngày 2026-12-15, Kẻ thổi sáo, Thợ săn quái thú, Thợ săn người và Thám tử ngày 2026-12-16, Sói Đầu Đàn, Sói Pháp Sư và Mục Sư ngày 2026-12-17): thuộc phe nào, khi nào thắng, ban đêm làm gì và các điều cần nhớ. Anh trai yêu cầu ngày 2026-12-15 và chốt:

- **Bố cục:** lưới thẻ 3 cột, chạm một lá thì mở thẻ 3D lật ra kèm luật của vai.
- **Lối vào:** nút icon quyển sách ở cuối màn hình chính (từ 2026-12-15 thay nút chữ, anh trai yêu cầu) mở trang `/roles`; trong phòng chờ và trong ván thì mở dạng lớp phủ để không rời `/room/:code` (rời trang là đóng kết nối).
- **Nội dung:** phe, cách thắng, luật chi tiết, không chỉ mô tả ngắn.

## Thành phần

| Phần             | Mã                                                                           | Ghi chú                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nội dung         | [game/role-guide.ts](../../src/game/role-guide.ts)                           | `ROLE_GUIDE`, `GUIDE_ROLES` (thứ tự trong lưới), `CAMP_NAMES`                                                                                                                                       |
| Lưới và chi tiết | [roles/RoleLibrary.tsx](../../src/screens/roles/RoleLibrary.tsx)             | Dùng chung cho trang và lớp phủ                                                                                                                                                                     |
| Chi tiết vai     | [roles/RoleDetail.tsx](../../src/screens/roles/RoleDetail.tsx)               | Lớp phủ luật của một vai. Dùng chung cho thư viện, [bảng chọn vai và dải vai](lobby.md#bảng-chọn-vai) của phòng chờ                                                                                 |
| Trang `/roles`   | [roles/RolesScreen.tsx](../../src/screens/roles/RolesScreen.tsx)             | Nút đá có mũi tên "Về màn hình chính", nút loa, lưới thẻ. Nhạc nền là bài `loading`                                                                                                                 |
| Nút trong phòng  | [roles/RoleLibraryButton.tsx](../../src/screens/roles/RoleLibraryButton.tsx) | Icon quyển sách ở cột nút bên phải cảnh làng, trên nút Về góc nhìn gốc (anh trai yêu cầu chuyển xuống từ thanh mã phòng ngày 2026-12-17), `aria-label` "Thư viện vai trò", mở lớp phủ chứa lưới thẻ |

- Ảnh lưới lấy từ `public/cards/*.webp` như thẻ vai trong ván. Thẻ chi tiết là `RoleCard3D`, tự lật sau 250ms; chạm vào thẻ thì lật qua lại. Mỗi lúc chỉ vẽ một thẻ 3D.
- **Thẻ chi tiết phóng to** (anh trai yêu cầu 2026-12-16 để nhìn hình trên điện thoại): khung vẽ cao `clamp(14rem, 64svh, 29rem)`, đặt qua biến `--role-card-height` của `.detail`. Hình thẻ khoảng 270×405px ở khổ 390×844 và 247×371px ở khổ 390×664, trước đó là 130×195px. Phần luật phải cuộn nhiều hơn. Tên dài (trên 9 ký tự) tự thu nhỏ bằng `titleScale` để không tràn khỏi thẻ, áp dụng cho mọi nơi dùng `RoleCard3D`.
- Chi tiết vai đóng bằng nút đá tròn có icon X, đè lên góc trên bên phải khung và hơi nhô ra ngoài (`aria-label` "Đóng", anh trai yêu cầu 2026-12-16); khung và nút đứng yên, chỉ nội dung bên trong (`.scroll`) cuộn, nên nút luôn dính góc khung và luôn bấm được. Lớp phủ lưới đóng bằng nút "Đóng" ở cuối. Cả hai đóng được bằng cách chạm ra ngoài khung. Đóng chi tiết thì về lại lưới.
- **Không lộ vai:** ai cũng có nút như nhau, ở mọi pha và cả khi đã chết. Thư viện không đọc vai của người chơi.
- **Đang tới lượt:** trong ván, khi có `prompt` chưa gửi (`awaitsAction`), đầu cả hai lớp phủ hiện "Ván đang chờ bạn thao tác." Lớp phủ không tự đóng. Cutscene vẫn phủ lên trên (`z-index` 50 so với 20).
- Hết ván chuyển sang cuốn phim hoặc phòng chờ thì lớp phủ tự gỡ cùng màn hình cũ.

## Nguồn nội dung

Luật gốc ở BE: [game-rules.md](../../../masoibipbom-BE/docs/game-rules.md). Đổi luật vai ở BE thì sửa `role-guide.ts` theo. BE thêm vai mới thì `tsc` báo thiếu trong `ROLE_GUIDE`, còn test báo thiếu trong `GUIDE_ROLES`.

Trường hợp Bán sói bị cắn và bị đầu độc cùng đêm **không** ghi trong thư viện, vì `game-rules.md` đang ghi là anh trai chưa duyệt luật này. Cũng vì lý do đó, thư viện chưa ghi việc bẫy chặn được Thợ săn kéo người ban đêm.

Không dùng message WebSocket nào và không gọi BE.

## Kiểm thử

- `src/game/role-guide.test.ts`: đủ mọi vai và mỗi vai một lần, phe Sói chỉ có ba vai Sói và Kẻ phản bội, chỉ Gã hề, Kẻ thổi sáo và Thợ săn người chơi một mình, lưu ý không trùng nhau, `ROLES_LOSING_POWER` chỉ gồm vai phe Dân.
- Đã xem ngày 2026-12-15 với 1 người thật và 4 bot: nút ở màn hình chính, trang `/roles`, chi tiết vài vai, nút và lớp phủ ở phòng chờ và trong ván, câu nhắc khi đang tới lượt, đóng chi tiết rồi đóng lưới. Thanh mã phòng có đủ ba nút vẫn nằm một hàng ở bề ngang 360, 375 và 390px (dưới 390px thì thu khoảng cách giữa các nút và giữa các chữ số).
