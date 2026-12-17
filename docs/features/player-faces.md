# Ảnh mặt người chơi

> **Trạng thái:** đã làm ngày 2026-12-17. Đã thử trong trình duyệt của app Claude (màn 375×812, BE chạy cục bộ, một người chơi): chọn ảnh, kéo, phóng to, lưu, tải lại trang, xóa ảnh. Ảnh thử là mặt hoạt hình vẽ bằng canvas, không dùng ảnh người thật. **Chưa thử trên iPhone thật**: chưa kiểm tra chọn ảnh từ Thư viện hoặc Camera, ảnh HEIC, cử chỉ chụm hai ngón thật.

## Mục đích

Người chơi tải một ảnh, crop khuôn mặt vào khung chữ nhật bo góc, cùng hình với mặt trước đầu nhân vật. Ảnh đó thành mặt nhân vật 3D của người đó trong làng, và thành chân dung tròn ở khung chọn mục tiêu, bỏ phiếu và màn hết ván.

Anh trai chốt ngày 2026-12-17:

- Tự viết phần crop bằng canvas, không thêm thư viện. Người chơi tự căn mặt vào khung, không nhận diện mặt tự động.
- Ảnh hiện trên nhân vật như một **mặt nạ hơi cong**, gắn trước đầu, giữ màu thật và chịu ánh sáng ngày/đêm của cảnh.
- Server lưu ảnh trong RAM, gửi qua HTTP riêng. **Chỉ đổi được ảnh ở lobby.**
- Không giữ ảnh sau khi phòng đóng, không đưa vào lịch sử ván.

Hợp đồng với server (endpoint, giới hạn 32 KiB, mã lỗi, `players[].face`): [player-faces.md của BE](../../../masoibipbom-BE/docs/features/player-faces.md). Ở đây không chép lại.

## Màn hình và luồng chính

1. Ở lobby, header có nút **Ảnh mặt** ([FaceButton.tsx](../../src/faces/FaceButton.tsx)), đặt đầu tiên, trước nút loa. Nút hiện ảnh của mình nếu đã có, chưa có thì hiện icon mặt. Vị trí này do Claude chọn.
2. Hộp thoại khi chưa chọn ảnh: hiện ảnh hiện tại (nếu có), nút **Chọn ảnh** hoặc **Đổi ảnh**, và **Xóa ảnh** nếu đã có ảnh. Ô chọn file dùng `accept="image/*"`, nên iPhone sẽ hỏi chụp mới hay lấy trong thư viện (chưa thử trên máy thật).
3. Màn crop: khung chữ nhật bo góc tỉ lệ 4:3 (`FACE_ASPECT`, góc bo `FACE_CORNER_CSS`), đúng hình mặt nạ trên nhân vật; phần ngoài khung tối lại. Kéo một ngón để dời ảnh, chụm hai ngón hoặc lăn chuột để phóng to quanh điểm chạm, hoặc dùng thanh **Phóng to** (hiện mức phóng, ví dụ `1.5×`). Vặn hai ngón để xoay quanh điểm chạm, hoặc dùng thanh **Xoay** từ −180° tới 180°, bước 1°, có hiện số độ (anh trai yêu cầu ngày 2026-12-17: xoay tự do bằng hai ngón và thanh trượt). Ảnh luôn phủ kín khung: khi xoay nghiêng, ảnh tự phóng lên vừa đủ (`coverScale` tính theo góc xoay) và không kéo được tới mức hở góc khung. Mức phóng tối đa là 4 lần mức phủ ở góc xoay hiện tại (`MAX_ZOOM`). Xoay nghiêng làm ảnh bị phóng lên, xoay về thẳng thì ảnh không tự thu nhỏ lại.
   Dưới hai thanh trượt là hai nút chỉ có icon (anh trai yêu cầu ngày 2026-12-17, trước đó là nút chữ): **Chọn ảnh khác** (icon khung ảnh, nút đá phụ) và **Lưu ảnh** (icon dấu tích, nút chính). Cả hai có `aria-label` và `title` bằng chữ.
