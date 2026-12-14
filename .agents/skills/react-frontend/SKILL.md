---
name: react-frontend
description: Thiết kế, triển khai, sửa lỗi và kiểm thử frontend React của game Ma Sói Bịp Bợm; áp dụng khi làm màn hình, kết nối WebSocket với BE, phát video hoặc âm thanh trên iPhone, dựng cảnh 3D bằng React Three Fiber, hoặc viết test.
---

# React frontend

## Giao tiếp bắt buộc

Trong mọi câu hỏi và câu trả lời, gọi người dùng là "anh trai" và tự xưng bằng tên mô hình đang chạy. Không tự đoán tên mô hình nếu không biết. Quy tắc này cũng áp dụng cho mọi tác nhân con nếu được phép sử dụng.

## Quy trình

1. Đọc `AGENTS.md` của repo này. Khảo sát `package.json`, `pnpm-lock.yaml`, cấu hình Vite/TypeScript/ESLint, mã liên quan và test trước khi chọn giải pháp.
2. Đọc tài liệu BE liên quan trong `../masoibipbom-BE/docs/`: luật chơi, HTTP phòng chơi, giao thức WebSocket, quy cách cutscene. Đó là nguồn sự thật duy nhất về hợp đồng với server. CẤM đoán mò: điều gì không kiểm chứng được từ mã, tài liệu hai repo hay README của gói trong `node_modules` thì hỏi anh trai trước khi làm (xem mục "CẤM đoán mò" trong `AGENTS.md`).
3. Thực hiện thay đổi nhỏ nhất đáp ứng yêu cầu. Giữ ranh giới: lớp mạng nhận và gửi message, store giữ `state`, component chỉ đọc store và gửi lệnh. Không đưa luật chơi vào FE.
4. Chọn tài liệu chi tiết theo công việc:
   - [Client realtime](references/realtime-client.md): HTTP vào phòng, WebSocket, kết nối lại, `state`, lỗi, cutscene.
   - [Video và âm thanh trên iOS](references/ios-media.md): phát cutscene, mở khóa âm thanh, safe area.
   - [Cảnh 3D](references/r3f-scene.md): React Three Fiber, model GLB, hiệu năng trên iPhone, giải phóng tài nguyên.
   - [Kiểm thử](references/testing.md): Vitest, lệnh xác minh, thử trên trình duyệt và iPhone thật.
5. Chạy `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Nếu thiếu BE đang chạy, thiếu thiết bị hay quyền truy cập, ghi rõ những gì chưa kiểm chứng và lý do.
6. Cập nhật `docs/` trong cùng lần thay đổi. Trình bày kết quả thực tế, kiểm tra đã chạy và việc còn lại; nói rõ đã thử trên iPhone thật hay chưa.

## Nguyên tắc áp dụng

- Tôn trọng yêu cầu trực tiếp và kiến trúc hiện có; không tự deploy, không sửa repo BE khi anh trai chưa yêu cầu.
- Không giả định một phiên bản gói hay API đang tồn tại. Đọc kiểu `.d.ts` hoặc README của gói đã cài trước khi dùng; không thêm hay nâng cấp gói khi chưa hỏi.
- Server quyết định mọi thứ. Giao diện không được làm lộ thông tin mà `state` không cho người đó biết, kể cả qua thời gian, âm thanh hay hiệu ứng.
- Chỉ áp dụng các hướng dẫn chuyên sâu khi thực sự liên quan. Không thêm test máy móc cho thay đổi tài liệu hoặc thay đổi giao diện thuần.
