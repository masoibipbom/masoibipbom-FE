# Màn hình tải

Game có hai màn tải, cùng một khung chung [TipLoading.tsx](../../src/loading/TipLoading.tsx): thanh tiến độ bạc kiểu gothic và dòng trạng thái ở nửa dưới màn hình. Màn vào phòng đặt chúng trong bảng đen `night-panel.webp`; màn mở game không có bảng. Anh trai yêu cầu ngày 2026-12-18 và duyệt bố cục cùng ngày.

| Màn       | Lúc hiện                                  | Nền                                        | Mẹo                | Nhạc                                                                                          |
| --------- | ----------------------------------------- | ------------------------------------------ | ------------------ | --------------------------------------------------------------------------------------------- |
| Mở game   | Sau khi chạm bìa, trước menu chính        | Nền đêm dùng chung (`NightBackdrop`)       | Không có           | `loading.mp3`                                                                                 |
| Vào phòng | Khi mở trang phòng, tới lúc vào phòng chờ | 4 ảnh `loading-room-1..4.webp` phủ kín màn | Có, đổi mỗi 4 giây | `loading.mp3` (anh trai đổi từ `menu.mp3` ngày 2026-12-18), vào phòng chờ thì sang `room.mp3` |

Lúc đầu màn mở game cũng có mẹo và bảng đen; anh trai bỏ cả hai cùng ngày, chỉ giữ thanh tải và dòng trạng thái.

## Màn tải khi mở game

- [App.tsx](../../src/App.tsx) đi theo các bước trong [start-flow.ts](../../src/cover/start-flow.ts): `cover` → `closing` (bìa mờ dần, màn tải đã nằm bên dưới) → `loading` → `leaving` (màn tải mờ dần trong `START_FADE_MS` = 1 giây, chưa có menu bên dưới) → `gone` (lúc này mới gắn menu; [MenuReveal.tsx](../../src/cover/MenuReveal.tsx) cho cả menu hiện dần trong `MENU_REVEAL_MS` = 1 giây, cùng lúc với hiệu ứng trượt 0,28 giây sẵn có của trang). Anh trai chốt thứ tự này ngày 2026-12-18: thanh tải mờ hết rồi menu mới hiện, mỗi bước 1 giây. Bật giảm chuyển động thì menu hiện ngay. Mở thẳng `/room/<mã>` thì bỏ qua cả bìa lẫn màn tải, như bìa trước đây.
- [StartLoading.tsx](../../src/loading/StartLoading.tsx) gọi `startPreload.start(startAssets(), browserLoaders)` khi hiện. `startAssets()` gồm font và 6 ảnh: `intro-title.webp`, `ui/night-backdrop.webp`, `ui/night-panel.webp`, `ui/room-panel.webp`, `ui/menu-button.webp`, `ui/icon-button.webp` (khoảng 0,5 MB).
  - Danh sách anh trai duyệt có thêm `cover.webp`, nhưng không mã nào còn dùng file đó nên Claude không đưa vào.
- Màn hiện ít nhất `START_MIN_MS` = 4 giây (anh trai chọn, để màn không chớp lên rồi tắt) và tới khi tải xong. Thanh bạc lấy số nhỏ hơn giữa tiến độ tải và thời gian đã qua trên 4 giây (`timedPercent`), nên chạy đều và đầy đúng lúc vào menu, không đứng ở 100% chờ (anh trai chọn ngày 2026-12-18 sau khi thấy thanh đầy rồi vẫn chờ vài giây). Dòng trạng thái: "Đang tải hình ảnh và phông chữ…" (không đếm _x_/_y_, vì số đếm đầy trước thanh), đầy thì "Làng đã sẵn sàng".
- Sau 10 giây mà chưa xong thì hiện nút **Vào luôn** như màn vào phòng. Đây là Claude thêm để mạng treo không kẹt người chơi ở màn này; anh trai chưa duyệt riêng điểm này.

## Màn tải khi vào phòng: mục đích

Tải trước model 3D, ảnh thẻ vai, font và video cutscene khi người chơi mở trang phòng, để vào phòng rồi thì cảnh làng, thẻ vai và video hiện ngay, không phải chờ giữa ván. Anh trai yêu cầu ngày 2026-12-14 và chốt ba điểm:

