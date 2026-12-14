# Cấu trúc dự án

> **Trạng thái:** xong F1 (lớp mạng, store) và mã F2 (vào phòng, phòng chờ, cảnh làng 3D). F2 đã thử với BE thật trên Chrome headless, chưa thử trên iPhone. Cây dưới đây chỉ liệt kê những gì đang có trong repo.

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
│   ├── apple-touch-icon.png # icon "Thêm vào Màn hình chính" trên iPhone, 180×180, từ assets/logo2.png
│   ├── fonts/texturina/   # font Texturina (OFL) tự host, xem features/stone-ui.md
│   ├── ui/                # khung và thanh phân cách Kenney CC0 dùng làm mask, xem features/stone-ui.md
│   └── models/            # model GLB CC0 của Kenney, xem features/village-scene.md
│       ├── town/          #   Fantasy Town Kit: nhà, cây, đá, đèn lồng
│       └── characters/    #   Mini Characters: 13 nhân vật có hoạt ảnh
├── scripts/
│   ├── make-icons.ps1     # tạo lại các icon trong public/ từ logo gốc (Windows PowerShell)
│   └── sync-protocol.mjs  # pnpm sync:protocol: chép kiểu ts-rs từ ../masoibipbom-BE/bindings
├── .agents/skills/react-frontend/  # skill cho AI agent: quy trình, client realtime, video/âm thanh iOS, cảnh 3D, kiểm thử
├── assets/                # video cutscene và logo anh trai tạo, chưa được Vite phục vụ
└── src/
    ├── main.tsx           # điểm vào: gắn App vào #root, nạp CSS toàn cục
    ├── App.tsx            # router + cảnh 3D nền; báo lỗi khi thiếu VITE_API_URL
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
    ├── app/
    │   └── services.ts    # roomsApi và credentialStore dùng chung cho các màn hình
    ├── lobby/             # logic thuần của F2: kiểm tra tên/mã phòng, câu báo lỗi, nhãn và giới hạn cài đặt
    ├── components/        # Button, Field/ErrorText, Screen/Panel, Title/Heading, QrCode (giao diện đá rêu)
    ├── screens/
    │   ├── HomeScreen.tsx #   /: tạo phòng, nhập mã
    │   ├── JoinScreen.tsx #   /join/:code: xem phòng, nhập tên
    │   └── room/          #   /room/:code: kết nối, phòng chờ, cài đặt, thông báo kết thúc phiên, useCommand
    ├── scene/             # cảnh làng 3D (R3F + drei): lửa trại, làng, nhân vật, bố trí, camera
    ├── test/              # dữ liệu mẫu StateView, PlayerView và socket giả cho test
    └── styles/
        ├── tokens.css     # bảng màu và font dùng chung (biến CSS)
        ├── fonts.css      # @font-face của Texturina, chia theo unicode-range
        └── global.css     # reset tối thiểu, nền đêm, chữ màu trăng, font chung
```

## Phân lớp

- **`protocol`**: kiểu sinh từ BE, hằng số giao thức và kiểm tra dữ liệu nhận từ mạng. Không làm I/O.
- **`net`**: mọi I/O với BE (HTTP, WebSocket) và `localStorage`. Không biết React.
- **`store`**: trạng thái phòng (zustand) và tính toán thuần trên trạng thái đó (đồng hồ). Màn hình đọc qua `useRoom`.
- **`lobby`**: hàm thuần cho màn hình phòng chờ (kiểm tra sớm, câu chữ, giới hạn cài đặt). Không làm I/O, không biết React.
- **`screens`, `components`**: giao diện 2D. Đọc store qua `useRoom`, gửi lệnh qua `useCommand` (bọc `RoomConnection.request`), không tự tính luật.
- **`scene`**: cảnh 3D phủ nền, đọc cùng store. Chỉ thể hiện điều `state` công khai.

```mermaid
flowchart LR
    screens["screens/ (React)"] -->|createRoom, joinRoom| http["net/http.ts"]
    screens -->|connectRoom| session["net/room-session.ts"]
    screens -->|useCommand| conn["net/connection.ts"]
    session --> conn
    conn -->|ServerMessage| store["store/room-store.ts"]
    store -->|useRoom| screens
    store -->|useRoom| scene["scene/ (R3F)"]
```

Luồng dữ liệu chi tiết: [features/room-connection.md](features/room-connection.md), [features/lobby.md](features/lobby.md), [features/village-scene.md](features/village-scene.md).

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

## Dependency runtime

| Gói                           | Dùng ở                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `react-router`                | `App.tsx`, các màn hình (`BrowserRouter`, `Routes`, `useParams`, `useNavigate`)                 |
| `zustand`                     | `store/`                                                                                        |
| `three`, `@react-three/fiber` | `scene/`                                                                                        |
| `@react-three/drei` 10.7.9    | `scene/`: `useGLTF`, `Clone`, `useAnimations`, `Html`, `Stars` (anh trai duyệt ngày 2026-12-14) |
| `uqr` 0.1.3                   | `components/QrCode.tsx`: mã hóa QR, FE tự vẽ SVG (anh trai duyệt ngày 2026-12-14)               |

## Tài nguyên trong `assets/`

- Logo: `logo.png` (đầu sói, nền trong suốt) làm icon tab; `logo2.png` (nền tím, có chữ) làm icon màn hình chính iPhone, vì iOS tô nền trong suốt thành màu đen (anh trai chốt ngày 2026-12-14). Icon trong `public/` được tạo bằng `powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1`; đổi logo thì chạy lại lệnh này.
- 12 video cutscene (`<cutscene.id>.mp4`, khớp danh sách `cutscene.id` trong giao thức của BE).
- Vite chỉ phục vụ file tĩnh trong `public/` hoặc file được import, nên hiện các file này **chưa** xuất hiện trong bản build. Cách đưa vào (chuyển sang `public/` hay import) sẽ chốt khi làm tính năng cutscene.
