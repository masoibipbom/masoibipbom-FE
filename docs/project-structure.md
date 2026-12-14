# Cấu trúc dự án

> **Trạng thái:** mới có khung dự án. Cây dưới đây chỉ liệt kê những gì đang có trong repo.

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
├── .agents/skills/react-frontend/  # skill cho AI agent: quy trình, client realtime, video/âm thanh iOS, cảnh 3D, kiểm thử
├── assets/                # video cutscene và logo anh trai tạo, chưa được Vite phục vụ
└── src/
    ├── main.tsx           # điểm vào: gắn App vào #root, nạp CSS toàn cục
    ├── App.tsx            # vỏ ứng dụng, hiện chỉ có tên game
    ├── App.module.css
    └── styles/
        ├── tokens.css     # bảng màu dùng chung (biến CSS)
        └── global.css     # reset tối thiểu, nền đêm, chữ màu trăng
```

## Công cụ

| Việc              | Công cụ                                                                                     | Ghi chú                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Build, dev server | Vite 8 + `@vitejs/plugin-react` 6                                                           | `pnpm build` chạy `tsc -b` trước `vite build`                                          |
| Kiểm tra kiểu     | TypeScript 6.0.3                                                                            | Không lên 7.x vì `typescript-eslint` 8.75 chỉ hỗ trợ `<6.1.0`                          |
| Lint              | ESLint 10 + `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | `eslint-config-prettier` tắt các rule đụng với Prettier                                |
| Format            | Prettier 3.10.2                                                                             | Không dùng 3.10.3 vì bản đó chưa qua thời gian chờ mặc định của pnpm 12 lúc cài        |
| Test              | Vitest 5                                                                                    | Tìm `src/**/*.test.{ts,tsx}`, môi trường Node. Chưa có test nên dùng `passWithNoTests` |

### Rule `project/no-comments`

Viết ngay trong [eslint.config.js](../eslint.config.js), không cần gói ngoài. Rule duyệt mọi comment của file (`sourceCode.getAllComments()`) và báo lỗi từng cái. Áp dụng cho `**/*.{ts,tsx}`. Khi thêm mã sinh tự động có comment (ví dụ file từ `ts-rs`), phải thêm thư mục đó vào `globalIgnores` và ghi lại ở đây.

## Dependency đã cài nhưng chưa dùng

`react-router`, `zustand`, `three`, `@react-three/fiber` đã được anh trai chốt và đã cài, nhưng chưa có mã nào import. Chúng sẽ được dùng khi làm định tuyến, store trạng thái và cảnh 3D.

## Tài nguyên trong `assets/`

- 12 video cutscene (`<cutscene.id>.mp4`, khớp danh sách `cutscene.id` trong giao thức của BE) và 2 logo.
- Vite chỉ phục vụ file tĩnh trong `public/` hoặc file được import, nên hiện các file này **chưa** xuất hiện trong bản build. Cách đưa vào (chuyển sang `public/` hay import) sẽ chốt khi làm tính năng cutscene.
