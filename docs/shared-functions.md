# Thành phần dùng chung

> **Trạng thái:** chưa có hook, store hay component dùng chung. Mục này sẽ được bổ sung khi có.

## Bảng màu

[src/styles/tokens.css](../src/styles/tokens.css) khai báo biến CSS trên `:root`, được nạp một lần qua [global.css](../src/styles/global.css). Component dùng `var(--color-…)` trong file `*.module.css` của mình, không viết mã màu rời rạc.

Giá trị lấy từ bảng màu của cutscene trong tài liệu BE (`docs/cutscene-prompt.md`, mục _Bảng màu_), để giao diện cùng tông với video.

| Biến                | Mã        | Vai trò                              |
| ------------------- | --------- | ------------------------------------ |
| `--color-night`     | `#0B1426` | Nền đêm, nền ứng dụng, `theme-color` |
| `--color-night-mid` | `#1C3A5E` | Đêm, mảng giữa                       |
| `--color-moonlight` | `#C9D6E3` | Ánh trăng, màu chữ mặc định          |
| `--color-amber`     | `#E8A33D` | Ánh sáng ngày, đuốc, đèn lồng        |
| `--color-sunrise`   | `#F4C97A` | Nắng sớm                             |
| `--color-dawn`      | `#F2B48C` | Bình minh u ám                       |
| `--color-wolf`      | `#8B1E2D` | Điểm nhấn Sói                        |
| `--color-lovers`    | `#E57A9A` | Điểm nhấn Cặp đôi                    |
| `--color-wood`      | `#5A4632` | Gỗ, đất                              |
| `--color-mist`      | `#8C96A3` | Sương                                |
