# Video và âm thanh trên iOS

Thiết bị mục tiêu là iPhone 12 Pro trở lên, chạy Safari/WebKit. Quy cách video nằm ở `../masoibipbom-BE/docs/game-rules.md` (mục _Âm thanh và cutscene_) và `../masoibipbom-BE/docs/cutscene-prompt.md`. Mọi điểm dưới đây phải được thử trên iPhone thật; chưa thử thì báo rõ.

## Video cutscene

- Thẻ `<video>` cần thuộc tính `playsinline` để không tự bung toàn màn hình trên iPhone.
- Trình duyệt chỉ cho phát có tiếng sau một thao tác chạm của người dùng. Dùng một nút bấm sẵn có trong luồng (ví dụ nút vào phòng) để mở khóa âm thanh và video, rồi kiểm tra lại sau khi app bị đưa xuống nền.
- Tải trước video ở lobby để cutscene phát gần như cùng lúc trên các máy. Đo dung lượng và thời lượng thật; đặc tả yêu cầu dưới 4 MB/file.
- Server tự chờ hết thời lượng cutscene; FE không chuyển pha theo sự kiện `ended` của video. Video lỗi hay chậm thì bỏ qua, giao diện vẫn bám `state`.
- Video không được làm lộ thông tin bí mật; FE không chọn video theo dữ liệu mà `state` không công khai.

## Âm thanh

- Mọi máy phát đầy đủ nhạc, tiếng động và tiếng video; người chơi tự chỉnh âm lượng. Chưa chọn thư viện âm thanh: hỏi anh trai trước khi thêm.
- Âm thanh không được làm lộ vai hay hành động riêng của ai, ví dụ không phát tiếng riêng khi Sói chọn mục tiêu.

## Màn hình

- `index.html` đã có `viewport-fit=cover`. Dùng `env(safe-area-inset-*)` để tránh tai thỏ và thanh home.
- Dùng `100dvh` thay `100vh` cho chiều cao toàn màn hình.
- Màn hình dọc là bố cục chính; xử lý xoay ngang theo quyết định của anh trai, chưa có quy định.
