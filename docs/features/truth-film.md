# Cuốn phim sự thật

Anh trai chốt ngày 2026-12-15. Dữ liệu và quy tắc gửi: `docs/features/truth-film.md` ở repo BE.

## Mục đích

Hết ván, mỗi máy tự chiếu lại diễn biến thật của ván ngay trên cảnh làng 3D: vai của từng người, ai cắn ai, vai nào làm gì, câu chat, phiếu ban ngày và ai nghi ai mỗi đêm.

## Quy tắc

- **Tự chiếu** ngay sau video kết thúc ván. Máy kết nối lại (hoặc tải lại trang) lúc đã hết ván thì không tự chiếu, chỉ có nút xem lại.
- **Bỏ qua** đóng phim trên máy mình và về màn kết quả. **Xem lại cuốn phim sự thật** ở màn kết quả chiếu từ đầu. Các máy không đồng bộ với nhau.
- Ván bị kết thúc khi chưa có sự kiện nào (chưa ghép đôi, chưa hết đêm đầu tiên) thì không có phim, dù đã có câu chat hay đã có mục tiêu của Thợ săn người.
- Chủ phòng bấm "Về phòng chờ" thì phim trên mọi máy dừng và không xem lại được nữa.
- Chat mới gửi lúc đang chiếu không hiện trong phim.

## Kịch bản

`buildFilm(film, result)` biến dữ liệu thành danh sách cảnh (`FilmBeat`), mỗi cảnh có tên chương, ngày hay đêm, câu kể, đường nối, người được viền sáng và ai đã chết tới lúc đó. Thứ tự:

1. Mở đầu: ván bật túi mù thì cảnh đầu tiên là "Túi mù ván này: …" (`film.secret_mode`, thêm ngày 2026-12-18, Claude chọn đặt ở đầu phim). Sau đó là bầy Sói của ván (Sói Đầu Đàn, Sói Pháp Sư ghi kèm vai), kèm Kẻ phản bội nếu có. Ván có Thợ săn người thì thêm cảnh nhận mục tiêu (`headhunter_target`), có đường nối `contract` màu hổ phách từ họ tới mục tiêu.
2. Mỗi đêm: chat ban đêm, Cupid, Sói Pháp Sư đã yểm ai lúc ban ngày (`hexed`, đường nối `hex` màu Sói), Bảo vệ, Thợ săn quái thú đặt bẫy, Thợ săn nhắm ai, Sói, Phù thủy, Tiên tri, Thám tử (`detective_check`, hai đường nối `detective` màu ánh trăng tới hai người bị điều tra, câu kể "Cùng phe" hoặc "Khác phe"), Kẻ thổi sáo, ai nghi ai, rồi kết quả lúc trời sáng (có cả Già làng bị cắn mà sống sót và gấu gầm, gấu gầm thì viền sáng Người nuôi gấu; bẫy nổ hay chặn đòn khác thì nói rõ cứu ai khỏi đòn gì).
3. Mỗi ngày: chat, Mục Sư vẩy nước thánh lên ai (đường nối `holy_water` màu `daylight`) rồi ai chết, bỏ phiếu, người bị treo cổ (treo Già làng thì thêm câu "Làng treo nhầm Già làng, phe Dân mất năng lực tới hết ván.").
4. Kết cục: phe thắng.

Mục tiêu của Thợ săn người chết lúc nào thì cảnh báo tử hoặc cảnh treo cổ lúc đó có thêm một câu: bị treo cổ là "Làng đã treo đúng mục tiêu…", chết kiểu khác là "…về phe Dân.", còn Thợ săn người đã chết từ trước mà mục tiêu bị treo thì câu kể nói rõ là không còn tác dụng. FE suy ra câu này từ `deaths[].cause`, BE không gửi mục riêng cho việc về phe Dân.

Bầy Sói chọn lệch thì câu kể là "Bầy Sói chọn lệch nhau. Sói … cắn …", chỉ nêu Sói chọn đúng người bị cắn (`bitten`); đường nối vẫn vẽ đủ mọi lựa chọn. Phim không nói người bị cắn là do máy chọn khi hòa, vì BE không gửi cờ đó. Đêm có `second_bitten` (Sói cắn 2 người) thì một cảnh kể "Sói … cắn A và B", có đường nối tới cả hai; Sói không chọn gì (`wolf_choices` rỗng) thì câu kể là "Sói không chọn kịp, máy cắn thay A và B". Tiên tri soi trúng người bị yểm thì câu kể thêm "vì người này đang bị yểm".

Bước không có hành động thì không có cảnh, trừ bầy Sói không chọn ai. Máy ghép đôi thay Cupid hết giờ thì câu kể nói rõ. Người bị Thợ săn kéo theo nằm trong cảnh báo tử của đêm hoặc cảnh treo cổ, kèm đường nối từ Thợ săn.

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

- `film/build-film.test.ts`: thứ tự cảnh, lời kể, lúc chết, lúc hóa Sói, chương của câu chat, cắt bớt chat, Kẻ phản bội, Già làng sống sót, gấu gầm, treo Già làng, mục tiêu của Thợ săn người (bị treo, chết kiểu khác, bị treo khi Thợ săn người đã chết), Thám tử điều tra (sau Tiên tri, trước Kẻ thổi sáo, hai đường nối), bầy Sói chọn lệch, Sói Pháp Sư yểm và kết quả soi sai, Mục Sư vẩy trúng và vẩy trượt.
- `film/film-store.test.ts`: hết phim, xem lại, bỏ qua.
- `store/room-store.test.ts`: tự chiếu, kết nối lại, về phòng chờ.
