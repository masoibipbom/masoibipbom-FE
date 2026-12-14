# Cảnh làng 3D

> **Trạng thái:** có từ F2, dùng làm nền cho mọi màn hình. F3 thêm ánh sáng ngày/đêm và nhân vật chết; F4 cho cảnh ngừng vẽ lúc chiếu cutscene. Đã xem ảnh chụp từ Chrome headless (màn 390×844, WebGL bằng SwiftShader) với 5 người chơi thật qua BE. **Chưa thử trên iPhone**, nên hiệu năng chưa đo.

## Mục đích

Một bãi lửa trại giữa làng ban đêm. Người trong phòng ngồi thành vòng quanh lửa, quản trò đứng ngoài thì đứng phía sau. Cảnh chỉ hiển thị điều `state` công khai: tên, ghế, ai là chủ phòng, ai đang kết nối, ai còn sống, pha ngày hay đêm. Ngày/đêm và người chết có từ F3 ([in-game.md](in-game.md#cảnh-3d)); lật thẻ vai 3D có từ F4 nhưng nằm ở canvas riêng của màn xem vai (`RoleCard3D`).

## Thành phần

| File                                                   | Việc                                                                                                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [VillageScene.tsx](../../src/scene/VillageScene.tsx)   | `<Canvas>` cố định phủ màn hình, `pointer-events: none`; mặt đất                                                                                                        |
| [Daylight.tsx](../../src/scene/Daylight.tsx)           | Nền, sương, đèn trời, sao; chuyển dần giữa đêm và ngày theo `phase.kind`                                                                                                |
| [Undergrowth.tsx](../../src/scene/Undergrowth.tsx)     | Bụi cỏ (mỗi bụi 7 lá tam giác, hình học từ `grass-tuft.ts`), hoa, bụi cây, gốc cây dựng bằng khối hình học (mỗi loại một `InstancedMesh`) và đom đóm ban đêm (`Points`) |
| [Campfire.tsx](../../src/scene/Campfire.tsx)           | Đống lửa dựng bằng khối: khúc gỗ, vòng đá, ngọn lửa và đèn điểm nhấp nháy                                                                                               |
| [Village.tsx](../../src/scene/Village.tsx)             | Nhà, cây, đá, đèn lồng từ model GLB, vị trí cố định theo seed                                                                                                           |
| [Gathering.tsx](../../src/scene/Gathering.tsx)         | Đọc `players` từ store, xếp chỗ ngồi, điều khiển camera                                                                                                                 |
| [Avatar.tsx](../../src/scene/Avatar.tsx)               | Một nhân vật GLB có hoạt ảnh `sit`, `idle` hoặc `die` (người chết), nhãn tên bằng `Html`                                                                                |
| [layout.ts](../../src/scene/layout.ts)                 | Hàm thuần: bán kính vòng, vị trí ghế, khoảng cách camera theo tỉ lệ màn hình, vị trí nhà cây                                                                            |
| [characters.ts](../../src/scene/characters.ts)         | Ghế → nhân vật                                                                                                                                                          |
| [village-models.ts](../../src/scene/village-models.ts) | Danh sách model làng và nạp trước                                                                                                                                       |
| [RoleCard3D.tsx](../../src/scene/RoleCard3D.tsx)       | Thẻ vai lật 3D ở màn xem vai, canvas riêng, không thuộc cảnh làng                                                                                                       |
| [palette.ts](../../src/scene/palette.ts)               | Đọc màu từ biến CSS trong `tokens.css`, để cảnh và giao diện dùng chung một bảng màu                                                                                    |

## Quy tắc bố trí

- **Chỗ ngồi:** người chơi (không phải quản trò đứng ngoài) xếp theo `seat`, đều quanh vòng tròn, ghế đầu ở phía xa camera, mọi người quay mặt vào lửa. Bán kính `max(2.2, số người × 1.25 / 2π)` để 15 người không chạm nhau.
- **Quản trò đứng ngoài** (`is_spectator`) đứng phía sau vòng, hoạt ảnh `idle`.
- **Nhân vật theo ghế** (anh trai chốt ngày 2026-12-14): ghế `n` dùng nhân vật thứ `n mod 13`. Trên mọi máy giống nhau, không trùng khi phòng ≤ 13 người. Ở lobby có người rời thì ghế dồn lên nên người vào sau đổi nhân vật; trong ván ghế không đổi.
- **Mất kết nối:** nhân vật mờ đi (độ trong 0.35), nhãn tên nhạt.
- **Nhãn tên:** chấm vàng là chủ phòng, nền vàng là chính mình.
- **Khoảng trống phía camera:** nhà, cây, đá, đèn lồng chỉ đặt ngoài cung ±1 rad quanh hướng camera, để không che đống lửa.
- **Phiên kết thúc** (`end` khác `null`): không hiện nhân vật nào.
- **Camera:** góc nhìn từ trên xuống khoảng 35°. Khoảng cách tính theo tỉ lệ khung hình để cả vòng vừa bề ngang màn hình dọc; điểm nhìn hạ thấp để đống lửa nằm ở nửa trên, chừa chỗ cho bảng phía dưới. Đổi số người thì camera trượt mượt tới vị trí mới.

## Model và giấy phép

Tất cả từ [Kenney](https://kenney.nl), giấy phép **CC0** (bản `License.txt` đi kèm trong từng thư mục). Anh trai tải tay ngày 2026-12-14 và duyệt danh sách file.

| Thư mục                     | Pack                 | File                                                                                                                                                          | Dung lượng |
| --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `public/models/town/`       | Fantasy Town Kit 2.0 | `wall-wood`, `wall-wood-door`, `wall-wood-window-shutters`, `roof-point`, `roof-high-point`, 4 loại cây, 2 loại đá, `lantern`, `fence`, `cart`, `stall-bench` | ~0,3 MB    |
| `public/models/characters/` | Mini Characters 2.0  | `character-female-a`…`f`, `character-male-a`…`g` (13 người thường)                                                                                            | ~3,2 MB    |

- `public/models/town/Textures/colormap.png` thật ra là file **`variation-a.png`** của pack (mái xanh dương/tím), đổi tên vì GLB trỏ cứng tới `Textures/colormap.png` (anh trai chọn màu này ngày 2026-12-14).
- `fence`, `cart`, `stall-bench`: từ 2026-12-14 đã dùng (anh trai yêu cầu cảnh bớt trống). `villageExtras` đặt 3 đoạn hàng rào (mỗi đoạn 2 tấm) ở khe giữa các nhà, bán kính 10,5; 2 ghế dài ở bán kính 6,8 và 1 xe kéo ở bán kính 8, đều nằm trong cung mở, không lấn vòng ngồi.
- Không dùng các nhân vật alien, robot, zombie, knight, soldier, raider, worker vì dễ bị hiểu là gợi ý vai hoặc trạng thái chết.
- Mỗi nhân vật có 32 hoạt ảnh (`idle`, `sit`, `die`, `emote-yes`…). Đang dùng `sit`, `idle`, `die`.
- Nhà ghép từ 4 mảnh tường 1 ô và một mái, phóng to 1.8 lần, cửa quay vào lửa.

## Tài nguyên và hiệu năng

- Model nạp bằng `useGLTF` của drei với `useDraco = false`, `useMeshopt = false` để không tải bộ giải nén từ CDN. Model làng được nạp trước lúc tải trang; nhân vật chỉ nạp khi có người ngồi ghế tương ứng.
- Model nằm trong bộ nhớ đệm của `useGLTF` suốt phiên chơi, không giải phóng. Mỗi `Avatar` clone khung xương (`SkeletonUtils.clone`) và clone material để chỉnh độ trong riêng; material clone được `dispose()` khi avatar bị gỡ, texture dùng chung không bị giải phóng.
- `dpr` tối đa 2. Không đổ bóng. Một đèn điểm (lửa), một đèn bán cầu, một đèn hướng. Chuyển ngày/đêm chỉ đổi màu và cường độ của các đèn này, không thêm đèn.
- Khi hàng đợi cutscene khác rỗng, `<Canvas frameloop="never">`: video phủ toàn màn nên không cần vẽ cảnh.
- Ước tính draw call: làng khoảng 80, mỗi nhân vật 2. Từ 2026-12-14 thêm khoảng 15 (hàng rào, ghế, xe kéo) và 5 cho lớp cỏ cây (4 `InstancedMesh`: 180 bụi cỏ, 110 bông hoa, 60 bụi cây, 10 gốc cây; 1 `Points` 36 đom đóm). Chưa đo trên iPhone.
- Cũng ngày 2026-12-14, anh trai thấy cảnh nhiều đá quá nên Claude đổi như sau. Cỏ trước đây là 440 khối chóp xanh đậm, nhìn như hòn đá; nay là 180 bụi, mỗi bụi 7 lá mảnh, cao 0,32–0,55 (trước khi nhân `baseScale` 1,3), nghiêng ra ngoài, vẽ hai mặt (`DoubleSide`). Đá Kenney giảm từ 6 còn 2. Đá được sinh sau cùng trong `villageProps` nên vị trí nhà, cây, đèn lồng không đổi. Bụi cây đổi sang `icosahedronGeometry` chi tiết 1 cho tròn mềm hơn.
- Cỏ cây là vật thấp nên `groundScatter` rải khắp vòng tròn, kể cả phía camera; cỏ dày hơn ở vành gần lửa (bán kính 3,5–7,5) vì đó là phần camera thấy rõ nhất. Màu lấy từ `moss`, `moss-deep`, `sunrise`, `dawn`, `moonlight`, `amber`, `wood` trong `tokens.css`. Đom đóm dùng màu `sunrise`, chỉ hiện ban đêm (`isDaytime`). Không dùng màu `wolf` hay `lovers` để cảnh không gợi ý vai.

## Kiểm thử

- `scene/layout.test.ts`: ghế đầu ở phía sau và quay vào lửa, 15 ghế không chạm nhau, camera lùi xa hơn khi màn hình dọc, vị trí làng cố định theo seed và không lấn vào vòng ngồi.
- `scene/characters.test.ts`: 13 ghế đầu có 13 nhân vật khác nhau, vòng lại từ ghế 14.
- Phần render chưa có test tự động (cần WebGL).

## Giới hạn

- Mới xem qua ảnh chụp headless; màu và độ sáng trên màn iPhone có thể khác.
- Chưa đo FPS, nhiệt độ máy trên iPhone. Từ F4 cảnh ngừng vẽ trong lúc phát cutscene.
- Nhà chưa gộp mesh hay instancing; làm khi đo thấy chậm.
