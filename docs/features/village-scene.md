# Cảnh làng 3D

> **Trạng thái:** có từ F2, dùng làm nền cho mọi màn hình. F3 thêm ánh sáng ngày/đêm và nhân vật chết; F4 cho cảnh ngừng vẽ lúc chiếu cutscene. Đã xem ảnh chụp từ Chrome headless (màn 390×844, WebGL bằng SwiftShader) với 5 người chơi thật qua BE. **Chưa thử trên iPhone**, nên hiệu năng chưa đo.

## Mục đích

Một bãi lửa trại giữa làng ban đêm. Người trong phòng ngồi thành vòng quanh lửa, quản trò đứng ngoài thì đứng phía sau. Cảnh chỉ hiển thị điều `state` công khai: tên, ghế, ai là chủ phòng, ai đang kết nối, ai còn sống, pha ngày hay đêm. Ngày/đêm và người chết có từ F3 ([in-game.md](in-game.md#cảnh-3d)); lật thẻ vai 3D có từ F4 nhưng nằm ở canvas riêng của màn xem vai (`RoleCard3D`).

## Thành phần

| File                                                   | Việc                                                                                                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [VillageScene.tsx](../../src/scene/VillageScene.tsx)   | `<Canvas>` cố định phủ màn hình, `pointer-events: none`                                                                                                                 |
| [Ground.tsx](../../src/scene/Ground.tsx)               | Nền đất và quảng trường lát đá quanh lửa                                                                                                                                |
| [VillageLights.tsx](../../src/scene/VillageLights.tsx) | Cửa sổ sáng đèn, bóng đèn lồng và vũng sáng dưới đất                                                                                                                    |
| [Well.tsx](../../src/scene/Well.tsx)                   | Giếng đá dựng bằng khối                                                                                                                                                 |
| [Daylight.tsx](../../src/scene/Daylight.tsx)           | Nền, sương, đèn trời, sao; chuyển dần giữa đêm và ngày theo `phase.kind`; chu kỳ sáng, chiều, tối, khuya ở phòng chờ và màn tải                                         |
| [Undergrowth.tsx](../../src/scene/Undergrowth.tsx)     | Bụi cỏ (mỗi bụi 7 lá tam giác, hình học từ `grass-tuft.ts`), hoa, bụi cây, gốc cây dựng bằng khối hình học (mỗi loại một `InstancedMesh`) và đom đóm ban đêm (`Points`) |
| [Campfire.tsx](../../src/scene/Campfire.tsx)           | Đống lửa dựng bằng khối: khúc gỗ, vòng đá, ngọn lửa và đèn điểm nhấp nháy                                                                                               |
| [Village.tsx](../../src/scene/Village.tsx)             | Nhà, cây, đá, đèn lồng từ model GLB, vị trí cố định theo seed; từ 2026-12-15 thêm model Mini Forest và dòng sông                                                        |
| [Gathering.tsx](../../src/scene/Gathering.tsx)         | Đọc `players` từ store (từ phim khi đang chiếu phim), xếp chỗ ngồi, điều khiển camera (toàn cảnh lúc tải, lướt vào bằng GSAP)                                           |
| [Avatar.tsx](../../src/scene/Avatar.tsx)               | Một nhân vật GLB có hoạt ảnh `sit`, `idle` hoặc `die` (người chết), nhãn tên bằng `Html`                                                                                |
| [FilmLinks.tsx](../../src/scene/FilmLinks.tsx)         | Đường nối giữa hai nhân vật khi chiếu [cuốn phim sự thật](truth-film.md)                                                                                                |
| [layout.ts](../../src/scene/layout.ts)                 | Hàm thuần: bán kính vòng, vị trí ghế, khoảng cách camera theo tỉ lệ màn hình, vị trí nhà cây                                                                            |
| [characters.ts](../../src/scene/characters.ts)         | Ghế → nhân vật                                                                                                                                                          |
| [village-models.ts](../../src/scene/village-models.ts) | Danh sách model làng (`VILLAGE_MODELS`, màn tải asset cũng dùng) và nạp trước                                                                                           |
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
- **Camera:** góc nhìn từ trên xuống khoảng 35°. Khoảng cách tính theo tỉ lệ khung hình để cả vòng vừa bề ngang màn hình dọc; điểm nhìn hạ thấp để đống lửa nằm ở nửa trên, chừa chỗ cho bảng phía dưới. Đổi số người thì camera trượt mượt tới vị trí mới. Lúc màn tải đang hiện thì camera ở góc toàn cảnh, xem [Camera](#camera).

## Camera

Anh trai yêu cầu ngày 2026-12-15 và chốt: lúc màn tải đang hiện thì camera ở **xa, cao, xoay chậm quanh làng**; tải xong hoặc bấm **Vào luôn** thì camera **lướt trong 2,5 giây** về góc thường.

- [RoomScreen.tsx](../../src/screens/room/RoomScreen.tsx) gọi `setOverview(true)` khi màn tải đang hiện (có token, phiên chưa kết thúc, chưa có `state` hoặc asset chưa xong) và `setOverview(false)` khi màn tải tắt hoặc rời trang. Cờ nằm ở store [camera-mode.ts](../../src/scene/camera-mode.ts).
- Góc thường: hướng 0 (cộng góc xoay do vuốt, xem _Thu phóng và xoay_), góc ngẩng 0,62 rad (khoảng 35°), khoảng cách theo vòng ngồi nhân hệ số zoom. Điểm nhìn nâng thêm `GATHERING_LOOK_LIFT` (1,5) so với trước để camera hơi nghiêng lên (anh trai yêu cầu 2026-12-15): thấy được dãy nhà phía sau ngay dưới khung mã phòng, đống lửa thấp xuống một chút.
- Góc toàn cảnh: góc ngẩng 0,9 rad (khoảng 52°), khoảng cách đủ để khung hình chứa vùng rộng 24 đơn vị (`OVERVIEW_HALF_WIDTH` 12) quanh lửa, nhìn thẳng vào tâm làng, xoay một vòng trong 80 giây (`ORBIT_SECS`).
- Chuyển giữa hai góc: GSAP tween một hệ số trộn từ 0 tới 1 (hoặc ngược lại) trong `FLY_SECS` (2,5 giây), ease `power2.inOut`. Mỗi khung, `blendPose` trộn hướng, góc ngẩng, khoảng cách và độ cao điểm nhìn của hai góc theo hệ số đó. Hướng xoay được đưa về khoảng (−π, π] trước khi lướt về, để camera không quay thêm nhiều vòng.
- Nếu cờ đổi trước khung đầu tiên thì camera đặt thẳng vào góc đích, không lướt.
- Sương lùi xa thêm đúng bằng phần camera lùi ra (`fogRange`), để làng không chìm trong sương khi nhìn toàn cảnh.

Hàm thuần nằm ở [camera-path.ts](../../src/scene/camera-path.ts), có test ở `camera-path.test.ts`.

### Thu phóng và xoay

Anh trai yêu cầu ngày 2026-12-15 để ngắm cảnh làng, và chốt: có ở phòng chờ và trong ván; nút xếp dọc bên phải ngay trên nút chat; 4 nấc zoom, mỗi lần bấm camera lướt 0,6 giây, không lưu khi tải lại trang; vuốt trái/phải xoay trọn 360°, thả tay thì trôi nhẹ theo đà rồi dừng; có nút về góc gốc.

- [SceneControls.tsx](../../src/screens/room/SceneControls.tsx): 3 nút đá `size="sm"` chỉ có icon: **Phóng to**, **Thu nhỏ** (tự tắt ở nấc cuối), **Về góc nhìn gốc** (GSAP đưa góc xoay về 0 trong 0,8 giây, `RESET_SECS`; góc xoay được đưa về khoảng (−π, π] trước để không quay nhiều vòng). Khi chiếu cutscene thì video phủ lên trên nên không bấm được. Bảng dưới đang mở rộng thì cả cột nút ẩn cùng nút chat, thu xuống thì hiện lại (anh trai chốt ngày 2026-12-15); vuốt xoay vẫn dùng được.
- **Zoom:** store [camera-zoom.ts](../../src/scene/camera-zoom.ts) giữ nấc `level`; `ZOOM_STEPS` = 0,7 / 1 / 1,5 / 2,2 lần khoảng cách, mặc định nấc 1 (bằng khoảng cách cũ). `CameraRig` tween hệ số bằng GSAP trong `ZOOM_SECS` (0,6 giây, `power2.inOut`). Sương lùi theo phần camera lùi ra nên làng không chìm.
- **Xoay:** [use-scene-spin.ts](../../src/screens/room/use-scene-spin.ts) nghe `pointerdown/move/up/cancel` trên `window`, chỉ bắt đầu khi chạm trúng chính phần tử `<main>` của màn hình (vùng cảnh trống, không phải bảng, khung mã phòng hay nút). Cần kéo ngang ít nhất 8px và nhiều hơn kéo dọc (`isHorizontalSwipe`). Vuốt hết bề ngang màn hình thì xoay nửa vòng (`spinPerPixel`). Thả tay thì góc trôi tiếp với vận tốc giảm theo hàm mũ (`coast`, hệ số hãm 3,5/giây). Nếu dừng tay quá 100ms rồi mới thả thì không trôi. Trạng thái nằm trong đối tượng thường `cameraSpin` ([camera-spin.ts](../../src/scene/camera-spin.ts)) để đọc trong `useFrame` không gây render lại.
- **Tự xoay ở nấc xa nhất** (anh trai yêu cầu ngày 2026-12-15): thu nhỏ hết cỡ thì camera tự đi vòng quanh làng **theo chiều kim đồng hồ khi nhìn từ trên xuống**, một vòng 120 giây (`DRIFT_TURN_SECS`, Claude chọn), tăng và giảm tốc trong 2 giây (`DRIFT_RAMP_SECS`). Đang vuốt, đang trôi theo đà hoặc đang về góc gốc thì ngừng, xong thì xoay tiếp từ góc đó. Phóng to lại thì camera chậm dần rồi dừng ở góc đang đứng. Mỗi khung tính tối đa 0,1 giây (`MAX_DRIFT_DELTA`), nên sau khi chiếu video hay chuyển app camera không nhảy góc. Có ở phòng chờ, trong ván và cuốn phim. Đo trong trình duyệt ngày 2026-12-15: 0,052 rad/giây, bấm về góc gốc thì về 0 rồi xoay tiếp, phóng to thì dừng sau khoảng 2 giây.
- Trong lúc hook chạy, `<html>` có `data-scene-spin` và [global.css](../../src/styles/global.css) đặt `touch-action: pan-y` cho `main`, để trình duyệt không giành cử chỉ ngang (sẽ gây `pointercancel`). Trong `main` không có vùng cuộn ngang nào nên không ảnh hưởng chỗ khác.
- Rời trang phòng thì `RoomScreen` đặt lại zoom (`resetZoom`) và góc xoay (`stopSpin`).
- Ở một số góc xoay, nhà có thể che một phần đống lửa và người ngồi, vì làng chỉ chừa trống phía camera gốc (anh trai đã biết khi chọn xoay 360°).

Đã thử ngày 2026-12-15 bằng Chrome headless khổ 390×844 có giả lập cảm ứng (sự kiện chạm qua CDP): vùng trống trúng `MAIN`; vuốt trái làm camera quay rồi trôi nhẹ và dừng; vuốt dọc không xoay; nút về góc gốc đưa camera về chỗ cũ; zoom tắt đúng nút ở hai đầu; trang vẫn ở `/room/…`, không có lỗi console. **Chưa thử trên iPhone thật**, nhất là cử chỉ vuốt cạnh tranh với vuốt mép của Safari.

## Chu kỳ ngày ở phòng chờ

Anh trai yêu cầu ngày 2026-12-15 và chốt: một ngày trong game bằng 45 giây ngoài đời, lặp liên tục tới khi vào ván; bốn buổi dài bằng nhau, màu theo buổi, bắt đầu từ buổi sáng; chạy ở cả phòng chờ và màn tải.

- Chu kỳ bật khi `room.status` là `lobby` hoặc màn tải đang hiện. Khi bật hay tắt, cảnh chuyển dần trong 3 giây giữa chu kỳ và ánh sáng theo pha (`DAYLIGHT_TRANSITION_SECS`). Đồng hồ chu kỳ chỉ đặt lại về buổi sáng khi chu kỳ đã tắt hẳn.
- Mỗi buổi dài 11,25 giây. 60% đầu giữ nguyên màu buổi đó, 40% sau chuyển mượt (smoothstep) sang buổi kế (`cycleBlend` trong [day-cycle.ts](../../src/scene/day-cycle.ts)).
- Màu lấy từ `tokens.css`:

| Buổi                 | Trời                                                     | Ánh sáng trên / nắng                                      | Đất                         | Sao, đom đóm |
| -------------------- | -------------------------------------------------------- | --------------------------------------------------------- | --------------------------- | ------------ |
| Sáng (`morning`)     | `mist` pha 50% `sunrise`                                 | `moonlight` / `sunrise` pha 30% màu kia                   | `wood` pha 30% `stone-dark` | Không        |
| Chiều (`afternoon`)  | `mist` pha `sunrise` và `amber` (như ban ngày trong ván) | `moonlight` pha 70% `sunrise` / `sunrise` pha 25% `amber` | `wood` pha 30% `stone-dark` | Không        |
| Tối (`evening`)      | `night-mid` pha 35% `amber`                              | `amber`                                                   | `night` pha 40% `wood`      | Có           |
| Khuya (`late_night`) | `night` pha 35% `night-mid`, thêm chút `mist`            | `night-mid` pha 35% `moonlight` / `moonlight`             | `night` pha 30% `night-mid` | Có           |

- Mức tối của mỗi buổi (`nightness`: sáng 0, chiều 0, tối 0,6, khuya 1) được ghi vào `skyState` để sao và đom đóm hiện khi từ 0,5 trở lên.
- Không thêm đèn: chỉ đổi màu và cường độ đèn bán cầu, đèn hướng, nền và sương.
- **Ban ngày hổ phách mờ sương (anh trai duyệt ngày 2026-12-16):** thay cho trời vàng tươi `daylight` ngày 2026-12-15, để giống nắng xuyên sương trong cutscene. Cường độ đèn bán cầu / nắng: 1,9 / 3 buổi sáng, 2 / 3,6 buổi chiều, 1,5 / 1,4 buổi khuya. Token `--color-daylight` còn dùng cho đường nối trong [cuốn phim](truth-film.md).
- **Màu sương:** từ ngày 2026-12-16 sương luôn trùng màu trời, cả ngày lẫn đêm, nên phía xa chìm đều vào nền.
- **Đèn lửa ban ngày còn 30%** (`DAY_FIRE_SHARE` trong [Campfire.tsx](../../src/scene/Campfire.tsx), anh trai chốt): cường độ đèn lửa nhân `0,3 + 0,7 × nightness`, nên ban ngày lửa vẫn sáng và có quầng nhưng không hắt cam lên mặt đất; ban đêm giữ nguyên.

Đã xem ảnh chụp Chrome headless ngày 2026-12-15: buổi chiều sáng, buổi tối ngả đỏ cam, buổi khuya tối; màn tải thấy toàn cảnh làng và cảnh lướt vào giữa chừng, lúc tới nơi đúng góc thường. Không có lỗi console. **Chưa thử trên iPhone thật.**

## Bóng đổ và hậu kỳ

Anh trai yêu cầu ngày 2026-12-15 ("kỹ xảo đổ bóng… mượt và đẹp lên") và chọn: đổ bóng thật, bloom ánh lửa, vignette và khử răng cưa SMAA. Motion blur đã bỏ vì cả hai gói hậu kỳ đều không có hiệu ứng này (Claude đã kiểm danh sách export).

**Bóng đổ** (có sẵn trong three.js, hằng số ở [shadows.ts](../../src/scene/shadows.ts)):

- `<Canvas shadows="percentage">` (`PCFShadowMap`). three 0.187 đã bỏ `PCFSoftShadowMap`: đặt kiểu đó chỉ làm hiện cảnh báo rồi quay về PCF.
- **Đèn hướng** (nắng/trăng trong [Daylight.tsx](../../src/scene/Daylight.tsx)): bản đồ bóng 1024px, vùng bóng ±16 quanh đống lửa. Vật nằm ngoài vùng này không có bóng, nên ở góc toàn cảnh lúc tải, nhà và cây ở rìa có thể không có bóng.
- **Đèn lửa** (anh trai chọn thêm, [Campfire.tsx](../../src/scene/Campfire.tsx)): bóng của đèn điểm phải vẽ 6 mặt mỗi khung, nên chỉ dùng bản đồ 512px, tầm 16, và chỉ nhân vật đổ bóng với đèn này. Cách làm: camera bóng của đèn lửa chỉ thấy layer `FIRE_SHADOW_LAYER` (1); mesh nhân vật bật thêm layer đó, còn mọi vật khác chỉ ở layer 0. Ban đêm bóng người chơi hắt ra từ đống lửa.
- Vật đổ bóng (với đèn hướng): nhân vật, nhà, cây, đá, đèn lồng, hàng rào, ghế, xe kéo (qua `castShadow` của `Clone`), khúc gỗ và đá quanh lửa, bụi cây, gốc cây. Cỏ và hoa chỉ nhận bóng.
- Nhân vật mất kết nối (mờ đi) thì tắt bóng để không có bóng đậm dưới một hình mờ.

**Hậu kỳ** ([Effects.tsx](../../src/scene/Effects.tsx), gói `@react-three/postprocessing` 3.2.2 và `postprocessing` 6.39.6, anh trai duyệt ngày 2026-12-15), theo thứ tự:

1. `Bloom` (mipmap blur, ngưỡng độ sáng 1): chỉ ngọn lửa vượt ngưỡng vì màu lửa được nhân lên 4 lần (lõi 6 lần) và đặt `toneMapped={false}`. Đèn lồng, đom đóm, trời không bị bloom.
2. `ToneMapping` với `ToneMappingMode.ACES_FILMIC`. `EffectComposer` tắt tone mapping của renderer, nên phải thêm bước này. **Phải ghi rõ `mode`**: mã của `postprocessing` 6.39.6 mặc định là AgX (dù chú thích trong file kiểu ghi ACES), và AgX làm cảnh nhạt hẳn so với ACES mà R3F dùng trước đây.
3. `GradeEffect` ([grade-effect.ts](../../src/scene/grade-effect.ts), thêm ngày 2026-12-16): giảm bão hòa 22%, ngả vùng tối sang xanh `night-mid` và vùng sáng sang vàng `sunrise` (30%), thêm hạt phim nhẹ. Viết bằng lớp `Effect` của `postprocessing`, được gộp chung lượt vẽ với `ToneMapping` và `Vignette`.
4. `Vignette` (offset 0,32, darkness 0,55): tối dần ở mép.
5. `SMAA` thay cho MSAA (`multisampling={0}`).

**Màu sương:** qua `EffectComposer`, sương được trộn trong không gian tuyến tính cùng với màu nền, nên `Daylight` đặt `fog.color` đúng bằng màu trời. Bước `convertSRGBToLinear()` của bản 2026-12-15 đã bỏ ngày 2026-12-16 khi pha lại màu đêm.

Đã thử bằng Chrome headless ngày 2026-12-15 (khổ 390×844, phòng 6 người): so màu điểm ảnh với ảnh chụp không hậu kỳ để tìm ra hai lỗi trên; sau khi sửa, 4 buổi sáng, chiều, tối, khuya đúng màu, lửa có quầng sáng, ban đêm thấy rõ bóng người hắt ra từ lửa; không có lỗi console. **Chưa thử trên iPhone thật**, chưa đo FPS.

## Phong cách gothic của bản đồ

Anh trai yêu cầu ngày 2026-12-16 để bản đồ hợp với thẻ bài tarot và cutscene. Bối cảnh bám theo [style bible của cutscene](../../../masoibipbom-BE/docs/cutscene-prompt.md). Anh trai chốt **chỉ sửa bản đồ, model nhân vật giữ như cũ**: `Avatar.tsx`, file GLB và texture nhân vật không đổi. Nhân vật chỉ khác do ánh sáng và lớp chỉnh màu phủ cả khung hình.

- **Màu model làng và rừng:** [gothic-tint.ts](../../src/scene/gothic-tint.ts) đổi bảng màu của Kenney lúc chạy, không sửa file gốc. Mỗi màu được xếp theo sắc độ vào một nhóm (`stone`, `timber`, `leaf`, `thatch`, `shingle`) rồi đổi sang dải tối–sáng pha từ `tokens.css`: mái xanh dương thành mái phủ rêu, mái tím thành ván gỗ sẫm, tường cam thành gỗ cũ. [gothic-material.ts](../../src/scene/gothic-material.ts) vẽ lại `colormap.png` ở 256px một lần cho mỗi pack và dùng chung một material cho cả pack.
- **Nền:** quảng trường lát đá bán kính 12 (`SQUARE_RADIUS`), mép mờ dần vào nền đất. Texture đá vẽ bằng Canvas 2D 512px, lặp 10 lần; vị trí viên đá do hàm thuần `cobbles(seed)` trong [cobblestone.ts](../../src/scene/cobblestone.ts) tính. Cỏ trên phần lát đá giảm còn 40 bụi, hoa chuyển ra ngoài rìa quảng trường.
- **Giếng đá:** ở bán kính 7,8 ngay phía sau vòng ngồi, chỗ cũ của xe kéo; xe kéo dời sang bên phải (bán kính 8,4). Mọi khối gộp thành một geometry có màu theo đỉnh (`mergePainted`), nên chỉ tốn một draw call.
- **Đèn ban đêm:** mỗi nhà hai cửa sổ có khung gỗ, đèn lồng có bóng sáng và vũng sáng dưới đất. Tất cả là `InstancedMesh` với material không nhận sáng, đổi theo `skyState.nightness`; **không thêm đèn thật** nên không tốn thêm lượt tính sáng hay bóng.
- **Trăng:** góc camera nhìn xuống nên bầu trời không bao giờ lọt vào khung hình ở góc thường. Thay vào đó trăng tròn hiện dưới dạng bóng phản chiếu trên sông vào ban đêm ([River.tsx](../../src/scene/River.tsx)). Hình được kéo dài theo chiều sâu để nhìn từ góc gốc thì tròn; xoay camera thì thành hình bầu dục.
- **Lửa:** cường độ đèn tăng từ 18 lên 30 để ánh hổ phách hắt rõ lên đá.

Đã xem trong trình duyệt của app Claude ngày 2026-12-16 (390×844, dữ liệu phòng 8 người bơm thẳng vào store, không qua BE): ban đêm, ban ngày, buổi tối ở phòng chờ, góc xoay và góc toàn cảnh. Đo ban đêm trên máy dev (Intel Iris Xe), trước và sau: FPS 75 và 75 (có thể bị chặn bởi tần số quét), draw call mỗi khung 248 và 256, texture 71 và 58. **Chưa thử trên iPhone thật.**

## Rừng, sông, lều và chòi (Mini Forest)

Anh trai tải gói Kenney Mini Forest 1.0 ngày 2026-12-15, yêu cầu "cảnh quan đa dạng hơn" và duyệt 14 model: `tree`, `tree-high` (thông), `patch-grass`, `patch-dirt`, `plant`, `tent`, `fence` (hàng rào dây), `rocks-high`, `rocks-low`, `stones`, `bridge`, `flag`, `building-structure`, `building-roof`. Không lấy `character-archer`, `weapon-bow`, `weapon-arrow`, `target` vì dễ bị hiểu là gợi ý vai Thợ săn; không lấy `ladder`, `platform`, `building-platform`. Sau khi xem ảnh chụp, anh trai bỏ `patch-dirt` (miếng đất cam sáng, nhìn như bánh vuông trên nền đất đỏ), nên hiện còn 13 model.

Vị trí do hàm thuần `forestProps(seed, occupied)` trong [forest-layout.ts](../../src/scene/forest-layout.ts) tính, cố định theo seed `20261215`. Camera nhìn từ phía `+z`.

- **Sông** (anh trai chọn tự dựng vì gói không có model nước): [River.tsx](../../src/scene/River.tsx) dựng một dải nước low-poly chạy ngang phía sau làng, tâm ở `z = -15,5` uốn theo hình sin (`riverCenterZ`), rộng 2,6, dài 100. Màu nước là `night-mid` trộn 12% `moonlight`; dưới nước có dải bờ rộng thêm 0,6 mỗi bên, màu `moss-deep` trộn `wood`. Mặt nước gợn nhẹ: mỗi khung đổi độ cao của 260 đỉnh, không thêm draw call. Geometry được `dispose()` khi gỡ.
- **Cầu** bắc ngang sông ở `x = 3`, phóng 3,4 lần. Hai đoạn hàng rào dây ở bờ gần hai bên đầu cầu. Đá dọc hai bờ: 2 `rocks-low`, 2 `stones`, 1 `rocks-high` ở bờ xa. Cây cũ của làng nằm sát sông thì bị bỏ (`nearRiver`).
- **Chòi** (anh trai chọn khung + mái): `building-structure` và `building-roof` chồng lên nhau, phóng 2,2 lần, ở vành ngoài bán kính 12 phía bên trái camera; cạnh chòi có cờ. **Lều:** 2 cái ở bán kính 12,6, đặt sau khe giữa các nhà.
- **Thông:** tối đa 14 cây ở bán kính 13–22 trong cung mở; cây nào rơi vào sông hoặc cách vật đã có dưới 2,2 thì bỏ.
- **Vật thấp:** tối đa 9 thảm cỏ và 10 cây non rải ở bán kính 5–14, kể cả phía camera vì không che lửa. Vật thấp không đổ bóng, chỉ nhận bóng.
- Mỗi model là một mesh, nên số draw call tăng khoảng 50 (cùng các lượt vẽ bóng của vật đổ bóng). Chưa đo trên iPhone.

Đã xem ảnh chụp Chrome headless ngày 2026-12-15 ở góc toàn cảnh lúc tải và ở phòng chờ; không có lỗi console. Ở góc thường của phòng chờ, sông và phần lớn rừng nằm ngoài khung hình hoặc chìm trong sương; nhìn rõ nhất ở màn tải.

## Model và giấy phép

Tất cả từ [Kenney](https://kenney.nl), giấy phép **CC0** (bản `License.txt` đi kèm trong từng thư mục). Anh trai tải tay ngày 2026-12-14 (Mini Forest ngày 2026-12-15) và duyệt danh sách file.

| Thư mục                     | Pack                 | File                                                                                                                                                                                                                  | Dung lượng |
| --------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `public/models/town/`       | Fantasy Town Kit 2.0 | `wall-wood`, `wall-wood-door`, `wall-wood-window-shutters`, `roof-point`, `roof-high-point`, 4 loại cây, 2 loại đá, `lantern`, `fence`, `cart`, `stall-bench`                                                         | ~0,3 MB    |
| `public/models/forest/`     | Mini Forest 1.0      | `tree`, `tree-high`, `patch-grass`, `plant`, `tent`, `fence`, `rocks-high`, `rocks-low`, `stones`, `bridge`, `flag`, `building-structure`, `building-roof`, kèm `Textures/colormap.png` gốc của pack và `License.txt` | ~0,4 MB    |
| `public/models/characters/` | Mini Characters 2.0  | `character-female-a`…`f`, `character-male-a`…`g` (13 người thường)                                                                                                                                                    | ~3,2 MB    |

- `public/models/town/Textures/colormap.png` thật ra là file **`variation-a.png`** của pack (mái xanh dương/tím), đổi tên vì GLB trỏ cứng tới `Textures/colormap.png` (anh trai chọn ngày 2026-12-14). Từ 2026-12-16 màu này được đổi lúc chạy, xem [Phong cách gothic của bản đồ](#phong-cách-gothic-của-bản-đồ).
- `fence`, `cart`, `stall-bench`: từ 2026-12-14 đã dùng (anh trai yêu cầu cảnh bớt trống). `villageExtras` đặt 3 đoạn hàng rào (mỗi đoạn 2 tấm) ở khe giữa các nhà, bán kính 10,5; 2 ghế dài ở bán kính 6,8, 1 xe kéo ở bán kính 8,4 và giếng đá ở bán kính 7,8 (từ 2026-12-16), đều nằm trong cung mở, không lấn vòng ngồi.
- Không dùng các nhân vật alien, robot, zombie, knight, soldier, raider, worker vì dễ bị hiểu là gợi ý vai hoặc trạng thái chết.
- Mỗi nhân vật có 32 hoạt ảnh (`idle`, `sit`, `die`, `emote-yes`…). Đang dùng `sit`, `idle`, `die`.
- Nhà ghép từ 4 mảnh tường 1 ô và một mái, phóng to 1.8 lần, cửa quay vào lửa.

## Tài nguyên và hiệu năng

- Model nạp bằng `useGLTF` của drei với `useDraco = false`, `useMeshopt = false` để không tải bộ giải nén từ CDN. Model làng được nạp trước lúc tải trang; nhân vật chỉ nạp khi có người ngồi ghế tương ứng.
- Model nằm trong bộ nhớ đệm của `useGLTF` suốt phiên chơi, không giải phóng. Mỗi `Avatar` clone khung xương (`SkeletonUtils.clone`) và clone material để chỉnh độ trong riêng; material clone được `dispose()` khi avatar bị gỡ, texture dùng chung không bị giải phóng.
- `dpr` tối đa 2. Một đèn điểm (lửa), một đèn bán cầu, một đèn hướng; từ 2026-12-15 đèn lửa và đèn hướng đổ bóng, xem [Bóng đổ và hậu kỳ](#bóng-đổ-và-hậu-kỳ). Chuyển ngày/đêm chỉ đổi màu và cường độ của các đèn này, không thêm đèn.
- Khi hàng đợi cutscene khác rỗng, `<Canvas frameloop="never">`: video phủ toàn màn nên không cần vẽ cảnh.
- Ước tính draw call: làng khoảng 80, mỗi nhân vật 2. Từ 2026-12-14 thêm khoảng 15 (hàng rào, ghế, xe kéo) và 5 cho lớp cỏ cây (4 `InstancedMesh`: 180 bụi cỏ, 110 bông hoa, 60 bụi cây, 10 gốc cây; 1 `Points` 36 đom đóm). Chưa đo trên iPhone.
- Cũng ngày 2026-12-14, anh trai thấy cảnh nhiều đá quá nên Claude đổi như sau. Cỏ trước đây là 440 khối chóp xanh đậm, nhìn như hòn đá; nay là 180 bụi, mỗi bụi 7 lá mảnh, cao 0,32–0,55 (trước khi nhân `baseScale` 1,3), nghiêng ra ngoài, vẽ hai mặt (`DoubleSide`). Đá Kenney giảm từ 6 còn 2. Đá được sinh sau cùng trong `villageProps` nên vị trí nhà, cây, đèn lồng không đổi. Bụi cây đổi sang `icosahedronGeometry` chi tiết 1 cho tròn mềm hơn.
- Cỏ cây là vật thấp nên `groundScatter` rải khắp vòng tròn, kể cả phía camera; cỏ dày hơn ở vành gần lửa (bán kính 3,5–7,5) vì đó là phần camera thấy rõ nhất. Màu lấy từ `moss`, `moss-deep`, `sunrise`, `dawn`, `moonlight`, `amber`, `wood` trong `tokens.css`. Đom đóm dùng màu `sunrise`, chỉ hiện khi trời đủ tối (`skyState.nightness` từ 0,5 trở lên), nên ở phòng chờ đom đóm hiện vào buổi tối và khuya. Không dùng màu `wolf` hay `lovers` để cảnh không gợi ý vai.

## Kiểm thử

- `scene/layout.test.ts`: ghế đầu ở phía sau và quay vào lửa, 15 ghế không chạm nhau, camera lùi xa hơn khi màn hình dọc, vị trí làng cố định theo seed và không lấn vào vòng ngồi.
- `scene/characters.test.ts`: 13 ghế đầu có 13 nhân vật khác nhau, vòng lại từ ghế 14.
- `scene/gothic-tint.test.ts`: màu Kenney vào đúng nhóm vật liệu, ra màu trầm và tối hơn, giữ độ trong.
- `scene/village-lights.test.ts`: mỗi nhà hai cửa sổ ở mặt quay vào lửa, mỗi đèn lồng một bóng sáng.
- `scene/cobblestone.test.ts`: đá lát cố định theo seed, không chồng nhau, ghép liền khi lặp.
- Phần render chưa có test tự động (cần WebGL).

## Giới hạn

- Mới xem qua ảnh chụp headless; màu và độ sáng trên màn iPhone có thể khác.
- Ở góc toàn cảnh camera thấy nhiều nhà, cây hơn cùng lúc; chưa đo FPS của màn tải trên iPhone.
- Chưa đo FPS, nhiệt độ máy trên iPhone. Từ 2026-12-15 mỗi khung có thêm 7 lượt vẽ bóng (1 đèn hướng, 6 mặt đèn lửa chỉ với nhân vật) và các lượt hậu kỳ (bloom nhiều mức, SMAA 3 lượt) ở độ phân giải tới `dpr` 2; nếu iPhone nóng hay giật thì cần hạ `dpr` hoặc tắt bớt, hỏi anh trai trước. Từ F4 cảnh ngừng vẽ trong lúc phát cutscene.
- Nhà chưa gộp mesh hay instancing; làm khi đo thấy chậm.
