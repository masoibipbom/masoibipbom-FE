# Cài đặt: âm lượng và đồ họa

> **Trạng thái:** xong ngày 2026-12-17. Đã thử trong trình duyệt của Claude (Chromium, khổ 390×844) ở màn hình chính và thư viện vai. Ngày 2026-12-18 thêm mức Cực cao, đã thử trong phòng chờ. Chưa thử trong ván và **chưa thử trên iPhone thật**.

## Mục đích

Cho từng người chơi chỉnh âm lượng và chất lượng đồ họa trên máy của mình. iPhone 12 Pro chạy mượt ở mức Cao (anh trai báo ngày 2026-12-17), còn máy đời cũ hơn có thể giật, nên có thêm các mức nhẹ hơn. Cài đặt chỉ lưu trên máy (`localStorage`), không gửi lên server.

## Quyết định của anh trai (2026-12-17)

| Điểm              | Chốt                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Chỗ đặt           | Nút bánh răng cạnh nút loa ở mọi màn có nút loa, trừ góc lớp phủ cutscene và menu chính (menu có mục Cài đặt)                              |
| Nút loa           | Giữ riêng bên ngoài để tắt tiếng nhanh                                                                                                     |
| Chất lượng đồ họa | Mặc định Cao (anh trai đổi lại từ Cực cao ngày 2026-12-19; 2026-12-18 từng là Cực cao), chỉ đổi khi người chơi chọn (không tự hạ theo FPS) |
| Mức đồ họa        | Thanh kéo 5 nấc: Rất thấp, Thấp, Vừa, Cao, Cực cao (trước đó là 4 nấc, ban đầu là hai nút Cao/Thấp)                                        |
| Chú thích         | Bỏ hết các dòng chữ giải thích dưới thanh trượt (anh trai yêu cầu)                                                                         |
| Mức Cực cao       | Thêm ngày 2026-12-18 làm nấc thứ năm, làm mặc định tới 2026-12-19 thì về lại Cao, xem [bên dưới](#mức-đồ-họa)                              |
| Âm lượng          | Thanh trượt 0–100%, bước 5%; tiếng cutscene đi theo thanh Nhạc                                                                             |
| Kiểu bảng         | Lớp phủ giữa màn hình như bảng Chọn vai                                                                                                    |
| Bóng tĩnh         | Không làm, vì mặt trời di chuyển theo chu kỳ ngày và nhân vật cử động                                                                      |

## Màn hình

- **Nút** ([SettingsButton.tsx](../../src/app/SettingsButton.tsx)): icon bánh răng, `aria-label` "Cài đặt". Từ ngày 2026-12-18 menu chính mở lớp phủ bằng mục **Cài đặt** (`SettingsDialog`), không còn nút bánh răng ở góc. Nút nằm ngay sau nút loa ở màn nhập tên (`CornerSoundToggle`), thư viện vai và cuốn phim sự thật. Ở phòng chờ và màn trong ván, từ 2026-12-17 nút nằm ở cột nút bên phải cảnh làng, ngay dưới nút Thư viện vai và trên nút Về góc nhìn gốc (anh trai yêu cầu chuyển xuống từ thanh mã phòng); bảng dưới mở rộng thì nút ẩn cùng cột.
- **Bảng cài đặt**: lớp phủ `z-index` 25, khung gỗ viền sắt. Đóng bằng nút Xong, chạm ra ngoài hoặc Escape. Đổi gì cũng áp dụng và lưu ngay.
  - **Âm lượng**: hai thanh trượt, Nhạc (nhạc nền và tiếng cutscene) và Hiệu ứng (tiếng bấm, âm báo chat). Ở 0% thì chữ hiện "Tắt". Thả tay khỏi thanh Hiệu ứng thì phát thử một tiếng bấm.
  - **Đồ họa**: thanh kéo 5 nấc (từ 2026-12-18, trước là 4) vẽ theo hình anh trai phác ngày 2026-12-17: rãnh dày viền tối chạy từ tâm nấc đầu tới tâm nấc cuối (anh trai yêu cầu bỏ đoạn nhô ra hai đầu), mỗi nấc là một vòng tròn lớn. Phần rãnh tới nấc đang chọn và các nấc đã qua tô `amber`; nấc đang chọn to hơn, tô chuyển `sunrise` sang `amber`; nấc phía sau là vòng rỗng viền `mist`. Dưới mỗi nấc có tên nấc, tên nấc đang chọn tô `sunrise` và hiện bên phải nhãn "Chất lượng". Phần nhìn thấy chỉ để trang trí (`aria-hidden`); bên trên là một `input type="range"` 0–4 bước 1 trong suốt (`opacity: 0`), con trượt rộng bằng `2 × --node-pad` để vị trí chạm khớp tâm từng nấc, nên chạm, kéo, phím mũi tên và trình đọc màn hình (`aria-valuetext` là tên nấc) dùng hành vi gốc. Khi focus bằng bàn phím, cả thanh có viền `amber` (`:has(:focus-visible)`).
  - Bảng không có dòng chú thích nào.

## Mức đồ họa

Hằng số nằm trong `QUALITY_PROFILES` ở [graphics-quality.ts](../../src/scene/graphics-quality.ts):

| Mục                                         | Cực cao | Cao  | Vừa  | Thấp    | Rất thấp |
| ------------------------------------------- | ------- | ---- | ---- | ------- | -------- |
| `dpr` tối đa (cảnh làng và thẻ vai 3D)      | 3       | 2    | 1,5  | 1       | 1        |
| Bóng của nắng/trăng                         | Bật     | Bật  | Bật  | Bật     | Tắt      |
| Bản đồ bóng của nắng/trăng                  | 2048    | 1024 | 1024 | 512     | —        |
| Bóng của đèn lửa (6 mặt mỗi khung)          | Bật     | Bật  | Tắt  | Tắt     | Tắt      |
| Hậu kỳ (tone mapping, chỉnh màu, vignette)  | Bật     | Bật  | Bật  | Bật     | Tắt      |
| Bloom                                       | Bật     | Bật  | Bật  | Tắt     | Tắt      |
| SMAA                                        | Bật     | Bật  | Tắt  | Tắt     | Tắt      |
| MSAA (`multisampling` của `EffectComposer`) | 4       | 0    | 0    | 0       | 0        |
| Cỏ và hoa                                   | Gấp đôi | Đủ   | Đủ   | Một nửa | Một nửa  |

Mức Cực cao (anh trai chốt ngày 2026-12-18): `dpr` 3 khớp màn @3x của iPhone 12 Pro trở lên; MSAA 4x đặt thêm vào SMAA, chỉ có tác dụng khi bật hậu kỳ; cỏ sinh gấp đôi số bụi trên cùng vùng (`densified`, cùng seed nên các bụi của mức Cao giữ nguyên chỗ), hoa thêm gấp đôi số khóm, mỗi khóm vẫn 7 bông, 60 khóm cũ giữ nguyên chỗ và hình (`flowerPatches(density)`). Cỏ và hoa vẽ bằng `InstancedMesh` nên số lệnh vẽ không tăng, chỉ thêm đỉnh và điểm ảnh phải tô.

Từ Cao tới Thấp, tone mapping ACES, chỉnh màu (`GradeEffect`) và vignette vẫn giữ để màu ngày/đêm không đổi. Mức Rất thấp bỏ hẳn `EffectComposer` nên màu cảnh khác rõ, nhất là ban đêm (anh trai chọn ngày 2026-12-17 khi đã được báo trước điều này). Đổi mức thì cảnh đổi ngay, không cần tải lại: đèn hướng được dựng lại để lấy bản đồ bóng mới, `EffectComposer` dựng lại các pass khi danh sách effect đổi. Giá trị lưu ở `masoibipbom:graphics` là `very_low`, `low`, `medium`, `high` hoặc `ultra`; chưa lưu hoặc giá trị lạ thì lấy Cao (`DEFAULT_QUALITY`, anh trai chốt ngày 2026-12-19). Mức đã lưu thì giữ nguyên: người chơi đã lưu `ultra` (kể cả do kéo thanh khi mặc định còn là Cực cao) vẫn ở Cực cao.

Đo trong Chromium trên máy tính ngày 2026-12-17, màn hình chính, khổ 390×844, `devicePixelRatio` 2: số lệnh vẽ mỗi khung giảm từ khoảng 240 (trước khi gộp nhà) xuống 173 ở mức Cao, 156 ở mức Thấp; ở mức Thấp canvas vẽ 390×844 thay vì 780×1688, ở mức Vừa 585×1266. Mức Vừa và Rất thấp chưa đo số lệnh vẽ. Chưa đo FPS trên iPhone.

## Âm lượng

- Store `useVolumes` ([volume.ts](../../src/audio/volume.ts)) lưu `{ music, sfx }` dạng JSON ở khóa `masoibipbom:volume`. Giá trị hỏng hoặc thiếu thì lấy 100%.
- Engine ([audio-engine.ts](../../src/audio/audio-engine.ts)) có hai `GainNode` tổng: bus Nhạc (hai deck nhạc nền và tiếng video cutscene) và bus SFX (tiếng bấm, âm báo chat). Thanh trượt đổi độ lớn của bus theo đường cong bình phương (`volumeGain`), nên 50% nghe nhỏ đi rõ chứ không gần như 100%. Mức nhạc theo màn, việc nhỏ nhạc khi chiếu cutscene và fade giữ nguyên, chỉ nhân thêm với bus.
- Nút loa vẫn là công tắc tổng: tắt loa thì không có tiếng nào, dù thanh trượt ở mức nào.

## Lỗi

- `localStorage` bị chặn (chế độ riêng tư): đọc ra mặc định (Cao, 100%), lưu thì bỏ qua, không báo lỗi.
- File font tiếng Việt không tải được (mất mạng, server dev đã tắt): chữ có hai dấu chồng như "ấ" bị tách dấu sắc ra cạnh chữ ("Châ´t"), còn chữ một dấu như "ạ" trông vẫn bình thường. Nguyên nhân: font Philosopher chia hai file latin và tiếng Việt, mỗi file chỉ tải khi trang có chữ thuộc file đó. Bảng cài đặt là chỗ đầu tiên dùng Philosopher có dấu, nên nếu không tải được thì lỗi hiện ở đây. Tái hiện ngày 2026-12-17 bằng `FontFace` trỏ tới file không tồn tại. Mã và font không sai (file font có đủ U+1EA5). Từ 2026-12-17 hai file Philosopher tiếng Việt được tải sẵn khi mở game (xem [stone-ui.md](stone-ui.md#font-chữ)), nên lỗi chỉ còn khi chính lần tải đầu thất bại.
- Khung sắt (`::before` của `Panel`) trong bảng đặt `inset: 0` thay vì `-1px` như các khung khác: khung bảng là vùng cuộn, khung sắt nhô 1px làm nội dung tràn 1px cả hai chiều, nên trên máy có thanh cuộn cổ điển thì hiện thanh cuộn dọc và ngang dù nội dung vừa. Bảng Chọn vai và thư viện vai cũng dùng `Panel` trong vùng cuộn, chưa kiểm tra có bị như vậy không.

## Kiểm thử

- Vitest: [graphics-quality.test.ts](../../src/scene/graphics-quality.test.ts), [flowers.test.ts](../../src/scene/flowers.test.ts) (mật độ hoa), [volume.test.ts](../../src/audio/volume.test.ts).
- Trình duyệt (2026-12-17): mở bảng ở màn hình chính, kéo và bấm phím trên thanh Nhạc (giá trị lưu đúng), kéo thanh đồ họa qua Rất thấp, Vừa, Cao (giá trị lưu đúng, độ nét canvas đổi ngay, cảnh Rất thấp vẫn vẽ đủ), đóng bằng Escape; thư viện vai có nút cài đặt cạnh nút loa. Không có lỗi console.
- Trình duyệt (2026-12-18, bản build qua `vite preview`, Chromium khổ 390×844, `devicePixelRatio` 2): xóa khóa `masoibipbom:graphics` thì bảng hiện Cực cao; thanh 5 nấc vừa khung, tên nấc không chồng nhau; phím mũi tên, Home, End lưu đúng `high`, `low`, `very_low`, `ultra`; thẻ vai 3D ở Cực cao vẽ 540×928 cho khung 270×464 (bị giới hạn bởi `devicePixelRatio` 2 của trình duyệt, nên chưa thấy `dpr` 3). Không có lỗi console.
- Trình duyệt (2026-12-18, phòng chờ với BE chạy local, cùng khổ và `devicePixelRatio`): bọc các hàm của context WebGL2 rồi đổi từ Cao lên Cực cao trong bảng cài đặt. Kết quả: `EffectComposer` tạo renderbuffer 4 mẫu cỡ 780×1688; bản đồ bóng nắng/trăng tạo lại cỡ 2048×2048; số instance của bụi cỏ tăng từ 165 lên 324 và của hoa từ 338 lên 694, khớp số tính lại từ `groundScatter` và `flowerPatches` sau khi lọc đường và sông. Cảnh vẽ bình thường, không có lỗi console mới.
- Trình duyệt (2026-12-19, dev server, khổ 390×844): xóa khóa `masoibipbom:graphics`, tải lại, mở Cài đặt thì thanh đồ họa ở nấc Cao.
- Chưa thử: trong ván, nghe thử âm lượng bằng tai, iPhone thật (FPS và độ nóng máy ở mức Cực cao).

## Giới hạn

- Không tự hạ đồ họa khi máy giật; người chơi phải tự kéo xuống. Mặc định là Cao từ ngày 2026-12-19 (trước đó một ngày là Cực cao).
- Mức Cực cao chưa đo FPS hay nhiệt độ máy trên iPhone thật.
- Âm lượng tiếng cutscene không tách riêng khỏi nhạc nền.
- Safari iOS có thể vẽ thanh trượt khác Chromium; chưa xem trên iPhone. Ngoài phòng, thanh trượt dùng kiểu gothic bạc với nút kéo hình thoi, xem [main-menu.md](main-menu.md#khung-bảng-ngoài-phòng); trong phòng vẫn màu hổ phách.
