# Cấu trúc dự án

> **Trạng thái:** xong F1 (lớp mạng và store, chưa có màn hình). Cây dưới đây chỉ liệt kê những gì đang có trong repo.

## Cây thư mục

```text
.
├── package.json           # script, dependency ghim phiên bản chính xác, packageManager pnpm@12.15.0
├── pnpm-lock.yaml         # lockfile, được commit
├── index.html             # trang gốc: viewport-fit=cover cho tai thỏ iPhone, theme-color màu đêm
├── vite.config.ts         # plugin React, dev server cổng 5173 cố định, cấu hình Vitest
├── tsconfig.json          # gom 2 project bên dưới cho tsc -b
├── tsconfig.app.json      #   mã trong src/ (DOM, JSX, strict, noUncheckedIndexedAccess)
├── tsconfig.node.json     #   vite.config.ts
├── eslint.config.js       # ESLint flat config + rule project/no-comments
├── .prettierrc.json       # không dấu chấm phẩy, nháy đơn, rộng 100 cột
├── .gitattributes         # ép LF; mp4, png, glb là binary
├── .env.example           # mẫu biến VITE_API_URL; bản thật là .env.local (git ignore)
├── public/                # file tĩnh Vite chép nguyên vào gốc bản build
│   ├── favicon-32.png     # icon tab, từ assets/logo.png
│   ├── favicon-192.png    # icon tab độ phân giải cao, từ assets/logo.png
│   └── apple-touch-icon.png # icon "Thêm vào Màn hình chính" trên iPhone, 180×180, từ assets/logo2.png
├── scripts/
│   ├── make-icons.ps1     # tạo lại các icon trong public/ từ logo gốc (Windows PowerShell)
│   └── sync-protocol.mjs  # pnpm sync:protocol: chép kiểu ts-rs từ ../masoibipbom-BE/bindings
├── .agents/skills/react-frontend/  # skill cho AI agent: quy trình, client realtime, video/âm thanh iOS, cảnh 3D, kiểm thử
├── assets/                # video cutscene và logo anh trai tạo, chưa được Vite phục vụ
└── src/
    ├── main.tsx           # điểm vào: gắn App vào #root, nạp CSS toàn cục
    ├── App.tsx            # vỏ ứng dụng, hiện chỉ có tên game
    ├── App.module.css
    ├── vite-env.d.ts      # khai kiểu cho import.meta.env.VITE_API_URL
    ├── config.ts          # resolveEndpoints: URL HTTP và WebSocket của BE
    ├── protocol/
    │   ├── generated/     # kiểu sinh bởi ts-rs từ BE, không sửa tay, không lint/format
    │   ├── constants.ts   # PROTOCOL_VERSION, mã đóng, heartbeat, backoff, hạn chờ lệnh
    │   └── guards.ts      # kiểm tra nông message và response nhận từ mạng
    ├── net/
    │   ├── http.ts        # tạo phòng, vào phòng, xem phòng
    │   ├── credentials.ts # lưu token theo mã phòng trong localStorage
    │   ├── connection.ts  # WebSocket: auth, ping, req_id, mã đóng, kết nối lại
    │   └── room-session.ts # nối kết nối với store, xóa token khi phiên kết thúc
    ├── store/
    │   ├── room-store.ts  # store zustand của phòng + hook useRoom
    │   └── clock.ts       # độ lệch đồng hồ, thời gian còn lại của pha
    ├── test/              # dữ liệu mẫu StateView và socket giả cho test
    └── styles/
        ├── tokens.css     # bảng màu dùng chung (biến CSS)
        └── global.css     # reset tối thiểu, nền đêm, chữ màu trăng
```

## Phân lớp

- **`protocol`**: kiểu sinh từ BE, hằng số giao thức và kiểm tra dữ liệu nhận từ mạng. Không làm I/O.
- **`net`**: mọi I/O với BE (HTTP, WebSocket) và `localStorage`. Không biết React.
- **`store`**: trạng thái phòng (zustand) và tính toán thuần trên trạng thái đó (đồng hồ). Màn hình đọc qua `useRoom`.
- **Màn hình và cảnh 3D**: chưa có (F2). Chỉ đọc store và gửi lệnh qua `RoomConnection.request`, không tự tính luật.

Luồng dữ liệu chi tiết và sơ đồ: [features/room-connection.md](features/room-connection.md).

## Công cụ

| Việc              | Công cụ                                                                                     | Ghi chú                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Build, dev server | Vite 8 + `@vitejs/plugin-react` 6                                                           | `pnpm build` chạy `tsc -b` trước `vite build`                                      |
| Kiểm tra kiểu     | TypeScript 6.0.3                                                                            | Không lên 7.x vì `typescript-eslint` 8.75 chỉ hỗ trợ `<6.1.0`                      |
| Lint              | ESLint 10 + `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | `eslint-config-prettier` tắt các rule đụng với Prettier                            |
| Format            | Prettier 3.10.2                                                                             | Không dùng 3.10.3 vì bản đó chưa qua thời gian chờ mặc định của pnpm 12 lúc cài    |
| Test              | Vitest 5                                                                                    | Tìm `src/**/*.test.{ts,tsx}` (đặt cạnh mã được test), môi trường Node, chưa có DOM |

### Rule `project/no-comments`

Viết ngay trong [eslint.config.js](../eslint.config.js), không cần gói ngoài. Rule duyệt mọi comment của file (`sourceCode.getAllComments()`) và báo lỗi từng cái. Áp dụng cho `**/*.{ts,tsx}`, trừ `src/protocol/generated/` (file của `ts-rs` mở đầu bằng một dòng comment). Thư mục này cũng nằm trong `.prettierignore`.

## Dependency đã cài nhưng chưa dùng

`react-router`, `three`, `@react-three/fiber` đã được anh trai chốt và đã cài, nhưng chưa có mã nào import. Chúng sẽ được dùng khi làm định tuyến (F2) và cảnh 3D (F2, F3). `zustand` đã dùng từ F1.

## Tài nguyên trong `assets/`

- Logo: `logo.png` (đầu sói, nền trong suốt) làm icon tab; `logo2.png` (nền tím, có chữ) làm icon màn hình chính iPhone, vì iOS tô nền trong suốt thành màu đen (anh trai chốt ngày 2026-12-14). Icon trong `public/` được tạo bằng `powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1`; đổi logo thì chạy lại lệnh này.
- 12 video cutscene (`<cutscene.id>.mp4`, khớp danh sách `cutscene.id` trong giao thức của BE) và 2 logo.
- Vite chỉ phục vụ file tĩnh trong `public/` hoặc file được import, nên hiện các file này **chưa** xuất hiện trong bản build. Cách đưa vào (chuyển sang `public/` hay import) sẽ chốt khi làm tính năng cutscene.
