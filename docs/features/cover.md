# Ảnh bìa và chặn màn hình ngang

Anh trai yêu cầu và duyệt plan ngày 2026-12-15.

## Màn intro

Từ ngày 2026-12-18, bìa là **màn intro nền đen có hạt bay**. Anh trai muốn không khí giống màn tiêu đề của _Clair Obscur: Expedition 33_, nhưng chỉ mượn không khí, không chép logo hay hình của game đó. Các lựa chọn anh trai đã chốt:

- **Nền và hạt bay:** bìa trong suốt, nằm trên nền đêm dùng chung (`NightBackdrop`: nền đen, khói, hạt đỏ bên trái và trắng bên phải). Nền này cũng là nền của menu chính, màn nhập tên và thư viện vai trò, xem [main-menu.md](main-menu.md#nền-đêm-dùng-chung).
- **Hiện dần từ màn đen:** khói và hạt hiện trước. Tên game hiện dần kèm bớt nhòe từ giây 0,7 tới 2,5. Dòng "Chạm để vào làng" màu vàng `--color-sunrise` (anh trai chọn ngày 2026-12-18, trước là trắng trăng) có quầng hổ phách mờ, hiện lúc 2,3 giây rồi nhấp nháy. Chạm sớm vẫn vào được ngay vì nút phủ cả màn từ đầu.
- **Tên game:** logo chữ vàng cổ `public/intro-title.webp`, anh trai tạo theo [intro-logo-prompt.md](../intro-logo-prompt.md). Bìa và menu chính dùng chung khung `TitleStage` nên logo nằm đúng một chỗ ở cả hai màn. Dòng "Chạm để vào làng" nằm ở vùng menu sẽ hiện ra.
- **Chạm để hiện menu tại chỗ** (anh trai chốt ngày 2026-12-18): chạm thì bìa mờ đi trong 0,6 giây, menu chính gắn ngay phía dưới với cùng nền và cùng logo, các mục menu hiện dần. Logo và hạt bay không nhảy, nên trông như menu hiện ra trên cùng một màn. Vào bằng QR (`/join/:code`) thì sau bìa là màn nhập tên.

### Logo intro

- **File:** `public/intro-title.webp`, 900×736, 180 KB, có kênh trong suốt. Bản gốc là `scripts/logo/intro-title.png` (1254×1254, nền đen, 790 KB), không đưa vào bản build. Tên gốc gõ thừa chữ "l" (`intro-titlle.png`), đổi lại ngày 2026-12-18 theo ý anh trai.
- **Cách chuyển:** ảnh gốc là chữ vàng trên nền đen thuần, không có kênh trong suốt. Claude tách nền bằng cách lấy độ trong suốt bằng kênh màu sáng nhất của từng điểm rồi chia ngược màu cho độ trong suốt đó, nên ảnh đặt trên nền đen trông y như bản gốc mà không lộ khung vuông. Điểm có kênh sáng nhất dưới 14/255 bị xóa hẳn để bỏ nhiễu. Sau đó cắt sát (chừa 1,5% mỗi bên), thu nhỏ còn rộng 900 px rồi nén WebP chất lượng 0,86 bằng canvas của Chrome headless. Script nằm ngoài repo; đổi ảnh thì làm lại các bước này.
- Không dùng `mix-blend-mode: screen` để giấu nền đen: tên game có hiệu ứng `filter` lúc hiện dần, `filter` tạo nhóm hòa màu riêng nên nền đen vẫn lộ ra.
- Không có tia lấp lánh như huy hiệu. Ảnh lỗi thì hiện chữ `alt` "Ma Sói Bịp Bợm".
- **Vệt sáng lướt qua** (anh trai chốt ngày 2026-12-18): cứ 6 giây một dải sáng màu kem nghiêng 110° lướt từ trái sang phải trong khoảng 2,4 giây (ban đầu 1,2 giây, anh trai thấy nhanh quá nên chậm lại gấp đôi), lượt đầu ở giây thứ 3 (sau khi tên game hiện xong). Chạy ở cả bìa và menu chính vì nằm trong `TitleStage`. Vẽ bằng `::after` của thẻ `h1`: nền là `linear-gradient` rộng 250% chạy bằng `background-position`, cắt theo hình chữ bằng `mask` lấy chính `intro-title.webp`, nên vệt sáng không tràn ra nền đen. Màu kem pha từ `--color-daylight` và `--color-moonlight` (`color-mix`); `--color-sunrise` quá giống màu vàng của logo nên gần như không thấy. Không dùng `mix-blend-mode: plus-lighter` vì lý do giống trên: trên bìa, `filter` của hiệu ứng hiện dần làm vệt sáng không hiện. Bật giảm chuyển động thì không có vệt sáng.

Ảnh động `public/cover.webp` không còn được dùng. File vẫn nằm trong repo chờ anh trai quyết định giữ hay xóa; nguồn và prompt của ảnh ở [cover-prompt.md](../cover-prompt.md).

### Khi nào hiện

`shouldShowCover(pathname)` trong [cover.ts](../../src/cover/cover.ts):

- **Mỗi lần tải trang** (anh trai chốt ngày 2026-12-18): mở game, tải lại trang hay vào bằng QR (`/join/:code`) đều hiện. Trước đó intro chỉ hiện một lần mỗi tab nhờ cờ `masoibipbom:cover-seen` trong `sessionStorage`; cờ này đã bỏ. Chuyển trang trong app (ví dụ từ Thư viện vai trò quay về menu) không tải lại trang nên không hiện intro.
- Mở thẳng `/room/:code` thì không hiện, để người đang chơi không mất giờ của pha.

### Luồng

1. `App.tsx` (`Game`) giữ trạng thái `cover` → `closing` → `loading` → `leaving` → `gone` theo [start-flow.ts](../../src/cover/start-flow.ts). Từ ngày 2026-12-18, sau bìa là [màn tải khi mở game](loading-screen.md#màn-tải-khi-mở-game) rồi mới tới menu (màn tải mờ hết 1 giây rồi menu hiện dần 1 giây). Khi còn bìa hoặc màn tải thì chưa gắn route nào, nên màn nhập tên chưa tra phòng và bàn phím không nhảy vào ô nhập phía sau. Từ ngày 2026-12-18 cảnh làng 3D không tải lúc này nữa, chỉ tải khi vào `/room/`.
2. Chạm bất kỳ đâu trên bìa: **bật tiếng**, thử khóa màn hình dọc, rồi gắn route.
3. [CoverScreen.tsx](../../src/cover/CoverScreen.tsx) mờ dần bằng CSS transition trong 0,6 giây (`COVER_FADE_MS`) rồi gỡ theo `setTimeout`. Không dùng GSAP ở đây: GSAP chỉ tính tối đa 33ms mỗi khung khi máy giật, nên bìa từng mờ hơn 10 giây trong trình duyệt vẽ chậm. Lúc đang mờ thì không nhận chạm.

Trước đây tiếng mặc định tắt. Giờ cú chạm bìa bật tiếng luôn vì trình duyệt chỉ cho phát tiếng sau thao tác của người dùng; ai không muốn thì bấm nút loa. Không qua bìa (mở thẳng phòng hoặc tải lại trang trong phòng) thì tiếng vẫn tắt như cũ.

`index.html` có `<link rel="preload">` cho `intro-title.webp` (trước đây là `cover.webp`) để tên game có sẵn khi bắt đầu hiện dần. Thẻ này chạy ở mọi đường dẫn, nên mở thẳng phòng vẫn tải thừa 180 KB, thay vì 2,9 MB như trước.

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
- `src/backdrop/embers.test.ts`: số hạt theo diện tích, hạt đỏ bên trái và trắng bên phải, hạt mới sinh dưới mép, bước thời gian có trần, mờ dần ở mép trên, đổi cỡ màn giữ hạt cũ.
- `src/app/orientation.test.ts`: chỉ chặn điện thoại nằm ngang; khóa được, bị từ chối, không có `lock`.
- Đã xem trong trình duyệt ngày 2026-12-15 ở khổ 390×844 và 740×360 giả lập điện thoại: bìa không ảnh, bìa động, bìa tĩnh, chạm vào từ `/join/:code` và `/`, tải lại không hiện lại, xoay ngang rồi xoay dọc.
- Đã xem màn intro trong trình duyệt trên máy tính ngày 2026-12-18 ở khổ 390×844: hiện dần từ màn đen, hạt hai màu bay, logo intro không lộ khung nền, chạm vào trang chủ (trang chủ vẫn là huy hiệu), console không có lỗi. Chưa xem lại khổ nằm ngang và chế độ giảm chuyển động.
- Vệt sáng (2026-12-18, Chromium khổ 390×844): dừng animation ở giữa lượt lướt rồi chụp thì thấy dải kem chạy chéo qua chữ "AS" và "BỊP", không tràn ra nền; vào menu chính thì animation vẫn chạy. Chưa xem trên Safari iPhone (`-webkit-mask`).
- **Chưa thử trên iPhone và Android thật:** canvas hạt bay có mượt không, hiệu ứng nhòe khi tên game hiện ra có giật không, xoay máy, phát nhạc sau khi chạm bìa, khóa hướng trên Android.
