# Ảnh bìa và chặn màn hình ngang

Anh trai yêu cầu và duyệt plan ngày 2026-12-15.

## Ảnh bìa

Tên game nằm ở nửa dưới, ngay trên dòng "Chạm để vào làng", để không che mặt Sói trong ảnh (đổi ngày 2026-12-16; trước đó ở trên cùng). Dùng `GameTitle`, xem [stone-ui.md](stone-ui.md#tên-game).

Bìa kín màn hiện khi mở game: ảnh `public/cover.webp`, tên game (ảnh riêng) và dòng "Chạm để vào làng". Cả hai đều không nằm trong ảnh bìa.

`public/cover.webp` là **WebP động lặp vô hạn** (720×1280, 43 khung, 12,5 khung/giây, 2,9 MB), làm từ video 4 giây anh trai tạo. Đang chạy thử, anh trai chưa chốt bìa động hay bìa tĩnh. Nguồn ảnh, bản tĩnh và prompt: [cover-prompt.md](../cover-prompt.md).

- Dùng thẻ `<img>` nên lặp và tự chạy mà không cần mã phát video. Không có tiếng.
- Hai dải tối ở trên và dưới (`.cover::after`) giữ cho tên game và dòng chữ đọc được trên ảnh sáng.
- Khi ảnh thiếu hoặc lỗi, bìa hiện nền đêm và `logo.png`, vẫn chạm vào được. Ảnh đang tải thì hiện nền đêm và chữ.

### Khi nào hiện

`shouldShowCover(pathname, storage)` trong [cover.ts](../../src/cover/cover.ts):

- Một lần cho mỗi lần mở game, kể cả vào bằng QR (`/join/:code`). Sau khi chạm, cờ `masoibipbom:cover-seen` được ghi vào `sessionStorage`, nên tải lại trang trong cùng tab thì không hiện nữa; mở tab mới thì hiện lại.
- Mở thẳng `/room/:code` thì không hiện, để người đang chơi không mất giờ của pha.
- `sessionStorage` bị chặn thì vẫn hiện và vẫn vào được, nhưng tải lại trang sẽ hiện lại.

### Luồng

1. `App.tsx` (`Game`) giữ trạng thái `open` → `closing` → `gone`. Khi còn `open` thì chưa gắn route nào, nên màn nhập tên chưa tra phòng và bàn phím không nhảy vào ô nhập phía sau. Cảnh làng 3D vẫn tải phía sau.
2. Chạm bất kỳ đâu trên bìa: ghi cờ đã xem, **bật tiếng**, thử khóa màn hình dọc, rồi gắn route.
3. [CoverScreen.tsx](../../src/cover/CoverScreen.tsx) mờ dần bằng CSS transition trong 0,6 giây (`COVER_FADE_MS`) rồi gỡ theo `setTimeout`. Không dùng GSAP ở đây: GSAP chỉ tính tối đa 33ms mỗi khung khi máy giật, nên bìa từng mờ hơn 10 giây trong trình duyệt vẽ chậm. Lúc đang mờ thì không nhận chạm.

Trước đây tiếng mặc định tắt. Giờ cú chạm bìa bật tiếng luôn vì trình duyệt chỉ cho phát tiếng sau thao tác của người dùng; ai không muốn thì bấm nút loa. Không qua bìa (tải lại trang, mở thẳng phòng) thì tiếng vẫn tắt như cũ.

`index.html` có `<link rel="preload">` cho ảnh bìa. Thẻ này chạy ở mọi đường dẫn, nên mở thẳng phòng cũng tải ảnh bìa một lần dù không hiện.

Màn hình rộng hơn tỉ lệ 3:4 thì ảnh hiện trọn (`contain`) trên nền đêm; điện thoại dọc thì phủ kín (`cover`).

## Chặn màn hình ngang

Safari trên iPhone không hỗ trợ `screen.orientation.lock` ([caniuse](https://caniuse.com/mdn-api_screenorientation_lock), [WebKit bug 257695](https://bugs.webkit.org/show_bug.cgi?id=257695)), nên app không khóa được hướng thật mà che màn và nhắc người chơi (anh trai chốt).

- [RotateNotice.tsx](../../src/app/RotateNotice.tsx) đặt trong `App.tsx`, `z-index` 100, che cả bìa và cutscene. Hiện mascot `rotate` (sói dựng gương, xem [mascot-prompt.md](../mascot-prompt.md)) và câu "Cầm dọc máy để chơi tiếp". Áp dụng cho toàn app.
- App phía sau không bị gỡ: kết nối, đồng hồ, video và tiếng vẫn chạy. Xoay dọc lại là chơi tiếp.
- Chỉ chặn điện thoại (`isSidewaysPhone` trong [orientation.ts](../../src/app/orientation.ts)): đang nằm ngang, con trỏ chính là cảm ứng và cạnh ngắn màn hình dưới 600px (`PHONE_MAX_SHORT_SIDE`, Claude chọn). Máy tính và máy tính bảng không bị chặn.
- Hướng lấy từ `screen.orientation.type`, không lấy từ kích thước khung nhìn, để bàn phím ảo làm khung thấp đi không bị hiểu nhầm là nằm ngang. Không có API này thì dùng media query `orientation`.
- `tryLockPortrait` gọi `screen.orientation.lock('portrait')` khi chạm bìa, ở trình duyệt có hàm này. Chrome thường chỉ cho khóa khi toàn màn hình, nên lệnh có thể bị từ chối; khi đó bỏ qua và dùng lớp phủ.

Không dùng message WebSocket nào.

## Kiểm thử

- `src/cover/cover.test.ts`: hiện lần đầu, thôi sau khi chạm, bỏ qua `/room/`, `sessionStorage` bị chặn.
- `src/app/orientation.test.ts`: chỉ chặn điện thoại nằm ngang; khóa được, bị từ chối, không có `lock`.
- Đã xem trong trình duyệt ngày 2026-12-15 ở khổ 390×844 và 740×360 giả lập điện thoại: bìa không ảnh, bìa động, bìa tĩnh, chạm vào từ `/join/:code` và `/`, tải lại không hiện lại, xoay ngang rồi xoay dọc.
- **Chưa thử trên iPhone và Android thật:** bìa động có lặp mượt không, xoay máy, phát nhạc sau khi chạm bìa, khóa hướng trên Android.
