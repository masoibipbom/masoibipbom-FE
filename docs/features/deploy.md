# Triển khai lên Vercel

> **Trạng thái:** có cấu hình từ F5 (2026-12-14). **Chưa deploy thử** lần nào; các bước dưới đây chưa được kiểm chứng trên Vercel thật.

## Mục đích

Đưa bản build `dist/` lên Vercel để người chơi mở bằng điện thoại. App là SPA: mọi đường dẫn (`/`, `/join/{CODE}`, `/room/{code}`) do `react-router` xử lý trong trình duyệt.

## Cấu hình — [vercel.json](../../vercel.json)

Một rewrite `/(.*)` → `/index.html`, đúng mẫu trong trang [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite). Nhờ vậy mở thẳng hoặc tải lại `/join/123456`, `/room/123456` không bị 404.

File thật trong `dist/` (`/assets/*.js`, `/cutscenes/*.mp4`, `/models/**/*.glb`, `/fonts/...`) vẫn được phục vụ bình thường, vì theo [tài liệu `vercel.json`](https://vercel.com/docs/project-configuration/vercel-json) Vercel kiểm tra file trước khi áp rewrite.

Chưa đặt header cache riêng; dùng mặc định của Vercel.

## Các bước deploy

1. Tạo project Vercel từ repo này. Lệnh build của repo là `pnpm build`, kết quả nằm trong `dist/`. Chưa kiểm chứng Vercel có tự nhận đúng hai giá trị này không; khi tạo project cần xem lại phần cài đặt build.
2. Đặt biến môi trường `VITE_API_URL` là địa chỉ HTTPS của BE, không có `/` ở cuối. Vite nhúng biến này lúc build, nên đổi biến thì phải build lại. Thiếu hoặc sai thì app chỉ hiện thông báo lỗi cấu hình.
3. Ở BE, thêm origin của FE (địa chỉ Vercel cấp cho project, gồm `https://`, không có `/` ở cuối) vào `CORS_ALLOWED_ORIGINS`. BE so khớp chính xác và từ chối WebSocket có `Origin` lạ (xem tài liệu BE `docs/features/realtime-protocol.md`).
4. Mở trên điện thoại: tạo phòng, quét QR, tải lại trang giữa ván.

## Bảo vệ nhánh `main`

`main` được bảo vệ bằng ruleset `protect-main` trên GitHub (tạo ngày 2026-12-16), xem và sửa tại **Settings > Rules > Rulesets** của repo. Ruleset nhắm vào default branch (`~DEFAULT_BRANCH`) thay vì ghi cứng tên `main`. Cấu hình giống repo BE, trừ phần status check (xem tài liệu BE `docs/deployment.md`).

| Luật                      | Cấu hình                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Bắt buộc qua Pull Request | Không push thẳng lên `main`. Số approve tối thiểu là `0`, vì GitHub không cho tác giả tự approve PR của mình |
| Status check bắt buộc     | Không có. Repo chưa có GitHub Actions; check duy nhất trên commit là của Vercel và không bắt buộc            |
| Chặn force push           | Có                                                                                                           |
| Chặn xóa nhánh            | Có                                                                                                           |
| Bypass                    | Role **Repository admin**, luôn được bypass                                                                  |

Quy trình: tạo nhánh từ `main`, push, mở PR vào `main` rồi merge. Admin vẫn push thẳng được vì có bypass.

Khi thêm CI cho FE, cập nhật ruleset để bắt buộc job CI qua trước khi merge, và cập nhật bảng trên.

Kiểm tra các luật đang áp lên `main` bằng GitHub CLI:

```bash
gh api repos/masoibipbom/masoibipbom-FE/rules/branches/main
```

## Message WebSocket dùng tới

Không có. Phần này chỉ đổi cách phục vụ file tĩnh; địa chỉ WebSocket vẫn suy ra từ `VITE_API_URL` (`https` thành `wss`, xem [room-connection.md](room-connection.md)).

## Lỗi và rớt mạng

- Thiếu hoặc sai `VITE_API_URL`: app hiện thông báo lỗi cấu hình như ở máy dev.
- Quên thêm origin vào `CORS_ALLOWED_ORIGINS`: lớp CORS của BE không cho origin đó gọi HTTP, và BE từ chối WebSocket với 403 `origin_not_allowed` (theo tài liệu BE), nên người chơi không tạo hay vào được phòng.
- Rớt mạng trên điện thoại: xử lý ở [room-connection.md](room-connection.md), không phụ thuộc Vercel.

## Kiểm thử

- Chưa có test tự động cho `vercel.json`; `vite preview` không đọc file này.
- Đã kiểm tra: `pnpm build` ra `dist/` có `index.html`, `cutscenes/`, `models/`, `fonts/`.
- **Chưa thử:** deploy thật, mở thẳng `/room/...` trên Vercel, video và model tải đúng qua CDN của Vercel.

## Giới hạn

- 16 video cutscene khoảng 40,6 MB (đã nén ngày 2026-12-17) nằm trong bản deploy và được tải trước ở phòng chờ; chưa đo băng thông Vercel tiêu tốn.
