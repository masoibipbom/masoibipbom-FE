# Cấu trúc dự án

> **Trạng thái:** xong F1 (lớp mạng, store), F2 (vào phòng, phòng chờ, cảnh làng 3D), F3 (màn hình trong ván, cutscene, ngày/đêm), F4 (lật thẻ vai 3D, thông báo cặp đôi) và F5 (cấu hình Vercel, kết nối lại khi app quay lại). F2–F5 đã thử với BE thật trong trình duyệt trên máy tính, chưa thử trên iPhone. Cây dưới đây chỉ liệt kê những gì đang có trong repo.

## Cây thư mục

```text
.
├── package.json           # script, dependency ghim phiên bản chính xác, packageManager pnpm@12.15.0
├── pnpm-lock.yaml         # lockfile, được commit
├── index.html             # trang gốc: viewport-fit=cover cho tai thỏ iPhone, khóa zoom (features/no-zoom.md), theme-color màu đêm
├── vite.config.ts         # plugin React, dev server cổng 5173 cố định, cấu hình Vitest
├── tsconfig.json          # gom 2 project bên dưới cho tsc -b
├── tsconfig.app.json      #   mã trong src/ (DOM, JSX, strict, noUncheckedIndexedAccess)
├── tsconfig.node.json     #   vite.config.ts
├── eslint.config.js       # ESLint flat config + rule project/no-comments
├── .prettierrc.json       # không dấu chấm phẩy, nháy đơn, rộng 100 cột
├── .gitattributes         # ép LF; mp4, png, jpg, webp, glb là binary
├── .env.example           # mẫu biến VITE_API_URL; bản thật là .env.local (git ignore)
├── vercel.json            # rewrite mọi đường dẫn về index.html cho SPA, xem features/deploy.md
├── public/                # file tĩnh Vite chép nguyên vào gốc bản build
│   ├── logo.png           # logo màn chính 288×288, cả huy hiệu, từ scripts/logo/logo3.png
│   ├── favicon-32.png     # icon tab, cắt sát đầu Sói và mặt nạ của logo3.png
│   ├── favicon-192.png    # icon tab độ phân giải cao, cùng vùng cắt
│   ├── apple-touch-icon.png # icon "Thêm vào Màn hình chính" trên iPhone, 180×180, huy hiệu trên nền xanh đêm
│   ├── fonts/             # 4 font OFL tự host, mỗi font một thư mục, xem features/stone-ui.md#font-chữ
│   ├── game-title.webp    # tên game dạng huy hiệu, từ scripts/logo/game-title.png
│   ├── intro-title.webp   # logo chữ vàng của màn intro, nền trong suốt, từ scripts/logo/intro-title.png
│   ├── ui/                # texture gỗ, đá, sắt, rêu và thanh phân cách Kenney CC0, xem features/stone-ui.md; ảnh giao diện ngoài phòng nén từ scripts/ui/ cùng tên: night-backdrop.webp (nền đêm), menu-button.webp (nút chữ), icon-button.webp (nút icon), night-panel.webp (bảng dọc), room-panel.webp (bảng ngang Tạo/Vào phòng), loading-room-1..11.webp (ảnh nền màn tải vào phòng; bản gốc PNG đã xóa ngày 2026-12-18, còn trong lịch sử git; xem room-loading-prompt.md), xem features/main-menu.md
│   ├── cutscenes/         # 14 video cutscene anh trai tạo, bản duy nhất trong repo, tên trùng cutscene.id, xem features/in-game.md
│   ├── music/             # nhạc nền anh trai gửi (menu, night, day, win_*), xem features/in-game.md#âm-thanh
│   ├── mascot/            # ảnh sói: lost.webp, error.webp (màn báo lỗi), rotate.webp (nhắc cầm dọc máy), xem mascot-prompt.md
│   ├── cover.webp         # ảnh bìa động cũ, không còn dùng từ 2026-12-18, chờ anh trai quyết định, xem features/cover.md
│   ├── cards/             # ảnh thẻ vai anh trai tạo: back.webp + 9 vai, WebP 1024×1536, xem card-art-prompt.md
│   └── models/            # model GLB CC0 của Kenney, xem features/village-scene.md
│       ├── town/          #   Fantasy Town Kit: nhà, cây, đá, đèn lồng
│       ├── forest/        #   Mini Forest: thông, lều, chòi, cầu, cờ, đá bờ sông, thảm cỏ
│       └── characters/    #   Mini Characters: 13 nhân vật có hoạt ảnh
├── scripts/
│   ├── logo/              # logo gốc anh trai tạo: logo3.png (make-icons.ps1 dùng), game-title.png (tên game), intro-title.png (logo màn intro)
│   ├── ui/                # ảnh giao diện gốc anh trai tạo, không vào bản build: night-backdrop.png, menu-button.png, icon-button.png, night-panel.png, room-panel.png; bản web cùng tên nằm ở public/ui/
│   ├── make-icons.ps1     # tạo lại logo và các icon trong public/ từ logo3.png (Windows PowerShell)
│   ├── make-ui-textures.mjs # vẽ lại texture khung và nút trong public/ui/ (node)
│   └── sync-protocol.mjs  # pnpm sync:protocol: chép kiểu ts-rs từ ../masoibipbom-BE/bindings
├── .agents/skills/react-frontend/  # skill cho AI agent: quy trình, client realtime, video/âm thanh iOS, cảnh 3D, kiểm thử
└── src/
    ├── main.tsx           # điểm vào: gắn App vào #root, nạp CSS toàn cục, gọi blockZoom() và blockSwipeNavigation()
    ├── App.tsx            # router + HistoryGuard + nền theo đường dẫn (cảnh 3D nạp lazy chỉ ở /room/, three.js nằm ở chunk riêng; nơi khác là nền đêm) + màn intro + RotateNotice; báo lỗi khi thiếu VITE_API_URL
    ├── vite-env.d.ts      # khai kiểu cho import.meta.env.VITE_API_URL
    ├── css-vars.d.ts      # thêm biến CSS --fill vào CSSProperties của React (thanh âm lượng)
    ├── config.ts          # resolveEndpoints: URL HTTP và WebSocket của BE
    ├── protocol/
    │   ├── generated/     # kiểu sinh bởi ts-rs từ BE, không sửa tay, không lint/format
    │   ├── constants.ts   # PROTOCOL_VERSION, mã đóng, heartbeat, backoff, hạn chờ lệnh
    │   └── guards.ts      # kiểm tra nông message và response nhận từ mạng
    ├── net/
    │   ├── http.ts        # tạo phòng, vào phòng, xem phòng, gửi/xóa/tải ảnh mặt
    │   ├── credentials.ts # lưu token theo mã phòng trong localStorage
    │   ├── connection.ts  # WebSocket: auth, ping, req_id, mã đóng, kết nối lại, resume
    │   ├── wake.ts        # nghe trang hiện lại / có mạng để gọi resume
    │   └── room-session.ts # nối kết nối với store, xóa token khi phiên kết thúc
    ├── store/
    │   ├── room-store.ts  # store zustand của phòng + hook useRoom
    │   └── clock.ts       # độ lệch đồng hồ, thời gian còn lại của pha (có tính cutscene)
    ├── app/
    │   ├── services.ts    # roomsApi và credentialStore dùng chung cho các màn hình
    │   ├── no-zoom.ts     # blockZoom: chặn cử chỉ chụm và Ctrl + cuộn, xem features/no-zoom.md
    │   ├── no-swipe.ts    # blockSwipeNavigation: chặn chạm sát mép và kéo xuống tải lại, xem features/swipe-lock.md
    │   ├── history-guard.ts # đẩy mục lịch sử trùng URL để Back không rời trang, xem features/swipe-lock.md
    │   ├── orientation.ts # nhận biết điện thoại nằm ngang, thử khóa hướng dọc, xem features/cover.md
    │   ├── RotateNotice.tsx # lớp phủ nhắc cầm dọc máy
    │   ├── SettingsButton.tsx # nút bánh răng và lớp phủ Cài đặt: âm lượng Nhạc/Hiệu ứng, thanh kéo đồ họa 5 nấc, xem features/settings.md
    │   ├── HistoryGuard.tsx # gắn history-guard theo location của react-router
    │   ├── shown-page.ts      # đường dẫn của trang đang hiện, để chọn nền đêm hay làng
    │   └── PageTransition.tsx # giữ trang cũ tới khi hiệu ứng đóng xong, xem features/motion.md
    ├── cover/             # màn intro khi mở game: khi nào hiện, logo và dòng chạm để vào, thứ tự bìa → màn tải → menu (start-flow.ts) và menu hiện dần (MenuReveal), xem features/cover.md
    ├── backdrop/          # nền đêm dùng chung ngoài phòng (NightBackdrop), hạt bay canvas (embers.ts, EmberCanvas.tsx), useNightTheme (night-theme.ts), khung logo chung của intro và menu (TitleStage), xem features/main-menu.md
    ├── lobby/             # logic thuần của F2: kiểm tra tên/mã phòng, câu báo lỗi, nhãn và giới hạn cài đặt
    ├── game/              # logic thuần của F3: nhãn vai/pha/mode túi mù, lệnh theo prompt, hình học bánh xe quay (spin.ts), gom phiếu, quyền quản trò, khi nào xem lại vai, nội dung thư viện vai trò, useNow
    ├── loading/           # hai màn tải (mở game, vào phòng): khung chung TipLoading, mẹo và nhịp chuyển ảnh, các cặp ảnh–mẹo màn vào phòng (room-slides), danh sách asset, tải trước có giới hạn video song song, store tiến độ, xem features/loading-screen.md
    ├── faces/             # ảnh mặt người chơi: crop, nén JPEG, tải ảnh theo state, mặt nạ trên đầu nhân vật, nút ở lobby, xem features/player-faces.md
    ├── chat/              # chat mẫu: chữ của 12 câu, quyền gửi, vị trí bảng và bong bóng, hẹn giờ xóa, xem features/quick-chat.md
    ├── film/              # cuốn phim sự thật: dựng kịch bản, store, khi nào tự chiếu, màn chiếu, xem features/truth-film.md
    ├── cutscene/          # CutsceneStage (phát video, nối tiếng video vào engine), danh sách cutscene
    ├── audio/             # AudioProvider (một engine cho cả app), SoundToggle (icon loa), âm lượng lưu trên máy (volume.ts), Web Audio: tiếng bấm và âm báo chat tự tạo, nhạc nền theo màn và pha
    ├── components/        # Button, HoldButton, Field/ErrorText, Screen/Panel, Title/Heading, GameTitle (huy hiệu, hiện không dùng), Dialog (khung đá nổi), QrCode, Portrait (chân dung), SkullIcon, Mascot, Collapse, hook hiệu ứng GSAP trong motion.ts và hook vuốt tay nắm sheet swipe-toggle.ts (giao diện đá rêu)
    ├── screens/
    │   ├── HomeScreen.tsx #   /: menu chính (Tạo phòng, Vào phòng, Thư viện vai trò, Cài đặt), khung đá nhập tên hoặc mã, xem features/main-menu.md
    │   ├── JoinScreen.tsx #   /join/:code: xem phòng, nhập tên
    │   ├── roles/         #   /roles: thư viện vai trò, và nút mở thư viện dạng lớp phủ trong phòng, xem features/role-library.md
    │   └── room/          #   /room/:code: màn tải asset, kết nối, phòng chờ, cài đặt, bảng chọn vai (RolePicker) và dải vai (RoleStrip), đầu trang có mã QR mời vào phòng, cử chỉ chỉnh camera (xoay, nghiêng, chụm zoom) và nút về góc gốc cảnh (SceneControls), thông báo kết thúc phiên, useCommand
    │       └── game/      #     màn hình trong ván: sheet pha, chọn mục tiêu, bánh xe quay (SpinPrompt, SpinWheel), bỏ phiếu, tạm dừng, quản trò, hết ván
    ├── scene/             # cảnh làng 3D (R3F + drei): lửa trại, làng, nhân vật, chụp chân dung, bố trí, camera (toàn cảnh lúc tải rồi lướt vào, thu phóng, vuốt xoay), bóng đổ và hậu kỳ, rừng và sông, đường gạch, giếng, cầu, cổng và hàng rào, đèn đêm, NPC cầm đuốc, lính canh, gia súc, gió và sương, núi và đổi màu gothic cho model làng, ngày/đêm và chu kỳ ngày ở phòng chờ, không khí khi hết ván, thẻ vai lật 3D (nạp lazy qua LazyRoleCard3D), 5 mức đồ họa (graphics-quality.ts), gom model thành InstancedMesh (model-instances.ts), né bong bóng chat (chat-bubbles.ts)
    ├── test/              # dữ liệu mẫu StateView, PlayerView và socket giả cho test
    └── styles/
        ├── tokens.css     # bảng màu và font dùng chung (biến CSS)
        ├── fonts.css      # @font-face của 4 font, chia theo unicode-range
        └── global.css     # reset tối thiểu, nền đêm, chữ màu trăng, font chung, touch-action: manipulation
```

