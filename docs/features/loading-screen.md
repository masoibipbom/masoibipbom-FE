# Màn hình tải asset khi vào phòng

## Mục đích

Tải trước model 3D, ảnh thẻ vai, font và video cutscene khi người chơi mở trang phòng, để vào phòng rồi thì cảnh làng, thẻ vai và video hiện ngay, không phải chờ giữa ván. Anh trai yêu cầu ngày 2026-12-14 và chốt ba điểm:

- **Video:** mỗi video chỉ cần tải tới lúc trình duyệt báo phát được liền mạch (`canplaythrough`). Phần còn lại tải tiếp ở nền. Không chờ tải trọn khoảng 40,6 MB video.
- **Bỏ qua:** có thanh tiến độ. File lỗi vẫn tính là xong để màn tải không kẹt. Sau 10 giây hiện nút **Vào luôn**, phần còn lại tải tiếp ở nền.
- **Lúc hiện:** mỗi lần mở trang phòng, gồm cả lần đầu vào `/room/<mã>` và khi tải lại trang. Trong cùng một lần mở trang, vào phòng khác sau đó không tải lại, vì asset đã có sẵn.

## Màn hình và luồng

- [RoomScreen.tsx](../../src/screens/room/RoomScreen.tsx) gọi `roomPreload.start(roomAssets(), browserLoaders)` khi mở. Lời gọi này chỉ chạy một lần mỗi lần tải trang. Kết nối WebSocket vẫn chạy song song.
- [LoadingScreen.tsx](../../src/screens/room/LoadingScreen.tsx) thay cho dòng "Đang vào phòng…" cũ và hiện khi asset chưa xong (chưa bấm Vào luôn) hoặc chưa nhận `state` đầu tiên.
  - Bố cục: trăng lưỡi liềm sáng nhấp nháy, tiêu đề "Làng đang lên đèn", thanh tiến độ màu hổ phách trong rãnh viền gỗ (`role="progressbar"`).
  - Dòng trạng thái: "Đang tải hình ảnh, âm thanh và video _x_/_y_". Khi asset đã xong mà chưa có `state`, dòng này đổi thành "Đang vào phòng _mã_…".
  - Sau `SKIP_AFTER_MS` (10 giây), nếu asset chưa xong, hiện câu "Mạng chậm? Vào trước, phần còn lại tải tiếp ở nền." cùng nút **Vào luôn**.
  - Bật giảm chuyển động thì trăng không nhấp nháy và thanh tiến độ không chạy mượt.