- **Video:** mỗi video chỉ cần tải tới lúc trình duyệt báo phát được liền mạch (`canplaythrough`). Phần còn lại tải tiếp ở nền. Không chờ tải trọn khoảng 40,6 MB video.
- **Bỏ qua:** có thanh tiến độ. File lỗi vẫn tính là xong để màn tải không kẹt. Sau 10 giây hiện nút **Vào luôn**, phần còn lại tải tiếp ở nền.
- **Lúc hiện:** mỗi lần mở trang phòng, gồm cả lần đầu vào `/room/<mã>` và khi tải lại trang. Trong cùng một lần mở trang, vào phòng khác sau đó không tải lại, vì asset đã có sẵn.

## Màn hình và luồng

- [RoomScreen.tsx](../../src/screens/room/RoomScreen.tsx) gọi `roomPreload.start(roomAssets(), browserLoaders)` khi mở. Lời gọi này chỉ chạy một lần mỗi lần tải trang. Kết nối WebSocket vẫn chạy song song.
- [LoadingScreen.tsx](../../src/screens/room/LoadingScreen.tsx) thay cho dòng "Đang vào phòng…" cũ và hiện khi asset chưa xong (chưa bấm Vào luôn) hoặc chưa nhận `state` đầu tiên.
  - Bố cục (từ 2026-12-18): 4 ảnh `public/ui/loading-room-1..4.webp` phủ kín màn (`object-fit: cover`, canh mép trên), đổi mỗi 4 giây. Từ ngày 2026-12-18, mỗi ảnh (cả ảnh đầu) được "vẽ" lên bằng nét cọ mực thay cho mờ chéo, xem mục Hiệu ứng nét cọ mực bên dưới. Bảng đen ở nửa dưới có chữ "Mẹo", một câu mẹo, thanh tiến độ bạc (`role="progressbar"`) và dòng trạng thái. Bỏ trăng lưỡi liềm, tiêu đề "Làng đang lên đèn" và khung gỗ cũ (anh trai chọn). Nguồn ảnh: [room-loading-prompt.md](../room-loading-prompt.md).
  - Mẹo đổi cùng lúc với ảnh, lấy từ cả bộ mẹo, bắt đầu ở một câu ngẫu nhiên.
  - Dòng trạng thái: "Đang tải hình ảnh, âm thanh và video _x_/_y_". Khi asset đã xong mà chưa có `state`, dòng này đổi thành "Đang vào phòng _mã_…".
  - Sau `SKIP_AFTER_MS` (10 giây), nếu asset chưa xong, hiện câu "Mạng chậm? Vào trước, phần còn lại tải tiếp ở nền." cùng nút **Vào luôn**.
  - Tải xong và có `state` thì phòng chờ hiện bên dưới, màn tải mờ dần trong 0,6 giây để lộ làng. `RoomScreen` giữ màn tải ở cùng một chỗ trong cây React suốt lúc này, nên ảnh và mẹo không nhảy về đầu khi bắt đầu mờ. Nếu `state` mất rồi có lại (kết nối lại từ đầu), màn tải hiện lại.
  - Từ lúc bấm Tạo phòng hay Vào phòng, nền đêm giữ nguyên tới khi trang phòng gắn xong, rồi làng 3D mới gắn bên dưới màn tải (đo từng khung hình ngày 2026-12-18: không có khung hình nào vừa có bảng Tạo phòng vừa mất nền đêm hay có làng).
  - Lúc đang hiện (chưa mờ), màn tải đặt `data-backdrop="night"` lên `<html>` qua `useNightTheme`, để nút Vào luôn và nút cài đặt theo kiểu nền đêm.
  - Bật giảm chuyển động thì không vẽ nét cọ; ảnh, mẹo và thanh tiến độ đổi ngay, không chạy mượt.
