# masoibipbom-FE

Frontend cho game **Ma Sói Bịp Bợm**: webview màn hình dọc cho điện thoại, viết bằng TypeScript, React, Vite và React Three Fiber. Backend nằm ở repo riêng `masoibipbom-BE`.

> **Trạng thái:** xong F1 (kết nối BE, store), F2 (tạo/vào phòng, phòng chờ, cảnh làng 3D), F3 (màn hình trong ván, cutscene, ngày/đêm) F4 (lật thẻ vai 3D, thông báo cặp đôi, ngừng vẽ cảnh làng khi chiếu video) và F5 (cấu hình Vercel, kết nối lại khi app quay lại). Đã thử với BE thật trong trình duyệt trên máy tính, **chưa thử trên iPhone**.

## Tài liệu

- [Cấu trúc dự án](docs/project-structure.md)
- [Thành phần dùng chung](docs/shared-functions.md)
- Tính năng:
  - [Kết nối phòng](docs/features/room-connection.md): HTTP, WebSocket, store
  - [Vào phòng và phòng chờ](docs/features/lobby.md)
  - [Cảnh làng 3D](docs/features/village-scene.md): model Kenney CC0, bố trí, hiệu năng
  - [Giao diện đá rêu](docs/features/stone-ui.md): nút, khung, tiêu đề, tên game, bốn font chữ
  - [Ảnh bìa và chặn màn hình ngang](docs/features/cover.md): màn intro, chạm để vào, bật tiếng, nhắc cầm dọc máy
  - [Menu chính](docs/features/main-menu.md): nền đêm có hạt bay, bốn mục menu, khung đá tạo và vào phòng, làng 3D chỉ tải khi vào phòng
  - [Màn hình tải asset khi vào phòng](docs/features/loading-screen.md): tiến độ, nút Vào luôn, tải video tới mốc phát được
  - [Màn hình trong ván và cutscene](docs/features/in-game.md)
  - [Thư viện vai trò](docs/features/role-library.md): trang `/roles` và lớp phủ trong phòng, luật của 9 vai
  - [Chat mẫu](docs/features/quick-chat.md): 12 câu có sẵn, bong bóng trên đầu nhân vật
  - [Cuốn phim sự thật](docs/features/truth-film.md): chiếu lại diễn biến thật của ván khi hết ván
  - [Túi mù và các mode bí mật](docs/features/secret-mode.md): cài đặt túi mù, tráo tên, tên giả, vòng quay, Sói Đầu Đàn đơn độc
  - [Cheat code j97](docs/features/cheat-code.md): chọn vai kín đáo ở phòng chờ, xem thông tin trong phần chi tiết
  - [Ảnh mặt người chơi](docs/features/player-faces.md): crop ảnh ở lobby, mặt nạ trên nhân vật 3D, chân dung
  - [Cài đặt](docs/features/settings.md): âm lượng nhạc/hiệu ứng, đồ họa 4 mức
  - [Hiệu ứng mở, đóng và chuyển trang](docs/features/motion.md): GSAP, `Collapse`, lớp phủ, chạy cả khi bật giảm chuyển động
  - [Khóa zoom màn hình](docs/features/no-zoom.md): viewport, `touch-action`, chặn cử chỉ chụm
  - [Khóa vuốt tải lại và vuốt quay lại](docs/features/swipe-lock.md): `overscroll-behavior`, chặn chạm sát mép và kéo xuống, giữ lịch sử
  - [Triển khai lên Vercel](docs/features/deploy.md): `vercel.json`, biến môi trường, CORS của BE
- [Hướng dẫn cho AI agent và quy ước dự án](AGENTS.md)
- [Prompt tạo ảnh thẻ vai](docs/card-art-prompt.md): quy cách file và prompt cho 10 lá thẻ
- [Prompt tạo ảnh bìa](docs/cover-prompt.md): ảnh dọc hiện khi mở game
- [Prompt tạo ảnh mascot](docs/mascot-prompt.md): con sói cho trang lỗi và phòng không tồn tại
- [Prompt tạo ảnh màn tải vào phòng](docs/room-loading-prompt.md): 4 ảnh nền đổi luân phiên khi vào phòng
- Luật chơi và giao thức với server nằm trong repo BE: `docs/game-rules.md`, `docs/features/rooms.md`, `docs/features/realtime-protocol.md`

## 1. Cài đặt

Cần Node 22.22 trở lên (máy dev dùng Node 24) và pnpm 12.

```bash
pnpm install
cp .env.example .env.local   # địa chỉ BE, mặc định http://localhost:8080
```

Kiểu message dùng chung với BE nằm trong `src/protocol/generated/`. Khi BE đổi giao thức: chạy `cargo test` trong repo BE rồi `pnpm sync:protocol` ở đây.

## 2. Chạy

```bash
pnpm dev        # http://localhost:5173
pnpm build      # build ra dist/
pnpm preview    # xem bản build
```

Deploy lên Vercel: xem [docs/features/deploy.md](docs/features/deploy.md) (chưa deploy thử).

Cổng 5173 được cố định vì BE mặc định chỉ nhận origin `http://localhost:5173` (biến `CORS_ALLOWED_ORIGINS` của BE).

## 3. Kiểm tra chất lượng

```bash
pnpm format:check   # Prettier (pnpm format để sửa)
pnpm lint           # ESLint, gồm rule cấm comment trong .ts/.tsx
pnpm typecheck      # tsc -b
pnpm test           # Vitest
pnpm build
```