- Cảnh làng 3D gắn khi đường dẫn là `/room/` (từ ngày 2026-12-18, trước đó gắn sẵn từ trang chủ), nên mở trang phòng mới bắt đầu tải chunk three.js; lúc chunk chưa về thì sau màn tải là nền trống. Cảnh hiện phía sau màn tải. Trong lúc màn tải hiện, camera ở góc toàn cảnh xoay chậm quanh làng và ánh sáng chạy chu kỳ sáng, chiều, tối, khuya; tải xong hoặc bấm Vào luôn thì camera lướt về góc thường trong 2,5 giây. Chi tiết: [village-scene.md](village-scene.md#camera).

## Danh sách asset

[src/loading/assets.ts](../../src/loading/assets.ts) `roomAssets()` gồm 85 mục (54 mục trước ngày 2026-12-15, thêm 13 model Mini Forest và texture của bộ đó, rồi ảnh thẻ và video của Gã hề, rồi ảnh thẻ của Kẻ phản bội, Người nuôi gấu và Già làng; ngày 2026-12-16 thêm 5 texture giao diện, bỏ `panel-border.png`, rồi thêm ảnh thẻ và video của Thợ săn người, rồi ảnh thẻ của Thám tử; ngày 2026-12-17 thêm ảnh thẻ của Sói Đầu Đàn và Sói Pháp Sư, rồi ảnh thẻ và video của Mục Sư):

| Loại                                                                             | Số lượng | Cách tải                                            |
| -------------------------------------------------------------------------------- | -------- | --------------------------------------------------- |
| Bốn font của game (5 kiểu), có chữ tiếng Việt                                    | 1        | `document.fonts.load`                               |
| Model làng `public/models/town/*.glb` (`VILLAGE_MODELS`)                         | 15       | `fetch` rồi đọc hết thân                            |
| Model rừng `public/models/forest/*.glb` (`FOREST_MODELS`)                        | 12       | như trên                                            |
| Model nhân vật `public/models/characters/*.glb` (`CHARACTER_MODELS`)             | 13       | như trên                                            |
| Texture `colormap.png` của ba bộ model, `ui/divider.png` và 5 texture khung, nút | 9        | như trên                                            |
| Ảnh thẻ `public/cards/*.webp` (`CARD_FACES`: mặt sau + 19 vai)                   | 20       | như trên                                            |
| Video `public/cutscenes/*.mp4` (`CUTSCENE_IDS`)                                  | 16       | thẻ `<video>` ẩn, chờ `canplaythrough` hoặc `error` |

- `fetch` chỉ làm nóng bộ nhớ đệm HTTP. Lúc cảnh 3D hay thẻ cần thì file được lấy lại từ bộ nhớ đệm, hoặc chỉ hỏi lại server và nhận 304.
- Thêm model, ảnh hay video mới thì thêm vào danh sách gốc tương ứng (`VILLAGE_MODELS`, `FOREST_MODELS`, `CHARACTER_MODELS`, `ROLE_NAMES`, `CUTSCENE_IDS`); `roomAssets()` tự lấy theo.

## Thứ tự tải

[src/loading/preload.ts](../../src/loading/preload.ts) `preloadAssets(assets, loaders, onProgress, videoConcurrency)`:

1. Font và mọi file tải song song.
2. Xong đợt đó mới tới video, mỗi lúc tối đa `VIDEO_CONCURRENCY` = 2 video (Claude chọn). Mục đích là để video không giành băng thông với model, và mỗi video nhanh tới mốc phát được.
3. Mỗi mục xong (kể cả lỗi) thì tăng `done`. Hàm không bao giờ báo lỗi ra ngoài.

[src/loading/browser-loaders.ts](../../src/loading/browser-loaders.ts) giữ 12 thẻ `<video muted playsinline preload="auto">` trong một `div` ẩn gắn vào `body` suốt thời gian trang mở, nên video tiếp tục tải ở nền sau khi vào phòng. Các thẻ này thay cho 12 thẻ tải trước cũ trong `CutsceneStage`, đã bỏ để tránh tải trùng.

[src/loading/preload-store.ts](../../src/loading/preload-store.ts) là store zustand `{started, finished, done, total}` cùng hook `useRoomPreload(select)`.

## Message WebSocket

Không dùng message mới. Kết nối phòng vẫn theo [room-connection.md](room-connection.md); màn tải chỉ chờ `state` đầu tiên như dòng "Đang vào phòng…" cũ.

## Lỗi và rớt mạng

- File thiếu hoặc lỗi mạng: tính là xong, không báo cho người chơi. Ảnh thẻ thiếu thì thẻ tự vẽ kiểu cũ; video lỗi thì `CutsceneStage` bỏ qua như trước.
- Mất mạng giữa lúc tải: các mục đang tải sẽ lỗi và được tính là xong. Video có thể dừng trước mốc phát được; khi đó nút Vào luôn là lối ra.
- Phiên phòng kết thúc (phòng không còn, bị kick…) thì `EndNotice` hiện như cũ, không qua màn tải.

## Kiểm thử

- `src/loading/preload.test.ts`: file lỗi vẫn được đếm; video chỉ bắt đầu sau khi file xong và không quá giới hạn song song; `progressRatio`.
- `src/loading/assets.test.ts`: danh sách có font, đủ video, đủ mặt thẻ, model; không có URL trùng.
- Trình duyệt trong app Claude, ngày 2026-12-14, khổ 800×600, BE và dev server chạy trên máy:
  - Tạo phòng mới: màn tải chạy từ 0/54 tới 54/54 trong khoảng 1,2 giây rồi vào phòng chờ. 12 video ẩn đều đạt `readyState` 4.
  - Giả lập mạng chậm bằng cách chặn sự kiện `canplaythrough`: thanh tiến độ dừng ở 42/54; sau 10 giây hiện câu gợi ý và nút Vào luôn; bấm nút thì vào phòng chờ ngay.
  - Không có lỗi console mới.

## Giới hạn

- **Chưa thử trên iPhone thật.** Safari iOS có thể bỏ qua `preload="auto"` và không bắn `canplaythrough` cho video chưa phát. Khi đó thanh tiến độ sẽ dừng ở mục video và người chơi phải chờ 10 giây để bấm Vào luôn. Nếu xảy ra thì cần đổi điều kiện xong của video (ví dụ `loadeddata`); hỏi anh trai trước khi đổi.
- Chưa đo trên mạng 4G thật. Từ 2026-12-17 cả 16 video dưới 4 MB (tổng khoảng 40,6 MB), nhưng tải nền vẫn tốn dữ liệu di động.
- Tiến độ đếm theo số mục, không theo dung lượng: một video 3 MB và một model 50 KB cùng nặng một nấc.
