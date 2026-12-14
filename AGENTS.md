# Hướng dẫn dành cho AI trong dự án frontend

## Cách giao tiếp

**Áp dụng cho mọi tác nhân AI khi giao tiếp trong dự án này**

- **Gọi người dùng là "anh trai"** trong mọi câu hỏi và câu trả lời, dù đang trao đổi kỹ thuật hay trò chuyện thông thường.
- **Tác nhân AI tự xưng bằng tên mô hình đang chạy** (chẳng hạn "Claude Sonnet 5", "Claude Haiku 4.5", "Claude Opus 5") để người dùng biết mình đang làm việc với mô hình nào. Tránh tự xưng chung chung là "tôi".
- Áp dụng quy tắc này nhất quán, kể cả với các tác nhân AI được tạo để thực hiện công việc con.
- Nếu không biết chính xác tên mô hình, nói rõ điều đó; không tự đoán hoặc giả nhận tên mô hình.
- Mặc định trả lời bằng tiếng Việt; giữ nguyên thuật ngữ kỹ thuật khi cần để tránh hiểu sai.
- Khi cần anh trai quyết định, hỏi bằng trắc nghiệm, đặt phương án đề xuất lên đầu.

## CẤM đoán mò

**Quy tắc bắt buộc, ưu tiên cao hơn mọi hướng dẫn "tự suy luận" khác trong repository.**

- **Không biết thì phải hỏi anh trai.** Không tự đoán luật chơi, hành vi mong muốn, quyết định thiết kế, giao diện, hạ tầng hay ý định của anh trai.
- **Không bịa** tên hàm, API, gói npm, phiên bản, field, endpoint, biến môi trường, số liệu hay kết quả kiểm thử. Điều gì chưa kiểm chứng thì không khẳng định.
- Điều có thể tự kiểm chứng thì kiểm chứng trước khi dùng: đọc mã, `package.json`/`pnpm-lock.yaml`, README của gói trong `node_modules`, tài liệu chính thức, `npm view`, hoặc tài liệu của repo BE. Không kiểm chứng được thì hỏi.
- Khi trả lời, tách rõ điều **đã kiểm chứng** (kèm nguồn) với điều **chưa chắc**.
- Nếu cần nêu giả định để trao đổi, ghi rõ **"GIẢ ĐỊNH, cần anh trai xác nhận"**. Không triển khai mã hay tài liệu dựa trên giả định chưa được xác nhận.
- Gặp nhiều điểm chưa rõ thì gom thành danh sách câu hỏi cụ thể, kèm phương án gợi ý nếu có, thay vì tự chọn một phương án.

## Tổng quan dự án

Frontend cho game **Ma Sói Bịp Bợm**: webview màn hình dọc, mỗi người chơi một điện thoại, cả nhóm ngồi chung một chỗ. Thiết bị mục tiêu là iPhone 12 Pro trở lên (Safari/WebKit). Deploy lên Vercel.

Các lựa chọn dưới đây **đã được anh trai chốt ngày 2026-12-14**. Không đổi hay thêm thư viện lõi khi anh trai chưa đồng ý.

| Thành phần             | Lựa chọn                                                                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ngôn ngữ               | TypeScript 6.0 (ghim 6.0.x vì `typescript-eslint` 8.75 chỉ hỗ trợ `<6.1.0`)                                                                                                                                                     |
| UI                     | React 19 + Vite 8                                                                                                                                                                                                               |
| 3D                     | Three.js qua React Three Fiber + `@react-three/drei`. Làm cảnh 3D ngay từ đầu: làng low-poly, đống lửa, avatar chibi ngồi quanh, chuyển ngày/đêm bằng ánh sáng, lật thẻ vai 3D, model GLB CC0 của Kenney trong `public/models/` |
| QR                     | `uqr` (mã hóa), FE tự vẽ SVG                                                                                                                                                                                                    |
| Cutscene               | Video MP4 do anh trai tạo, phát bằng thẻ `<video>`                                                                                                                                                                              |
| Định tuyến             | `react-router`                                                                                                                                                                                                                  |
| Trạng thái             | `zustand`                                                                                                                                                                                                                       |
| CSS                    | CSS Modules; bảng màu là biến CSS trong [src/styles/tokens.css](src/styles/tokens.css)                                                                                                                                          |
| Lint, format, test     | ESLint + Prettier + Vitest                                                                                                                                                                                                      |
| Gói                    | pnpm 12                                                                                                                                                                                                                         |
| Kiểu message WebSocket | Sinh bằng crate `ts-rs` từ BE vào `src/protocol/generated/`, cập nhật bằng `pnpm sync:protocol`                                                                                                                                 |

Phiên bản từng gói được ghim chính xác trong [package.json](package.json). Không tự nâng cấp hàng loạt.