- Cảnh làng 3D gắn khi đường dẫn là `/room/` (từ ngày 2026-12-18, trước đó gắn sẵn từ trang chủ), nên mở trang phòng mới bắt đầu tải chunk three.js. Ảnh nền che kín cảnh trong lúc tải. Trong lúc màn tải hiện, camera ở góc toàn cảnh xoay chậm quanh làng và ánh sáng chạy chu kỳ sáng, chiều, tối, khuya; tải xong hoặc bấm Vào luôn thì camera lướt về góc thường trong 2,5 giây. Chi tiết: [village-scene.md](village-scene.md#camera).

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
4. **Chậm 20% ở cả hai màn tải** (anh trai yêu cầu ngày 2026-12-18: trước cho màn vào phòng, chọn "tải thật chậm" chứ không chỉ làm thanh chạy chậm; rồi cho cả màn mở game cùng mức): `roomPreload` và `startPreload` cùng dùng `LOAD_SPEED` = 0,8. Mỗi mục tải xong thì luồng tải đó nghỉ thêm `restAfter(thời gian tải, 0,8)` = 25% thời gian vừa tải, rồi mới tính là xong và lấy mục tiếp. Tốc độ trung bình còn 1/1,25 = 80% dù mạng nhanh hay chậm. Cách này do Claude chọn. Nó giảm tốc độ trung bình chứ không giới hạn băng thông tức thời: font và file của đợt đầu vẫn bắt đầu tải cùng lúc như cũ, chỉ có video (tối đa 2 luồng, chiếm phần lớn dung lượng) thật sự giãn ra. Ở màn mở game, tải trên mạng nhanh vẫn xong trước mốc 4 giây, nên chậm 20% chỉ thấy khi mạng chậm.

[src/loading/browser-loaders.ts](../../src/loading/browser-loaders.ts) giữ 12 thẻ `<video muted playsinline preload="auto">` trong một `div` ẩn gắn vào `body` suốt thời gian trang mở, nên video tiếp tục tải ở nền sau khi vào phòng. Các thẻ này thay cho 12 thẻ tải trước cũ trong `CutsceneStage`, đã bỏ để tránh tải trùng.

[src/loading/preload-store.ts](../../src/loading/preload-store.ts) là store zustand `{started, finished, done, total}` cùng hook `useRoomPreload(select)`; `startPreload`/`useStartPreload` là store riêng cho màn mở game.

## Hiệu ứng nét cọ mực

Anh trai yêu cầu ngày 2026-12-18: màn tải vào phòng chuyển ảnh như có người vẽ ảnh lên. Anh trai chọn: nét cọ quét lần lượt, chạy cả lúc vào và mỗi lần đổi ảnh (lúc vào phòng chờ vẫn mờ ra như cũ), mỗi lần khoảng 1,5 giây, nét cọ do Claude tạo bằng mã.

- [ink.ts](../../src/loading/ink.ts) tính nét: `brushStrokes(seed, width, height)` cho 6 nét chéo dốc (57–72°), xếp lần lượt từ góc trên phải sang dưới trái, mỗi nét đi hết bề dài màn và lượn nhẹ. Nét sau bắt đầu khi nét trước còn khoảng 20% quãng (`start`, `end`), nét cuối xong đúng 1,5 giây (`INK_DRAW_MS`). Mỗi nét có 44 sợi lông: sợi giữa (70% bề rộng, `CORE_SHARE`) to và đi hết nét để phủ kín; sợi mép nhỏ, dừng sớm ngẫu nhiên. Đầu nét nhỏ rồi mở rộng như cọ chạm giấy (`tipScale`).
- Nét chéo dốc thay vì nằm ngang vì phần hình của cả 4 ảnh nằm ở nửa trên: nét ngang sẽ vẽ xong phần có hình trong khoảng 0,5 giây rồi sơn đen lên đen; nét dốc nào cũng đi qua nửa trên nên suốt 1,5 giây đều thấy đang vẽ.
- [InkReveal.tsx](../../src/loading/InkReveal.tsx) vẽ bằng `canvas` 2D (tỉ lệ điểm ảnh tối đa 2): mỗi khung hình vẽ thêm đoạn mới của các sợi lông lên một canvas mặt nạ (mỗi sợi là đường liền đầu tròn; độ lệch và độ dày trôi dần ngẫu nhiên; sợi mép có đoạn khô ngắt quãng), rồi cắt ảnh mới theo mặt nạ (`source-in`) lên canvas chính, đè lên ảnh trước. Xong thì gọi `onDone`; `TipLoading` hiện ảnh đó bằng thẻ `img` và gỡ canvas trong cùng một lần vẽ, nên không có chớp. Dùng canvas chứ không dùng mặt nạ SVG vì WebKit hay không vẽ lại mặt nạ SVG khi nội dung bên trong chuyển động.
- Trước khi vẽ, ảnh được giải mã lại (`decode()`); ảnh lỗi thì bỏ qua hiệu ứng. Giải mã mất vài trăm mili giây ở lần đầu.
- Test `ink.test.ts`: phần lõi các nét phủ kín màn 390×844, 430×932 và 844×390 với 40 seed; các nét nối tiếp, nét cuối xong đúng lúc; `strokeProgress`, `pathLength`, `pointAt`, `tipScale`, `coverRect`.

## Mẹo

[src/loading/tips.ts](../../src/loading/tips.ts) `LOADING_TIPS`, 8 câu Claude soạn theo `../masoibipbom-BE/docs/game-rules.md`, anh trai duyệt ngày 2026-12-18. Sửa luật ở BE thì phải xem lại các câu này. Chỉ màn vào phòng dùng.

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
- `src/loading/tips.test.ts`: 8 mẹo không rỗng, không trùng; đổi mỗi 4 giây; `cycled` quay vòng. `src/cover/start-flow.test.ts`: thứ tự bìa → màn tải → menu, lớp nào hiện ở bước nào, bỏ qua tín hiệu đến sai lúc. `assets.test.ts` thêm `startAssets` và `ROOM_LOADING_IMAGES`.
- Trình duyệt trong app Claude, ngày 2026-12-18, khổ 390×844, BE và dev server chạy trên máy:
  - Chạm bìa: màn tải mở game hiện trên nền đêm, không bảng, chỉ có thanh bạc và "Làng đã sẵn sàng". Đo bằng script: thanh lên 20, 30, … 100% mỗi 0,4 giây, tới 100% thì đổi chữ rồi mờ sang menu, không đứng chờ.
  - Thứ tự mờ (đo opacity mỗi 150 ms): màn tải từ 1,00 về 0,04 trong khoảng 0,9 giây, gỡ đi rồi menu hiện từ 0,17 lên 0,90 trong khoảng 0,6 giây tiếp theo. Sau đó mở bảng Tạo phòng vẫn nổi đúng trên menu.
  - Chưa đo trong trình duyệt thời gian tải phòng sau khi thêm chậm 20%; mới kiểm bằng test `preload.test.ts` (đồng hồ giả: tải 400 ms nghỉ 100 ms, tải 2000 ms nghỉ 500 ms).
  - Tạo phòng: ảnh 1 (sói) phủ kín, bảng đen có mẹo, thanh bạc chạy tới 71/86; không còn khung gỗ. Vào phòng chờ thì màn tải mờ ra làng.
  - Nét cọ mực (ngày 2026-12-18, dev server, 390×844): tạo phòng thì ảnh sói được vẽ lên nền đen bằng các nét chéo; chụp canvas giữa chừng thấy mép nét là các vệt sợi cọ khô so le. Gắn riêng `InkReveal` vào trang thử, đếm điểm phủ mỗi khoảng 120 ms: tăng dần từ 4% tới 100% màn và xong ở 1 517 ms. Khung trình duyệt của Claude bị ẩn lúc đo nên không chụp được từng khung đúng nhịp; chưa thấy lần đổi ảnh thứ hai trong phòng thật vì tải trên máy xong trong khoảng 3 giây.

## Giới hạn

- Nét cọ mực chưa thử trên iPhone thật: canvas toàn màn ở tỉ lệ 2 vẽ lại mỗi khung hình trong 1,5 giây, cần xem có giật trên iPhone 12 Pro không.

- Màn mở game luôn giữ người chơi ít nhất 4 giây sau khi chạm bìa, kể cả khi đã tải xong; thanh bạc vì vậy phản ánh cả thời gian chờ, không chỉ tiến độ tải thật.
- Ảnh 3 rộng tỉ lệ khác ba ảnh kia (830×1798 so với 830×1896); `object-fit: cover` cắt mép nên không lộ viền, nhưng độ cắt mỗi ảnh hơi khác nhau.

- **Chưa thử trên iPhone thật.** Safari iOS có thể bỏ qua `preload="auto"` và không bắn `canplaythrough` cho video chưa phát. Khi đó thanh tiến độ sẽ dừng ở mục video và người chơi phải chờ 10 giây để bấm Vào luôn. Nếu xảy ra thì cần đổi điều kiện xong của video (ví dụ `loadeddata`); hỏi anh trai trước khi đổi.
- Chưa đo trên mạng 4G thật. Từ 2026-12-17 cả 16 video dưới 4 MB (tổng khoảng 40,6 MB), nhưng tải nền vẫn tốn dữ liệu di động.
- Tiến độ đếm theo số mục, không theo dung lượng: một video 3 MB và một model 50 KB cùng nặng một nấc.
