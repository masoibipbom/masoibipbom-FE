# masoibipbom-FE

Frontend cho game **Ma Sói Bịp Bợm**: webview màn hình dọc cho điện thoại, viết bằng TypeScript, React, Vite và React Three Fiber. Backend nằm ở repo riêng `masoibipbom-BE`.

> **Trạng thái:** xong F1 (kết nối BE, store), F2 (tạo/vào phòng, phòng chờ, cảnh làng 3D) và mã F3 (màn hình trong ván, cutscene, ngày/đêm). Đã thử với BE thật trong trình duyệt trên máy tính, **chưa thử trên iPhone**.

## Tài liệu

- [Cấu trúc dự án](docs/project-structure.md)
- [Thành phần dùng chung](docs/shared-functions.md)
- Tính năng:
  - [Kết nối phòng](docs/features/room-connection.md): HTTP, WebSocket, store
  - [Vào phòng và phòng chờ](docs/features/lobby.md)
  - [Cảnh làng 3D](docs/features/village-scene.md): model Kenney CC0, bố trí, hiệu năng
  - [Giao diện đá rêu](docs/features/stone-ui.md): nút, khung, tiêu đề, font Texturina
  - [Màn hình trong ván và cutscene](docs/features/in-game.md)
- [Hướng dẫn cho AI agent và quy ước dự án](AGENTS.md)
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

Cổng 5173 được cố định vì BE mặc định chỉ nhận origin `http://localhost:5173` (biến `CORS_ALLOWED_ORIGINS` của BE).

## 3. Kiểm tra chất lượng

```bash
pnpm format:check   # Prettier (pnpm format để sửa)
pnpm lint           # ESLint, gồm rule cấm comment trong .ts/.tsx
pnpm typecheck      # tsc -b
pnpm test           # Vitest
pnpm build
```