- Cấu trúc thư mục: [docs/project-structure.md](docs/project-structure.md).
- Thành phần dùng chung: [docs/shared-functions.md](docs/shared-functions.md).
- Tài liệu tính năng: [docs/features/](docs/features/).
- Hướng dẫn cài đặt và chạy: [README.md](README.md).

### Nguồn sự thật nằm ở repo BE

Repo BE nằm cạnh repo này: `../masoibipbom-BE`. Luật chơi và hợp đồng với server **chỉ được mô tả ở BE**, FE không chép lại:

- Luật chơi: `../masoibipbom-BE/docs/game-rules.md`.
- HTTP phòng chơi: `../masoibipbom-BE/docs/features/rooms.md`.
- Giao thức WebSocket (message, `state`, mã lỗi, mã đóng, cutscene): `../masoibipbom-BE/docs/features/realtime-protocol.md`.
- Quy cách video cutscene và bảng màu: `../masoibipbom-BE/docs/cutscene-prompt.md`.

Đọc các tài liệu trên trước khi làm tính năng liên quan. Thấy FE cần một hành vi mà BE chưa có thì hỏi anh trai, không tự chế ở FE.

### Lệnh thường dùng

```bash
pnpm install          # cài gói theo pnpm-lock.yaml
pnpm dev              # chạy dev server ở http://localhost:5173
pnpm format:check     # kiểm tra định dạng (pnpm format để sửa)
pnpm lint             # ESLint, gồm rule cấm comment
pnpm typecheck        # tsc -b
pnpm test             # Vitest
pnpm build            # typecheck rồi build ra dist/
```

### Môi trường

- Máy dev chạy Windows, Node 24, pnpm 12.15. `package.json` khai báo `packageManager: pnpm@12.15.0` và `engines.node >=22.22.0` (yêu cầu của `react-router` 8).
- pnpm 12 mặc định chặn gói vừa phát hành, chưa qua thời gian chờ. Gặp chặn thì chọn bản cũ hơn đã qua thời gian chờ; **không** thêm `minimumReleaseAgeExclude` khi anh trai chưa đồng ý.
- Repo ép xuống dòng LF qua [.gitattributes](.gitattributes) để `prettier --check` không báo lỗi trên Windows.
- CORS và kiểm tra `Origin` của BE mặc định chỉ nhận `http://localhost:5173`, nên dev server dùng cổng cố định 5173 (`strictPort`). Mở từ điện thoại qua mạng LAN thì phải thêm origin đó vào `CORS_ALLOWED_ORIGINS` của BE.

### Quy ước riêng của dự án

- **Server quyết định mọi thứ.** FE chỉ hiển thị `state` server gửi xuống và gửi lệnh lên. Không tự suy luận thông tin bí mật (vai người khác, cặp đôi, kết quả đêm) và không tự tính luật thay server.
- **Kiểu sinh tự động:** không sửa tay `src/protocol/generated/`. Cần đổi hợp đồng thì sửa BE, chạy `cargo test` ở BE rồi `pnpm sync:protocol`. Dữ liệu từ mạng đi qua `protocol/guards.ts` trước khi dùng.
- **Không comment trong code** (anh trai chốt ngày 2026-12-14): file `.ts` và `.tsx` không được chứa bất kỳ comment nào, kể cả `//`, `/* */`, JSDoc `/** */`. ESLint ép bằng rule `project/no-comments` viết trong [eslint.config.js](eslint.config.js). Lý do, bất biến và giới hạn ghi trong `docs/`. File cấu hình khác (`.gitattributes`, YAML…) giữ comment như thường.
- **Ngôn ngữ:** chữ trên giao diện, thông điệp lỗi và tài liệu viết tiếng Việt. Tên định danh trong code, tên file và route viết tiếng Anh.
- **CSS:** mỗi component một file `*.module.css`. Màu lấy từ biến trong `tokens.css`, không viết mã màu rời rạc.
- **Bí mật:** token phòng chỉ lưu trong `localStorage` theo mã phòng như giao thức quy định. Không log token, không đưa token lên URL.

### Git

- Chỉ commit hoặc push khi anh trai yêu cầu. Khi đang ở `main`, tạo nhánh mới trước khi commit.
- Không commit `node_modules/`, `dist/`, `.env` hoặc file chứa secrets. Commit `pnpm-lock.yaml`.
- Không sửa, đổi tên hay xóa video trong `public/cutscenes/` và logo trong `scripts/logo/` khi anh trai chưa đồng ý: đó là video và logo anh trai tự làm. Thư mục `assets/` cũ đã bỏ ngày 2026-12-14 (anh trai đồng ý); bản gốc còn trong lịch sử git.
- Thêm hoặc bỏ model trong `public/models/` cần anh trai duyệt; ghi nguồn và giấy phép vào [docs/features/village-scene.md](docs/features/village-scene.md).