4. **Lưu ảnh**: vẽ ảnh lên canvas 288×216 bằng ma trận `faceTransform` (dời, phóng, xoay giống hệt khung xem trước) (`FACE_WIDTH_PX`, `FACE_HEIGHT_PX`), nén JPEG lần lượt ở chất lượng 0,86 → 0,36 tới khi dưới 32 KiB (`smallestFittingJpeg`), rồi `PUT` lên server. Thành công thì đóng hộp thoại. Ảnh mới về tới mọi máy qua `state`.
5. Mọi máy đều thấy `players[].face` đổi số, nên tự tải ảnh về ([face-store.ts](../../src/faces/face-store.ts)) và cập nhật nhân vật cùng chân dung.

## Hiển thị

- **Nhân vật 3D** ([face-mask.ts](../../src/faces/face-mask.ts), gọi từ [Avatar.tsx](../../src/scene/Avatar.tsx)): một tấm chữ nhật bo góc rộng 0,30 × cao 0,225, góc bo 0,035 (đơn vị model, trước khi nhân `CHARACTER_SCALE`), từ cằm (độ cao 0,35) tới chân tóc (0,575), phủ cả mặt trước vuông của đầu. Mặt nạ là con của xương `head` nên cúi, ngồi, chết đều theo đầu.
  - Đã dò cả 13 model: da mặt là mặt phẳng `z = 0,158`; mắt, lông mày, ria nhô thêm tới 0,019; tóc mái nhô tới 0,208, râu (male-b, male-g) tới 0,227; hai bên đầu vát vào trong.
  - Mặt nạ ôm theo đầu (`faceDepths`, raycast tại từng đỉnh của lưới 12 vòng × 72 điểm theo đường viền bo góc): lấy độ sâu phổ biến nhất làm mặt da, nhích ra vừa đủ che các chi tiết nhô dưới 0,02 (`FEATURE_RELIEF`), cộng 0,006 (`MASK_GAP`). Chỗ nào nhô hơn (tóc mái, râu) thì mặt nạ nằm sau, nên tóc và râu che lên ảnh. Ở mép, mặt nạ uốn theo phần vát. Kết quả lưu theo geometry nên mỗi model chỉ tính một lần.
  - Lịch sử ngày 2026-12-17: bản đầu là oval đặt trước điểm nhô nhất nên nổi ra như cái đĩa; anh trai yêu cầu để sát model, rồi thấy oval không hợp với đầu vuông của model và yêu cầu làm cho khớp, nên đổi sang tấm bo góc phủ mặt trước như hiện tại. Ảnh tải lên trước khi đổi có tỉ lệ 9:10 sẽ bị kéo giãn ngang; tải lại ảnh để sửa.
  - Vị trí xương được lấy từ scene gốc chưa chạy hoạt ảnh, nên gắn lúc nhân vật đang ngồi vẫn đúng.
  - Vật liệu `MeshStandardMaterial` (roughness 1) nên chịu ánh sáng và lớp chỉnh màu của cảnh như phần còn lại của nhân vật. Mặt nạ nhận bóng, không đổ bóng. Mất kết nối thì mờ đi cùng nhân vật.
  - Đã xem 13 model, nhìn thẳng và từ trên chéo xuống, trên một trang thử dựng tạm (đã xóa): tấm ảnh phủ mặt trước, uốn theo hai cạnh vát, tóc mái và mũ che trán ảnh, râu che cằm ảnh ở male-b và male-g.
- **Chân dung** ([Portrait.tsx](../../src/components/Portrait.tsx)): nhận thêm `playerId`; người đó có ảnh thì dùng ảnh thật, không thì dùng ảnh chụp model như cũ.

## Dữ liệu và vòng đời

- `watchFaces(roomStore, faceStore, loader)` chạy cùng vòng đời kết nối phòng trong [RoomScreen.tsx](../../src/screens/room/RoomScreen.tsx). Mỗi khi `view.players` đổi:
  - người có `face` mới hơn bản đang giữ thì tải ảnh (`GET` kèm token ở header), tạo object URL; ảnh cũ giữ tới khi ảnh mới về rồi mới `revokeObjectURL`;
  - người xóa ảnh hoặc rời phòng thì bỏ ảnh ngay;
  - kết quả về muộn của phiên bản đã cũ thì bỏ qua.
