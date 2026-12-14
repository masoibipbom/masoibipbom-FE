# Kiểm thử

## Chọn kiểm thử

- Test logic thuần bằng Vitest: xử lý `state` theo `version`, tính đồng hồ từ `server_time`, ánh xạ mã lỗi và mã đóng, backoff kết nối lại, hàng đợi cutscene. Đặt file `*.test.ts` cạnh mã được test trong `src/`.
- Vitest đang chạy trong môi trường Node, chưa có DOM. Muốn test component React thì phải thêm gói môi trường DOM và thư viện test: hỏi anh trai trước.
- Không test bằng cách sao chép từng dòng triển khai. Không gọi BE thật hay mạng ngoài trong test tự động; dùng message mẫu theo đúng định dạng trong tài liệu BE.

## Lệnh kiểm tra

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Lint gồm rule `project/no-comments`.
- Lệnh thất bại thì xác định nguyên nhân, sửa lỗi liên quan và báo trung thực lỗi môi trường hoặc lỗi có sẵn chưa giải quyết.

## Thử thủ công

- Chạy BE (`cargo run` trong `../masoibipbom-BE`) và `pnpm dev`. Thử nhiều người chơi bằng nhiều tab hoặc nhiều trình duyệt; mỗi tab cần token riêng.
- Thử trên iPhone qua mạng LAN thì phải thêm origin của máy dev vào `CORS_ALLOWED_ORIGINS` của BE. Không sửa `.env` của BE khi anh trai chưa đồng ý.
- Ghi rõ trong báo cáo những gì đã thử trên trình duyệt máy tính và những gì đã thử trên iPhone thật.