## Phạm vi và thứ tự ưu tiên

- Tuân theo chỉ dẫn hệ thống, nhà phát triển và yêu cầu trực tiếp của anh trai; áp dụng hướng dẫn trong tệp này cho toàn bộ repository.
- Khi làm frontend, đọc và áp dụng [skill react-frontend](.agents/skills/react-frontend/SKILL.md). Đọc thêm các tài liệu tham chiếu được skill chỉ định theo nội dung công việc.
- Kiểm tra mã nguồn, `package.json`, lockfile và quy ước sẵn có trước khi thay đổi. Với phần mới chưa có tiền lệ (âm thanh, PWA, nén video…), không tự chọn thư viện hay kiến trúc khi chưa trao đổi với anh trai.
- Giữ thay đổi tập trung vào yêu cầu; không ghi đè hoặc xóa thay đổi của người khác. Không tự deploy hay gửi thông tin ra bên ngoài khi chưa được phép.

## Cách thực hiện

1. Xác định hành vi mong muốn, dữ liệu nhận từ server và các ràng buộc hiện có. Thông tin còn thiếu thì tự kiểm chứng từ mã và tài liệu của cả hai repo; không kiểm chứng được thì hỏi anh trai trước khi làm.
2. Ưu tiên giải pháp đơn giản, rõ ràng, phù hợp kiến trúc hiện hữu. Không thêm dependency hay lớp trừu tượng khi chưa có lý do cụ thể.
3. Với thay đổi hành vi hoặc logic quan trọng, bổ sung kiểm thử có ý nghĩa và chạy các bước kiểm tra. Với thay đổi tài liệu đơn thuần, kiểm tra nội dung, liên kết và định dạng.
4. Khi kết thúc, báo cho anh trai kết quả, cách kiểm tra đã chạy và giới hạn còn tồn tại. Không khẳng định đã kiểm thử, kể cả trên iPhone thật, nếu chưa thực hiện.

## Tài liệu bắt buộc

- Tài liệu là một phần của thay đổi: khi tạo hoặc sửa tính năng, thành phần dùng chung hay cấu trúc dự án, cập nhật tài liệu tương ứng trong cùng lần thực hiện. Không ghi hành vi dự kiến như thể đã được triển khai.
- Viết tài liệu bằng tiếng Việt. Không đưa token, URL có thông tin đăng nhập hay dữ liệu cá nhân thật vào tài liệu.
- Mỗi tính năng có tài liệu riêng tại `docs/features/<ten-tinh-nang>.md`: mục đích, màn hình và luồng chính, message WebSocket dùng tới (liên kết sang tài liệu BE, không chép lại), trạng thái lỗi và rớt mạng, cách kiểm thử, giới hạn.
- `docs/shared-functions.md` ghi các hook, store, component và tiện ích được nhiều nơi dùng lại: mục đích, vị trí, cách dùng, đầu vào/đầu ra, lỗi và tác dụng phụ.
- `docs/project-structure.md` giữ cây thư mục có chú thích và luồng dữ liệu chính. Cập nhật khi thêm, xóa hay di chuyển thư mục hoặc module quan trọng.
- `README.md` là cửa vào: giới thiệu, cài đặt, cách chạy, lệnh kiểm tra và liên kết sang `docs/`. Chi tiết nằm trong `docs/`.

## Kiểm thử và hoàn tất

- Kiểm thử hành vi quan trọng: xử lý `state`, kết nối lại, hàng đợi cutscene, ánh xạ lỗi. Ưu tiên test kiểm chứng kết quả quan sát được.
- Checklist hoàn tất cho thay đổi mã:
  1. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` và `pnpm build` đều qua.
  2. Tài liệu trong `docs/` đã được cập nhật nếu thay đổi có liên quan.
  3. Không file nào sắp commit chứa secrets.
  4. Hành vi phụ thuộc iOS (phát video có tiếng, `playsinline`, mở khóa âm thanh bằng chạm, safe area) ghi rõ đã thử trên iPhone thật hay chưa.

## Quy tắc TypeScript và React

- Bật `strict` và `noUncheckedIndexedAccess`. Không dùng `any`, không ép kiểu `as` để né lỗi kiểu; dữ liệu từ mạng phải được kiểm tra hoặc đi qua kiểu sinh từ BE.
- Không `throw` cho lỗi có thể xảy ra trong luồng chạy thường (mất mạng, server từ chối lệnh); hiển thị trạng thái lỗi cho người chơi.
- Dọn dẹp mọi tài nguyên trong effect: WebSocket, timer, listener, đối tượng Three.js (geometry, material, texture).
- Giữ cảnh 3D nhẹ cho iPhone: hạn chế draw call, dùng model low-poly, nén texture.