- Rời phòng thì `revokeObjectURL` mọi ảnh và xóa sạch `faceStore`. Ảnh chỉ nằm trong RAM của trình duyệt, không ghi `localStorage`.
- Texture three.js của mặt nạ và vật liệu được `dispose()` khi đổi ảnh hoặc gỡ nhân vật.

## Lỗi và rớt mạng

- File không đọc được (không phải ảnh, hỏng) → "Không đọc được ảnh này. Chọn ảnh khác nhé."
- Không nén được xuống 32 KiB ở mức chất lượng thấp nhất → "Không nén được ảnh xuống đủ nhỏ. Thử ảnh khác nhé."
- Máy không còn token của phòng → "Chưa vào phòng nên chưa lưu được ảnh."
- Lỗi từ server qua `faceFailureText` ([face-messages.ts](../../src/faces/face-messages.ts)): `not_in_lobby` → "Chỉ đổi được ảnh mặt khi phòng đang chờ."; `validation_error`/`bad_request` → "Server không nhận ảnh này. Thử chọn lại ảnh."; `not_found` → "Không tìm thấy phòng này."; còn lại (mất mạng, `unauthorized`…) dùng câu chung của `httpFailureText`.
- Tải ảnh người khác lỗi thì nhân vật giữ mặt gốc, không báo lỗi; lần `state` sau sẽ thử tải lại.
- Ván bắt đầu khi đang mở hộp thoại thì lobby bị gỡ, hộp thoại đóng theo.

## Kiểm thử

- `faces/crop.test.ts`: ảnh vừa phủ khung khi mở, không kéo hở mép, giới hạn phóng, phóng quanh điểm chạm; xoay nghiêng thì tự phóng vừa phủ khung, kéo xa ở nhiều góc xoay vẫn không hở góc khung, vặn quanh điểm chạm thì điểm đó đứng yên, góc xoay đưa về −180°…180°; ma trận vẽ khớp phần ảnh trong khung khi không xoay và đặt tâm ảnh đúng chỗ khi xoay.
- `faces/encode.test.ts`: hạ chất lượng tới khi vừa giới hạn; trả `null` khi quá lớn hoặc trình duyệt không ra JPEG.
- `faces/face-store.test.ts`: chỉ lấy người có `face`, giữ ảnh cũ tới khi ảnh mới về, bỏ ảnh khi xóa hoặc rời phòng, dọn hết khi dừng, bỏ kết quả về muộn hoặc lỗi.
- `faces/face-mask.test.ts`: tấm bo góc đúng kích thước, góc bo, uv và hướng; nằm sát da phẳng; che mắt nhô nhẹ nhưng nằm sau tóc mái và râu; uốn theo phần vát; độ sâu mặc định khi không chạm; gắn vào xương đầu đúng chỗ dù xương đang lệch tư thế, gỡ sạch.
- `net/http.test.ts`: `PUT` JPEG kèm token ở header (không lên URL), `DELETE`, báo lỗi `not_in_lobby`, `GET` về `Blob`.

## Giới hạn

- Chưa thử trên iPhone thật. Chưa kiểm chứng: ảnh HEIC từ thư viện có được Safari chuyển sang dạng vẽ được không; ảnh rất lớn (48 MP) có tốn bộ nhớ quá không; xoay ảnh theo EXIF (Safari mới tự xoay khi vẽ `<img>` lên canvas, nhưng chưa thử).
- Mỗi người có ảnh thêm 1 texture 288×216 và 1 draw call. Chưa đo FPS trên iPhone.
- Ảnh thật trên nhân vật chibi low-poly có thể lệch phong cách; anh trai chọn giữ màu thật.
- Model có râu (male-b, male-g) che mất miệng và cằm trong ảnh; tóc mái che phần trán.
- Trong ván không đổi được ảnh (theo luật của BE). Ai vào phòng khi chưa có ảnh thì cả ván dùng mặt gốc.
- Chưa thử với nhiều máy cùng lúc; luồng nhiều người được kiểm tra bằng test của `watchFaces`.