## Phân lớp

- **`protocol`**: kiểu sinh từ BE, hằng số giao thức và kiểm tra dữ liệu nhận từ mạng. Không làm I/O.
- **`net`**: mọi I/O với BE (HTTP, WebSocket) và `localStorage`. Không biết React.
- **`store`**: trạng thái phòng (zustand) và tính toán thuần trên trạng thái đó (đồng hồ). Màn hình đọc qua `useRoom`.
- **`lobby`**: hàm thuần cho màn hình phòng chờ (kiểm tra sớm, câu chữ, giới hạn cài đặt). Không làm I/O, không biết React.
- **`game`**: hàm thuần cho màn hình trong ván (câu chữ, dựng lệnh từ lựa chọn, gom phiếu để hiển thị, nút quản trò nào hiện). Không làm I/O; riêng `use-now.ts` là hook React.
- **`cutscene`**: phát video theo hàng đợi trong store, bật/tắt tiếng. Không gửi lệnh, không chuyển pha theo video.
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
    store -->|cutscenes| cutscene["cutscene/ (video)"]
```

Luồng dữ liệu chi tiết: [features/room-connection.md](features/room-connection.md), [features/lobby.md](features/lobby.md), [features/village-scene.md](features/village-scene.md), [features/in-game.md](features/in-game.md).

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

| Gói                                                          | Dùng ở                                                                                                                            |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `react-router`                                               | `App.tsx`, các màn hình (`BrowserRouter`, `Routes`, `useParams`, `useNavigate`)                                                   |
| `zustand`                                                    | `store/`                                                                                                                          |
| `three`, `@react-three/fiber`                                | `scene/`                                                                                                                          |
| `@react-three/drei` 10.7.9                                   | `scene/`: `useGLTF`, `Clone`, `useAnimations`, `Html`, `Stars` (anh trai duyệt ngày 2026-12-14)                                   |
| `uqr` 0.1.3                                                  | `components/QrCode.tsx`: mã hóa QR, FE tự vẽ SVG (anh trai duyệt ngày 2026-12-14)                                                 |
| `gsap` 3.15.1                                                | `components/motion.ts` (thu/mở, lớp phủ, chuyển trang), `scene/Gathering.tsx` (camera lướt vào); anh trai yêu cầu ngày 2026-12-15 |
| `@react-three/postprocessing` 3.2.2, `postprocessing` 6.39.6 | `scene/Effects.tsx`: bloom ánh lửa, tone mapping ACES, vignette, SMAA (anh trai duyệt ngày 2026-12-15)                            |

## Video và logo của anh trai

- Logo trong `scripts/logo/`: từ ngày 2026-12-15 dùng `logo3.png` (huy hiệu tròn, Sói trùm áo choàng hạ mặt nạ người, cùng phong cách thẻ bài). Màn chính hiện cả huy hiệu; icon tab cắt sát đầu Sói và mặt nạ vì cả huy hiệu ở cỡ 32px bị rối; icon iPhone đặt huy hiệu trên nền xanh đêm vì iOS tô nền trong suốt thành màu đen. Hai bản hoạt hình cũ `logo.png`, `logo2.png` đã xóa ngày 2026-12-15 theo ý anh trai; lấy lại được từ lịch sử git. Các file trong `public/` được tạo bằng `powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1`; đổi logo thì sửa tên file và vùng cắt trong script, chạy lại, rồi tăng số `?v=` của ba icon trong `index.html` để trình duyệt không dùng icon cũ trong cache.
- 14 video cutscene trong `public/cutscenes/` (`<cutscene.id>.mp4`, khớp danh sách `cutscene.id` trong giao thức của BE). Thư mục `assets/` cũ (chứa bản trùng của video và logo) đã bỏ ngày 2026-12-14 theo ý anh trai; lấy lại được từ lịch sử git.
