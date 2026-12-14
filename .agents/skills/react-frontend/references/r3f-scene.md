# Cảnh 3D

Cảnh đã được anh trai duyệt: làng low-poly, đống lửa, avatar chibi ngồi quanh, chuyển ngày/đêm bằng ánh sáng, lật thẻ vai 3D, model GLB từ pack CC0. Dùng Three.js qua React Three Fiber và `@react-three/drei` (duyệt ngày 2026-12-14). Mã hiện có, model và giấy phép: `docs/features/village-scene.md`.

## Dữ liệu và trạng thái

- Cảnh đọc cùng store với giao diện 2D. Không giữ một bản trạng thái ván riêng trong cảnh.
- Cảnh chỉ thể hiện điều `state` công khai: người còn sống hay đã chết, pha ngày/đêm, ai đang kết nối. Không dùng vị trí, hiệu ứng hay hoạt cảnh để lộ vai hoặc hành động ban đêm.
- Màu ánh sáng và sương lấy theo bảng màu trong `src/styles/tokens.css`, cùng tông với video.

## Giải phóng tài nguyên

Đã kiểm chứng trong mã nguồn `@react-three/fiber` 9.8.2 (`removeChild`): khi component bị gỡ, R3F tự gọi `dispose()` cho object khai báo bằng JSX, **trừ** `<primitive object={...} />`, `THREE.Scene` và object đặt `dispose={null}`.

- `useGLTF` của drei: luôn truyền `useDraco = false`, `useMeshopt = false` (model hiện tại không nén) để không tải bộ giải nén từ CDN.
- Nhân vật có khung xương phải clone bằng `SkeletonUtils.clone`, không dùng `Clone` của drei hay `scene.clone()`.
- Model GLB gắn bằng `<primitive>` không được tự giải phóng. Hoặc giữ model trong bộ nhớ đệm suốt phiên chơi, hoặc tự gọi `dispose()` cho geometry, material và texture khi chắc không dùng lại.
- `material.dispose()` không giải phóng texture gắn vào nó; texture phải được giải phóng riêng.
- Dọn listener, `requestAnimationFrame` và timer tự tạo trong effect.

## Hiệu năng trên iPhone

- Ưu tiên model low-poly, gộp mesh tĩnh, dùng chung material, hạn chế số đèn có đổ bóng.
- Giới hạn tỉ lệ điểm ảnh của canvas thay vì dùng thẳng `devicePixelRatio` của iPhone. Chọn mức cụ thể sau khi đo trên máy thật.
- Video cutscene phát đè lên cảnh 3D: tạm dừng hoặc giảm tần suất vẽ cảnh trong lúc chiếu nếu đo thấy máy nóng hoặc giật.

## Model và giấy phép

- Chỉ dùng model có giấy phép rõ ràng, ưu tiên CC0. Ghi nguồn, tên pack, đường dẫn và giấy phép vào `docs/` khi thêm model.
- Kiểm tra dung lượng từng file GLB trước khi thêm; chưa có quy định nén model, hỏi anh trai trước khi thêm công cụ nén.
