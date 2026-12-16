# Cuốn phim sự thật

Anh trai chốt ngày 2026-12-15. Dữ liệu và quy tắc gửi: `docs/features/truth-film.md` ở repo BE.

## Mục đích

Hết ván, mỗi máy tự chiếu lại diễn biến thật của ván ngay trên cảnh làng 3D: vai của từng người, ai cắn ai, vai nào làm gì, câu chat, phiếu ban ngày và ai nghi ai mỗi đêm.

## Quy tắc

- **Tự chiếu** ngay sau video kết thúc ván. Máy kết nối lại (hoặc tải lại trang) lúc đã hết ván thì không tự chiếu, chỉ có nút xem lại.
- **Bỏ qua** đóng phim trên máy mình và về màn kết quả. **Xem lại cuốn phim sự thật** ở màn kết quả chiếu từ đầu. Các máy không đồng bộ với nhau.
- Ván bị kết thúc khi chưa có sự kiện nào (chưa ghép đôi, chưa hết đêm đầu tiên) thì không có phim, dù đã có câu chat.
- Chủ phòng bấm "Về phòng chờ" thì phim trên mọi máy dừng và không xem lại được nữa.
- Chat mới gửi lúc đang chiếu không hiện trong phim.

## Kịch bản

`buildFilm(film, result)` biến dữ liệu thành danh sách cảnh (`FilmBeat`), mỗi cảnh có tên chương, ngày hay đêm, câu kể, đường nối, người được viền sáng và ai đã chết tới lúc đó. Thứ tự:

1. Mở đầu: bầy Sói của ván, kèm Kẻ phản bội nếu có.
2. Mỗi đêm: chat ban đêm, Cupid, Bảo vệ, Sói, Phù thủy, Tiên tri, Kẻ thổi sáo, ai nghi ai, rồi kết quả lúc trời sáng (có cả Già làng bị cắn mà sống sót và gấu gầm, gấu gầm thì viền sáng Người nuôi gấu).
3. Mỗi ngày: chat, bỏ phiếu, người bị treo cổ (treo Già làng thì thêm câu "Làng treo nhầm Già làng, phe Dân mất năng lực tới hết ván."), phát bắn của Thợ săn.
4. Kết cục: phe thắng.

Bước không có hành động thì không có cảnh, trừ bầy Sói không chọn ai. Máy ghép đôi hoặc bắn thay người chơi hết giờ thì câu kể nói rõ.

| Hằng số              | Giá trị | Ý nghĩa                                                    |
| -------------------- | ------- | ---------------------------------------------------------- |
| `ACTION_MS`          | 3200    | Một hành động, một lượt bỏ phiếu                           |
| `RESULT_MS`          | 3600    | Mở đầu, ai nghi ai, kết quả, kết cục                       |
| `CHAT_MS`            | 1600    | Một câu chat                                               |
| `MAX_CHATS_IN_A_ROW` | 4       | Mỗi đoạn chat liền nhau chỉ chiếu vài câu cuối để phim gọn |

Các con số, màu đường nối và lời kể do Claude chọn.

## Hiển thị

- **[FilmScreen.tsx](../../src/film/FilmScreen.tsx)** thay `GameScreen` khi đang chiếu: tên chương, nút loa, câu kể, thanh tiến độ, nút Bỏ qua. Vẫn vuốt xoay được cảnh làng.
- **[Gathering.tsx](../../src/scene/Gathering.tsx)** lấy nhân vật từ phim thay vì từ `state`: mọi người sống lại từ đầu, ngã xuống đúng lúc chết, có tên vai dưới tên.
- **[FilmLinks.tsx](../../src/scene/FilmLinks.tsx)** vẽ đường cong từ người làm tới người bị tác động, có chấm sáng chạy theo hướng.
- **[Daylight.tsx](../../src/scene/Daylight.tsx)** đổi ngày đêm theo cảnh. **[ChatBubble.tsx](../../src/scene/ChatBubble.tsx)** hiện câu chat của cảnh.
- Nhạc thắng vẫn phát bình thường lúc chiếu phim.

## Mã nguồn

- [build-film.ts](../../src/film/build-film.ts): hàm thuần dựng kịch bản.
- [film-store.ts](../../src/film/film-store.ts): store `filmStore`, `playFilm`, `nextBeat`, `stopFilm`.
- [use-film-director.ts](../../src/film/use-film-director.ts): khi nào tự chiếu, khi nào dừng.
- [room-store.ts](../../src/store/room-store.ts): `film` `{view, autoplay}`. `autoplay` là `true` khi message `film` tới lúc còn cutscene trong hàng đợi.

## Kiểm thử

- `film/build-film.test.ts`: thứ tự cảnh, lời kể, lúc chết, lúc hóa Sói, chương của câu chat, cắt bớt chat, Kẻ phản bội, Già làng sống sót, gấu gầm, treo Già làng.
- `film/film-store.test.ts`: hết phim, xem lại, bỏ qua.
- `store/room-store.test.ts`: tự chiếu, kết nối lại, về phòng chờ.
