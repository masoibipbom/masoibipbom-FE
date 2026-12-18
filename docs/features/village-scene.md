# Cảnh làng 3D

> **Trạng thái:** có từ F2. Từ ngày 2026-12-18 chỉ gắn ở `/room/` (anh trai yêu cầu chỉ tải làng khi vào phòng); các màn khác dùng nền đêm, xem [main-menu.md](main-menu.md#làng-3d-chỉ-tải-khi-vào-phòng). F3 thêm ánh sáng ngày/đêm và nhân vật chết; F4 cho cảnh ngừng vẽ lúc chiếu cutscene. Đã xem ảnh chụp từ Chrome headless (màn 390×844, WebGL bằng SwiftShader) với 5 người chơi thật qua BE. **Chưa thử trên iPhone**, nên hiệu năng chưa đo.

## Mục đích

Một bãi lửa trại giữa làng ban đêm. Người trong phòng ngồi thành vòng quanh lửa, quản trò đứng ngoài thì đứng phía sau. Cảnh chỉ hiển thị điều `state` công khai: tên, ghế, ai là chủ phòng, ai đang kết nối, ai còn sống, pha ngày hay đêm. Ngày/đêm và người chết có từ F3 ([in-game.md](in-game.md#cảnh-3d)); lật thẻ vai 3D có từ F4 nhưng nằm ở canvas riêng của màn xem vai (`RoleCard3D`).

## Thành phần

| File                                                   | Việc                                                                                                                                                                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [VillageScene.tsx](../../src/scene/VillageScene.tsx)   | `<Canvas>` cố định phủ màn hình, `pointer-events: none`                                                                                                                                                        |
| [Ground.tsx](../../src/scene/Ground.tsx)               | Nền đất có rêu, cỏ úa, đất mòn, tro; đường gạch uốn lượn                                                                                                                                                       |
| [MountainRange.tsx](../../src/scene/MountainRange.tsx) | Dãy núi low-poly quanh thung lũng                                                                                                                                                                              |
| [Wanderers.tsx](../../src/scene/Wanderers.tsx)         | NPC áo trùm mũ đi dạo trên đường gạch, tối thì cầm đuốc                                                                                                                                                        |
| [VillageWall.tsx](../../src/scene/VillageWall.tsx)     | Cổng làng lớn và hàng rào cọc nhọn bao quanh; đuốc gắn cổng ở [GateTorches.tsx](../../src/scene/GateTorches.tsx)                                                                                               |
| [GateGuards.tsx](../../src/scene/GateGuards.tsx)       | Hai lính canh cầm giáo đứng trước cổng                                                                                                                                                                         |
| [Livestock.tsx](../../src/scene/Livestock.tsx)         | Đàn bò, ngựa, gà ở bãi trống phía camera                                                                                                                                                                       |
| [Bridge.tsx](../../src/scene/Bridge.tsx)               | Cầu vòm gỗ bắc qua sông                                                                                                                                                                                        |
| [River.tsx](../../src/scene/River.tsx)                 | Mặt nước, bờ sông và sỏi ven bờ                                                                                                                                                                                |
| [VillageLights.tsx](../../src/scene/VillageLights.tsx) | Cửa sổ sáng đèn, bóng đèn lồng và vũng sáng dưới đất                                                                                                                                                           |
| [Well.tsx](../../src/scene/Well.tsx)                   | Giếng đá dựng bằng khối                                                                                                                                                                                        |
| [Daylight.tsx](../../src/scene/Daylight.tsx)           | Nền, sương, đèn trời, sao; chuyển dần giữa đêm và ngày theo `phase.kind`; chu kỳ sáng, chiều, tối, khuya ở phòng chờ và màn tải                                                                                |
| [Undergrowth.tsx](../../src/scene/Undergrowth.tsx)     | Bụi cỏ (mỗi bụi 7 lá tam giác, hình học từ `grass-tuft.ts`), hoa, bụi cây, gốc cây dựng bằng khối hình học (mỗi loại một `InstancedMesh`) và đom đóm ban đêm (`Points`); thêm cỏ thấp trên mảng rêu và lá rụng |
| [Campfire.tsx](../../src/scene/Campfire.tsx)           | Đống lửa: khúc gỗ, vòng đá, đèn điểm nhấp nháy; ngọn lửa, than, tàn lửa và khói ở [fire-effects.ts](../../src/scene/fire-effects.ts)                                                                           |
| [Mist.tsx](../../src/scene/Mist.tsx)                   | Sương trôi sát đất quanh làng, đồng thời chạy đồng hồ gió                                                                                                                                                      |
| [Village.tsx](../../src/scene/Village.tsx)             | Nhà, cây, đá, đèn lồng từ model GLB, vị trí cố định theo seed; từ 2026-12-15 thêm model Mini Forest và dòng sông                                                                                               |
| [Gathering.tsx](../../src/scene/Gathering.tsx)         | Đọc `players` từ store (từ phim khi đang chiếu phim), xếp chỗ ngồi, điều khiển camera (toàn cảnh lúc tải, lướt vào bằng GSAP)                                                                                  |
| [Avatar.tsx](../../src/scene/Avatar.tsx)               | Một nhân vật GLB có hoạt ảnh `sit`, `idle` hoặc `die` (người chết), nhãn tên bằng `Html`; hết ván thì người thắng còn sống đứng dậy ăn mừng (`emote-yes`)                                                      |
| [FilmLinks.tsx](../../src/scene/FilmLinks.tsx)         | Đường nối giữa hai nhân vật khi chiếu [cuốn phim sự thật](truth-film.md)                                                                                                                                       |
| [layout.ts](../../src/scene/layout.ts)                 | Hàm thuần: bán kính vòng, vị trí ghế, khoảng cách camera theo tỉ lệ màn hình, vị trí nhà cây                                                                                                                   |
| [characters.ts](../../src/scene/characters.ts)         | Ghế → nhân vật                                                                                                                                                                                                 |
| [village-models.ts](../../src/scene/village-models.ts) | Danh sách model làng (`VILLAGE_MODELS`, màn tải asset cũng dùng) và nạp trước                                                                                                                                  |
| [RoleCard3D.tsx](../../src/scene/RoleCard3D.tsx)       | Thẻ vai lật 3D ở màn xem vai, canvas riêng, không thuộc cảnh làng                                                                                                                                              |
| [palette.ts](../../src/scene/palette.ts)               | Đọc màu từ biến CSS trong `tokens.css`, để cảnh và giao diện dùng chung một bảng màu                                                                                                                           |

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
- Góc thường: hướng 0 (cộng góc xoay do vuốt, xem _Thu phóng và xoay_), góc ngẩng 0,62 rad (khoảng 35°) cộng góc nghiêng do kéo dọc, khoảng cách theo vòng ngồi nhân hệ số zoom. Điểm nhìn nâng thêm `GATHERING_LOOK_LIFT` (1,5) so với trước để camera hơi nghiêng lên (anh trai yêu cầu 2026-12-15): thấy được dãy nhà phía sau ngay dưới khung mã phòng, đống lửa thấp xuống một chút.
- Góc toàn cảnh: góc ngẩng 0,9 rad (khoảng 52°), khoảng cách đủ để khung hình chứa vùng rộng 24 đơn vị (`OVERVIEW_HALF_WIDTH` 12) quanh lửa, nhìn thẳng vào tâm làng, xoay một vòng trong 80 giây (`ORBIT_SECS`).
- Chuyển giữa hai góc: GSAP tween một hệ số trộn từ 0 tới 1 (hoặc ngược lại) trong `FLY_SECS` (2,5 giây), ease `power2.inOut`. Mỗi khung, `blendPose` trộn hướng, góc ngẩng, khoảng cách và độ cao điểm nhìn của hai góc theo hệ số đó. Hướng xoay được đưa về khoảng (−π, π] trước khi lướt về, để camera không quay thêm nhiều vòng.
- Nếu cờ đổi trước khung đầu tiên thì camera đặt thẳng vào góc đích, không lướt.
- Sương lùi xa thêm đúng bằng phần camera lùi ra, ban ngày lùi thêm chút nữa (`fogRange`), để làng không chìm trong sương khi nhìn toàn cảnh.

Hàm thuần nằm ở [camera-path.ts](../../src/scene/camera-path.ts), có test ở `camera-path.test.ts`.

### Thu phóng và xoay

Anh trai yêu cầu ngày 2026-12-15 để ngắm cảnh làng, và chốt: có ở phòng chờ và trong ván; vuốt trái/phải xoay trọn 360°, thả tay thì trôi nhẹ theo đà rồi dừng; có nút về góc gốc. Ngày 2026-12-17 anh trai yêu cầu **bỏ hai nút phóng to/thu nhỏ**, chuyển sang **chỉnh bằng tay**, và chốt: kéo dọc để nghiêng góc nhìn; chụm hai ngón để zoom mượt (máy tính dùng lăn chuột); nút về góc gốc đưa cả góc xoay, góc nghiêng và zoom về mặc định; giữ tự xoay khi ra xa.

- [SceneControls.tsx](../../src/screens/room/SceneControls.tsx): cột nút bên phải. Phòng chờ và màn trong ván truyền nút Thư viện vai và nút Cài đặt vào làm `children`, xếp từ trên xuống: Thư viện vai, Cài đặt, rồi nút của cảnh (anh trai yêu cầu ngày 2026-12-17 để thanh mã phòng bớt nút). Nút riêng của cảnh là một nút đá `size="sm"` chỉ có icon, **Về góc nhìn gốc**: GSAP đưa góc xoay về 0, góc nghiêng về 0 và zoom về 1 trong 0,8 giây (`RESET_SECS`); góc xoay được đưa về khoảng (−π, π] trước để không quay nhiều vòng. Nút nằm ngay trên nút chat. Khi chiếu cutscene thì video phủ lên trên nên không bấm được. Bảng dưới đang mở rộng thì nút ẩn cùng nút chat, thu xuống thì hiện lại (anh trai chốt ngày 2026-12-15); cử chỉ tay vẫn dùng được.
- **Trạng thái:** [camera-view.ts](../../src/scene/camera-view.ts) giữ đối tượng thường `cameraView` `{zoom, tilt}`, cùng kiểu với `cameraSpin` ([camera-spin.ts](../../src/scene/camera-spin.ts)) giữ `{angle, velocity, dragging}`, để `CameraRig` đọc trong `useFrame` mà không gây render lại.
- **Cử chỉ:** [use-scene-gestures.ts](../../src/screens/room/use-scene-gestures.ts) nghe `pointerdown/move/up/cancel` và `wheel` trên `window`, chỉ nhận khi chạm trúng chính phần tử `<main>` của màn hình (vùng cảnh trống, không phải bảng, khung mã phòng hay nút).
  - **Một ngón:** kéo ít nhất 8px thì khóa theo hướng kéo nhiều hơn (`dragAxis`). Kéo ngang thì xoay: hết bề ngang màn hình là nửa vòng (`spinPerPixel`), thả tay thì góc trôi tiếp với vận tốc giảm theo hàm mũ (`coast`, hệ số hãm 3,5/giây), dừng tay quá 100ms rồi mới thả thì không trôi. Kéo dọc thì nghiêng: kéo xuống thì camera lên cao nhìn xuống, hết chiều cao màn hình là một phần tư vòng (`tiltPerPixel`); góc ngẩng giữ trong 0,35–1,25 rad (`MIN_ELEVATION`, `MAX_ELEVATION`; mặc định 0,62), không trôi theo đà.
  - **Hai ngón:** chụm hoặc mở để zoom liên tục, hệ số khoảng cách = hệ số lúc bắt đầu × khoảng cách hai ngón lúc đầu ÷ khoảng cách hiện tại (`pinchZoom`), giữ trong 0,3–2,2 (`MIN_ZOOM`, `MAX_ZOOM`). Mức gần nhất ban đầu là 0,7 (bằng nấc gần nhất cũ); anh trai yêu cầu cho zoom gần hơn nữa nên hạ còn 0,3 cùng ngày 2026-12-17 (Claude chọn): đủ gần để thấy rõ mặt nhân vật, và camera vẫn ở ngoài vòng ngồi, cách tâm khoảng 1,4 lần bán kính vòng. Đang kéo một ngón mà đặt thêm ngón thứ hai thì chuyển sang zoom; nhấc một ngón thì đứng yên tới khi nhấc hết.
  - **Lăn chuột** (máy tính): mỗi đơn vị `deltaY` nhân hệ số với `e^(0,0015·deltaY)` (`wheelZoom`); lăn xuống là ra xa. Bỏ qua khi giữ Ctrl để không đụng [khóa zoom màn hình](no-zoom.md).
  - `CameraRig` không áp zoom ngay mà đuổi theo `cameraView.zoom` với hệ số 10/giây (`ZOOM_EASE`), nên lăn chuột từng nấc vẫn mượt. Góc nghiêng áp thẳng vào góc ngẩng của góc thường. Sương lùi theo phần camera lùi ra nên làng không chìm.
  - Đang có tay trên cảnh (xoay, nghiêng hoặc chụm) thì `cameraSpin.dragging` bật, các tween về gốc bị hủy, tự xoay tạm dừng.
- **Tự xoay khi thu nhỏ** (anh trai yêu cầu ngày 2026-12-15 cho nấc xa nhất; ngày 2026-12-16 đổi thành mọi nấc xa hơn mặc định; từ 2026-12-17 là khi hệ số zoom lớn hơn 1,05, `isZoomedOut`, ngưỡng 1,05 do Claude chọn để chụm lệch chút không làm camera tự xoay): ra xa là camera tự đi vòng quanh làng **theo chiều kim đồng hồ khi nhìn từ trên xuống**, một vòng 120 giây (`DRIFT_TURN_SECS`, Claude chọn), tăng và giảm tốc trong 2 giây (`DRIFT_RAMP_SECS`). Đang vuốt, đang trôi theo đà hoặc đang về góc gốc thì ngừng, xong thì xoay tiếp từ góc đó. Về mặc định hoặc gần hơn thì camera chậm dần rồi dừng ở góc đang đứng. Mỗi khung tính tối đa 0,1 giây (`MAX_DRIFT_DELTA`), nên sau khi chiếu video hay chuyển app camera không nhảy góc. Có ở phòng chờ, trong ván và cuốn phim. Đo trong trình duyệt ngày 2026-12-15: 0,052 rad/giây, bấm về góc gốc thì về 0 rồi xoay tiếp, phóng to thì dừng sau khoảng 2 giây.
- Trong lúc hook chạy, `<html>` có `data-scene-gestures` và [global.css](../../src/styles/global.css) đặt `touch-action: none` cho `main`, để trình duyệt không giành cử chỉ kéo và chụm (sẽ gây `pointercancel`). Bảng cuộn bên trong `main` là vùng cuộn riêng nên vẫn cuộn được.
- Rời trang phòng thì `RoomScreen` đặt lại zoom và góc nghiêng (`resetCameraView`) cùng góc xoay (`stopSpin`).
- Ở một số góc xoay, nhà có thể che một phần đống lửa và người ngồi, vì làng chỉ chừa trống phía camera gốc (anh trai đã biết khi chọn xoay 360°).

Đã thử ngày 2026-12-15 bằng Chrome headless khổ 390×844 có giả lập cảm ứng (sự kiện chạm qua CDP): vùng trống trúng `MAIN`; vuốt trái làm camera quay rồi trôi nhẹ và dừng; vuốt dọc không xoay; nút về góc gốc đưa camera về chỗ cũ; zoom tắt đúng nút ở hai đầu; trang vẫn ở `/room/…`, không có lỗi console. **Chưa thử trên iPhone thật**, nhất là cử chỉ vuốt cạnh tranh với vuốt mép của Safari.

Đã thử ngày 2026-12-17 trong trình duyệt của app Claude khổ 375×812, gửi sự kiện pointer kiểu `touch` và `wheel` bằng JavaScript vào `main`: mở hai ngón thì camera lại gần, kéo xuống thì camera lên cao, lăn chuột xuống thì lùi xa, nút về góc gốc đưa tất cả về mặc định; không còn nút phóng to/thu nhỏ; `main` có `touch-action: none`. **Chưa thử chạm thật trên iPhone**, nhất là chụm hai ngón trong Safari.

## Chu kỳ ngày ở phòng chờ

Anh trai yêu cầu ngày 2026-12-15 (45 giây, bốn buổi dừng lại từng đoạn) và đổi ngày 2026-12-17: **một ngày trong game bằng 60 giây ngoài đời, thời gian trôi liên tục, không còn chia buổi**. Vòng lặp bắt đầu từ sáng, chạy ở cả phòng chờ và màn tải tới khi vào ván. Trong ván, ngày và đêm vẫn theo pha của server.

- Chu kỳ bật khi `room.status` là `lobby` hoặc màn tải đang hiện. Khi bật hay tắt, cảnh chuyển dần trong 3 giây giữa chu kỳ và ánh sáng theo pha (`DAYLIGHT_TRANSITION_SECS`). Đồng hồ chu kỳ chỉ đặt lại về buổi sáng khi chu kỳ đã tắt hẳn.
- Trời đi qua bốn mốc màu cách nhau 15 giây và pha đều giữa hai mốc liền nhau, không có đoạn đứng yên (`cycleBlend` trong [day-cycle.ts](../../src/scene/day-cycle.ts)). Tên mốc trong bảng dưới chỉ là mốc màu.
- Mặt trời rồi mặt trăng lần lượt đi một vòng cung từ phải sang trái, mỗi bên nửa ngày (`skyArc`), nên bóng đổ xoay và dài ngắn theo giờ. Cả hai dùng chung một đèn hướng: gần đường chân trời đèn tắt dần về 0 rồi mới đổi từ mặt trời sang mặt trăng, nhờ vậy bóng không nhảy.
- Màu lấy từ `tokens.css`:

| Mốc màu              | Trời                                                     | Ánh sáng trên / nắng                                          | Đất                         | Sao, đom đóm |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------------------- | --------------------------- | ------------ |
| Sáng (`morning`)     | `mist` pha 50% `sunrise`                                 | `moonlight` pha 15% `sunrise` / `sunrise` pha 25% `moonlight` | `wood` pha 25% `night-mid`  | Không        |
| Chiều (`afternoon`)  | `mist` pha `sunrise` và `amber` (như ban ngày trong ván) | `moonlight` pha 35% `sunrise` / `sunrise` pha 25% `amber`     | `wood` pha 25% `night-mid`  | Không        |
| Tối (`evening`)      | `night-mid` pha 35% `amber`                              | `amber`                                                       | `night` pha 40% `wood`      | Có           |
| Khuya (`late_night`) | `night` pha 35% `night-mid`, thêm chút `mist`            | `night-mid` pha 35% `moonlight` / `moonlight`                 | `night` pha 30% `night-mid` | Có           |

- Mức tối ở mỗi mốc (`nightness`: sáng 0, chiều 0, tối 0,6, khuya 1) được ghi vào `skyState`. Từ 2026-12-17 sao và đom đóm **hiện dần** theo mức tối (`nightShare`): sao mọc từng ngôi từ 0,3 tới 0,95 (đổi số sao được vẽ bằng `setDrawRange`), đom đóm rõ dần từ 0,35 tới 0,75.
- Không thêm đèn: chỉ đổi màu và cường độ đèn bán cầu, đèn hướng, nền và sương.
- **Ban ngày hổ phách mờ sương (anh trai duyệt ngày 2026-12-16):** thay cho trời vàng tươi `daylight` ngày 2026-12-15, để giống nắng xuyên sương trong cutscene. Token `--color-daylight` còn dùng cho đường nối trong [cuốn phim](truth-film.md).
- **Tăng tương phản ban ngày (anh trai yêu cầu ngày 2026-12-17):** giữ tông hổ phách, sửa chỗ đất, sương và nhà gần như cùng màu. Đèn bán cầu / nắng: 1,8 / 5,4 ở mốc sáng (trước là 1,9 / 3), 1,5 / 5,4 ở mốc chiều và ban ngày trong ván (trước là 2 / 3,6); khuya giữ 1,5 / 1,4. Ban ngày trong ván, nắng chiếu xiên từ bên trái (`DAY_LIGHT`). Sương ban ngày lùi xa thêm 5 đơn vị (`DAY_FOG_RETREAT`), sương sát đất còn độ đục 0,3 (trước là 0,45), giảm bão hòa còn 6%. Các mức này đi theo `nightness`, nên khi `nightness` bằng 1 ánh sáng, sương và màu phim ban đêm như cũ.
- Đã thử tia nắng xiên trong cùng ngày, anh trai yêu cầu bỏ.
- **Màu sương:** từ ngày 2026-12-16 sương luôn trùng màu trời, cả ngày lẫn đêm, nên phía xa chìm đều vào nền.
- **Đèn lửa ban ngày còn 30%** (`DAY_FIRE_SHARE` trong [fire-share.ts](../../src/scene/fire-share.ts), anh trai chốt): cường độ đèn lửa nhân `0,3 + 0,7 × nightness`. Từ 2026-12-16, theo yêu cầu của anh trai, **ngọn lửa cũng giảm theo**: độ rực của màu lửa nhân căn bậc hai của hệ số, kích thước nhân căn bậc ba của hệ số nên thể tích ngọn lửa ban ngày còn 30%. Trời tối dần thì lửa lớn và sáng dần.

Đã xem ảnh chụp Chrome headless ngày 2026-12-15: buổi chiều sáng, buổi tối ngả đỏ cam, buổi khuya tối; màn tải thấy toàn cảnh làng và cảnh lướt vào giữa chừng, lúc tới nơi đúng góc thường. Không có lỗi console. **Chưa thử trên iPhone thật.**

## Không khí khi hết ván

Anh trai duyệt ngày 2026-12-17. Khi `phase.kind` là `game_over` và server đã gửi `phase.result`, cảnh chuyển trong 3 giây sang không khí của phe thắng, lấy đúng tông của video thắng tương ứng để video vừa hết là cảnh nối tiếp. Lúc này vai đã công khai nên được dùng màu `wolf` và `lovers`. Đang chiếu cuốn phim sự thật thì tắt, hết phim thì bật lại.

| Kết quả        | Trời và ánh sáng                | Hạt bay                  |
| -------------- | ------------------------------- | ------------------------ |
| `village`      | Nắng vàng `sunrise`, sáng rực   | Đốm vàng bay lên         |
| `werewolves`   | Đêm trăng đỏ `wolf`             | Tàn lửa đỏ bay lên       |
| `lovers`       | Rạng đông hồng `lovers`, `dawn` | Cánh hoa rơi             |
| `fool`         | Hoàng hôn hổ phách              | Giấy màu rơi             |
| `piper`        | Đêm xanh, trăng sáng            | Đốm vàng nhạt lượn quanh |
| `headhunter`   | Đêm sương lạnh, ánh hổ phách    | Đốm hổ phách nhỏ         |
| không ai thắng | Xám, vắng                       | Tro rơi                  |

- Người thắng (`phase.result.winners`) có vũng sáng dưới chân; người thắng còn sống đứng dậy ăn mừng.
- Mã: [victory-mood.ts](../../src/scene/victory-mood.ts) chọn không khí, [sky-look.ts](../../src/scene/sky-look.ts) giữ màu ánh sáng, [Victory.tsx](../../src/scene/Victory.tsx) vẽ hạt bay ([victory-drift.ts](../../src/scene/victory-drift.ts), một `Points` 150 hạt chạy trong shader) và vũng sáng ([winner-glow.ts](../../src/scene/winner-glow.ts), một `InstancedMesh`). Không thêm đèn thật.

## Thẻ tên

- Từ 2026-12-17 các thẻ tên tự né nhau: cứ 0,1 giây, `arrangeLabels` đo vị trí thẻ trên màn hình rồi `spreadLabels` ([label-spread.ts](../../src/scene/label-spread.ts)) đẩy thẻ đè nhau ra, mỗi thẻ lệch tối đa 30px mỗi chiều. Camera lùi xa thì thẻ nhỏ dần, tối thiểu 82%.
- Người chết: icon đầu lâu ([SkullIcon](../../src/components/SkullIcon.tsx)) nằm trên thẻ tên, tên gạch ngang màu `mist`, không còn mờ 25% vì khó đọc. Đã thử bia mộ và nến, anh trai yêu cầu bỏ cùng ngày.
- Ngày 2026-12-17 đã thử đổi thẻ tên sang bảng đá viền sắt (thẻ của mình viền hổ phách); anh trai xem trong phòng thật thấy không đẹp nên trả về kiểu cũ cùng ngày: nền đêm trong mờ bo tròn, thẻ của mình nền hổ phách.

## Bóng đổ và hậu kỳ

Anh trai yêu cầu ngày 2026-12-15 ("kỹ xảo đổ bóng… mượt và đẹp lên") và chọn: đổ bóng thật, bloom ánh lửa, vignette và khử răng cưa SMAA. Motion blur đã bỏ vì cả hai gói hậu kỳ đều không có hiệu ứng này (Claude đã kiểm danh sách export).

**Bóng đổ** (có sẵn trong three.js, hằng số ở [shadows.ts](../../src/scene/shadows.ts)):

- `<Canvas shadows="percentage">` (`PCFShadowMap`). three 0.187 đã bỏ `PCFSoftShadowMap`: đặt kiểu đó chỉ làm hiện cảnh báo rồi quay về PCF.
- **Đèn hướng** (nắng/trăng trong [Daylight.tsx](../../src/scene/Daylight.tsx)): bản đồ bóng 1024px, vùng bóng ±16 quanh đống lửa. Vật nằm ngoài vùng này không có bóng, nên ở góc toàn cảnh lúc tải, nhà và cây ở rìa có thể không có bóng.
- **Đèn lửa** (anh trai chọn thêm, [Campfire.tsx](../../src/scene/Campfire.tsx)): bóng của đèn điểm phải vẽ 6 mặt mỗi khung, nên chỉ dùng bản đồ 512px, tầm 16, và chỉ nhân vật đổ bóng với đèn này. Cách làm: camera bóng của đèn lửa chỉ thấy layer `FIRE_SHADOW_LAYER` (1); mesh nhân vật bật thêm layer đó, còn mọi vật khác chỉ ở layer 0. Ban đêm bóng người chơi hắt ra từ đống lửa.
- Vật đổ bóng (với đèn hướng): nhân vật, nhà, cây, đá, đèn lồng, hàng rào, ghế, xe kéo (qua `castShadow` của `Clone`), khúc gỗ và đá quanh lửa, bụi cây, gốc cây. Cỏ và hoa chỉ nhận bóng.
- Nhân vật mất kết nối (mờ đi) thì tắt bóng để không có bóng đậm dưới một hình mờ.

**Hậu kỳ** ([Effects.tsx](../../src/scene/Effects.tsx), gói `@react-three/postprocessing` 3.2.2 và `postprocessing` 6.39.6, anh trai duyệt ngày 2026-12-15), theo thứ tự:

1. `Bloom` (mipmap blur, ngưỡng độ sáng 1): ngọn lửa, than, tàn lửa và đuốc vượt ngưỡng vì màu được nhân lên nhiều lần và đặt `toneMapped={false}`. Trời và đom đóm không bị bloom.
2. `ToneMapping` với `ToneMappingMode.ACES_FILMIC`. `EffectComposer` tắt tone mapping của renderer, nên phải thêm bước này. **Phải ghi rõ `mode`**: mã của `postprocessing` 6.39.6 mặc định là AgX (dù chú thích trong file kiểu ghi ACES), và AgX làm cảnh nhạt hẳn so với ACES mà R3F dùng trước đây.
3. `GradeEffect` ([grade-effect.ts](../../src/scene/grade-effect.ts), thêm ngày 2026-12-16): giảm bão hòa 22% ban đêm, 6% ban ngày (`fadeFor`), ngả vùng tối sang xanh `night-mid` và vùng sáng sang vàng `sunrise` (30%), thêm hạt phim nhẹ. Viết bằng lớp `Effect` của `postprocessing`, được gộp chung lượt vẽ với `ToneMapping` và `Vignette`.
4. `Vignette` (offset 0,32, darkness 0,55): tối dần ở mép.
5. `SMAA` thay cho MSAA (`multisampling={0}`).

**Màu sương:** qua `EffectComposer`, sương được trộn trong không gian tuyến tính cùng với màu nền, nên `Daylight` đặt `fog.color` đúng bằng màu trời. Bước `convertSRGBToLinear()` của bản 2026-12-15 đã bỏ ngày 2026-12-16 khi pha lại màu đêm.

Đã thử bằng Chrome headless ngày 2026-12-15 (khổ 390×844, phòng 6 người): so màu điểm ảnh với ảnh chụp không hậu kỳ để tìm ra hai lỗi trên; sau khi sửa, 4 buổi sáng, chiều, tối, khuya đúng màu, lửa có quầng sáng, ban đêm thấy rõ bóng người hắt ra từ lửa; không có lỗi console. **Chưa thử trên iPhone thật**, chưa đo FPS.

## Phong cách gothic của bản đồ

Anh trai yêu cầu ngày 2026-12-16 để bản đồ hợp với thẻ bài tarot và cutscene. Bối cảnh bám theo [style bible của cutscene](../../../masoibipbom-BE/docs/cutscene-prompt.md). Anh trai chốt **chỉ sửa bản đồ, model nhân vật người chơi giữ như cũ**: `Avatar.tsx`, file GLB và texture nhân vật không đổi. Người chơi chỉ khác do ánh sáng và lớp chỉnh màu phủ cả khung hình.

- **Màu model làng và rừng:** [gothic-tint.ts](../../src/scene/gothic-tint.ts) đổi bảng màu của Kenney lúc chạy, không sửa file gốc. Mỗi màu được xếp theo sắc độ vào một nhóm (`stone`, `timber`, `leaf`, `thatch`, `shingle`) rồi đổi sang dải tối–sáng pha từ `tokens.css`: mái xanh dương thành mái phủ rêu, mái tím thành ván gỗ sẫm, tường cam thành gỗ cũ. [gothic-material.ts](../../src/scene/gothic-material.ts) vẽ lại `colormap.png` ở 256px một lần cho mỗi pack và dùng chung một material cho cả pack.
- **Texture mái nhà và lá cây** (anh trai yêu cầu): [surface-detail.ts](../../src/scene/surface-detail.ts) vẽ hai texture lặp 256px bằng Canvas 2D, ngói vảy và tán lá chồng lớp, rồi nhân vào màu vật liệu qua `onBeforeCompile`. Model Kenney chỉ có UV trỏ vào ô màu nên không dán texture thường được; shader tự tính tọa độ theo hướng của từng mặt. `tintPixels` ghi dấu mái (`ROOF_MARK`) và lá (`LEAF_MARK`) vào kênh alpha của bảng màu để shader biết chỗ nào cần vẽ gì; vật liệu không trong suốt nên alpha không ảnh hưởng hình. Lều và mái chòi dùng kiểu mái, bụi cây dùng kiểu lá, mái giếng và mái cổng đánh dấu bằng thuộc tính `roof` của `mergePainted`. Không tải thêm tài nguyên nào.
- **Nền đất:** chỗ ngồi quanh lửa và nền chung là đất sẫm có vệt loang và sỏi nhỏ, texture Canvas 2D 512px lặp lại ([Ground.tsx](../../src/scene/Ground.tsx)). Từ 2026-12-16 (anh trai chọn gói "lửa, gió, mặt đất") shader của nền phủ thêm, theo tọa độ thế giới nên không lộ vết lặp: mảng rêu, mảng cỏ úa, đất mòn quanh chỗ ngồi và vệt tro quanh lửa ([soil-cover.ts](../../src/scene/soil-cover.ts)). Trong bán kính 4,2 (`CLEARING_RADIUS`) không có rêu, nên chỗ ngồi vẫn là đất. Trên mảng rêu mọc thêm cỏ thấp (`mossClumps`, dùng chung hàm nhiễu với shader nên khớp vị trí) và rải lá rụng (`fallenLeaves`). Ngày 2026-12-17 phủ thêm: rêu dày hơn từ rìa chỗ ngồi tới bán kính 9, thưa dần tới 13 (`LUSH`), 420 lá rụng (trước là 260), đất mòn ấm hơn. Bụi cỏ nhận sáng như mặt đất (pháp tuyến hướng lên) nên không còn đen khi ngược nắng. Phần mặt đất này đổi cả ban ngày lẫn ban đêm.
- **Tường nhà** (anh trai chọn gói "nhà, đuốc, NPC" ngày 2026-12-16): [wall-texture.ts](../../src/scene/wall-texture.ts) vẽ một texture Canvas 2D 512px gồm ván gỗ có vân, khung dầm, thanh chống chéo và chân đá. [wall-cover.ts](../../src/scene/wall-cover.ts) trải texture đó lên tường theo tọa độ của model, thêm rêu ẩm ở chân và vệt nước dưới mái; mỗi nhà khác nhau về độ sáng và chiều ván. Cửa dùng cùng ván, thêm nẹp sắt. Model GLB không đổi.
- **Dây leo:** [ivy.ts](../../src/scene/ivy.ts) cho mỗi nhà một mảng dây leo ở một hông và góc trước, không che cửa; [HouseIvy.tsx](../../src/scene/HouseIvy.tsx) vẽ tất cả bằng một `InstancedMesh`, lay nhẹ theo gió.
- **Lửa trại:** [fire-effects.ts](../../src/scene/fire-effects.ts) thay hai khối nón cũ bằng một tấm phẳng luôn quay về camera, shader uốn ngọn lửa theo nhiễu với ba dải màu; thêm 16 cục than thở sáng, 34 tàn lửa và 7 cụm khói bay theo gió. Tàn lửa và khói tính vị trí trong shader, CPU chỉ ghi vài số mỗi khung. Ban ngày còn 30%: ngọn thấp, ít tàn lửa, khói rõ hơn; ban đêm ngược lại. Đèn lửa và bóng đổ giữ nguyên. Ngọn lửa tách ra ở [flame.ts](../../src/scene/flame.ts) để đuốc NPC và đuốc cổng dùng chung.
- **Gió:** [wind.ts](../../src/scene/wind.ts) có một đồng hồ và một hướng gió chung. Cỏ, hoa, bụi cây và tán cây lay nhẹ trong vertex shader, càng cao lay càng nhiều, gốc đứng yên; thân cây và nhà không lay. Bóng đổ không lay theo.
- **Sương trôi:** [Mist.tsx](../../src/scene/Mist.tsx) là một vành phẳng ở độ cao 0,5, bán kính 4,5–30, màu theo màu sương của trời, trôi theo gió. Không phủ lên vòng ngồi. Nhìn từ góc rất thấp sẽ thấy mép cắt ngang thân cây; camera của game ở trên cao nên không lộ.
- **Đường gạch** (làm theo hình anh trai vẽ ngày 2026-12-16): [village-path.ts](../../src/scene/village-path.ts) dựng một đường chính uốn lượn, không khép vòng, hai đầu là hai nhà ngoài cùng; mỗi nhà còn lại có một nhánh cong rẽ từ đường chính tới tận cửa. Đường chính lần lượt vòng ra rồi lượn vào giữa các nhà (`GAP_RADII`), đoạn cuối ngoằn ngoèo (`TAIL`). Các khúc cua được làm tròn (`ROUNDING_PASSES`) để mặt đường không bị gấp. Mép đường mẻ nham nhở nhờ `alphaMap` riêng (kênh UV thứ hai). Viên gạch do hàm thuần `cobbles(seed)` trong [cobblestone.ts](../../src/scene/cobblestone.ts) tính.
- **Vị trí nhà:** để nhánh đường dài ngắn khác nhau, 8 nhà nằm ở bán kính 9,6 tới 14,6 (`HOUSE_RADII` trong [layout.ts](../../src/scene/layout.ts)), thay cho 9 tới 11,5 trước đây.
- **Bố trí:** [village-plan.ts](../../src/scene/village-plan.ts) tính một lần vị trí mọi vật và con đường. Cây cỏ, đá rơi vào mặt đường và cây sát nhà thì bỏ. Đổi seed, số nhà hay vị trí vật thì chạy lại `village-path.test.ts`: test bắt lỗi đường đè lên vật hoặc lấn chỗ ngồi.
- **NPC đi dạo** (anh trai yêu cầu): 6 dân làng mặc áo choàng trùm mũ, mặt chìm trong bóng tối, đi dọc đường chính, rẽ vào từng nhánh tới cửa nhà rồi quay ra. Từ đường chính còn có nhánh qua cầu, ra ngoài cổng một đoạn rồi quay lại, nên lâu lâu có một, hai người đi ra cổng (anh trai yêu cầu). Cả 6 người đi chung một lộ trình khép kín, cách đều nhau và giữ bên phải nên không đâm nhau ([wander-route.ts](../../src/scene/wander-route.ts), [Wanderers.tsx](../../src/scene/Wanderers.tsx)). Thân dùng `character-male-a` (dựng ở [villager.ts](../../src/scene/villager.ts)), ẩn mesh đầu, gắn thêm áo choàng dựng bằng code ([cloak.ts](../../src/scene/cloak.ts)) vào xương `torso`. NPC có ở mọi màn trong phòng, **không đọc store**, không liên quan tới người chơi hay `state`, nên không lộ thông tin gì; không có nhãn tên. Màu vải chỉ pha từ `wood`, `stone`, `stone-dark`, `mist`, không dùng `wolf` hay `lovers`. Mỗi người cứ đi 15 giây thì dừng 8 giây: nép vào lề, đứng yên ngó quanh (`idle`); chỗ dừng đổi theo từng lượt, cố định theo seed. Đã thử cúi nhặt đồ (`pick-up`) và gật đầu (`emote-yes`), anh trai bỏ ngày 2026-12-16 vì nhìn không hợp lý. Qua cầu thì bước theo độ cong của mặt cầu (`walkHeight`). Anh trai chốt giữ 6 người; tốc độ 0,7 đơn vị/giây và nhịp nghỉ do Claude chọn. Vị trí NPC không đồng bộ giữa các máy.
- **Đuốc của NPC** (anh trai yêu cầu): từ buổi tối, NPC giơ tay phải cầm đuốc ([torch.ts](../../src/scene/torch.ts)). `torchShare(nightness)` cho đuốc bùng dần khi `nightness` từ 0,3 tới 0,6, ban ngày không hiện. Ngọn đuốc uốn như lửa trại. Dưới đất có vũng sáng cộng màu đi theo NPC; ánh hắt lên nhà, cây, giếng, cầu, dây leo và áo do [walker-glow.ts](../../src/scene/walker-glow.ts) tính trong shader từ vị trí 6 ngọn đuốc, tầm 3,6. **Không phải đèn thật**: không đổ bóng, xuyên qua vật chắn, và không chiếu lên người chơi, cỏ, bụi cây, gia súc, cổng. Vũng sáng của đuốc và đèn lồng đặt `renderOrder` (`LIGHT_POOL_ORDER`) để luôn vẽ sau mặt đường, nếu không mặt đường trong suốt sẽ có lúc che mất ánh sáng.
- **Áo choàng** ([cloak.ts](../../src/scene/cloak.ts)): thân áo có nếp, thêm vai áo ngắn, viền và khóa cài. [cloth-flow.ts](../../src/scene/cloth-flow.ts) cho vạt áo bay khi đi, lắng lại khi đứng và thêm vệt nếp, gấu áo sẫm. Lính canh mặc cùng kiểu áo.
- **Cổng làng và hàng rào** (anh trai yêu cầu): [village-wall.ts](../../src/scene/village-wall.ts) đặt hàng rào cọc nhọn cao khoảng 3 ở bán kính 21,5, chừa hai chỗ sông chảy qua và một cổng ở phía sau làng. Cổng có hai tháp gỗ chân đá, mái ngói, hai cánh mở thẳng vào trong và hai đèn lồng. Đường gạch rẽ từ đường chính, qua cầu, qua cổng rồi uốn lượn ra ngoài thêm khoảng 18 đơn vị, mờ dần trong sương (`GATE_ROADS`); núi nào chắn đường thì bỏ. Ở góc thường, đỉnh cổng bị cắt khỏi khung hình; thấy trọn khi thu nhỏ. Hàng rào là một `InstancedMesh`, cổng là một mesh. Cả hai không đổ bóng vì nằm ngoài vùng bóng ±16.
- **Đuốc gắn cổng** (anh trai yêu cầu cho sáng): mỗi tháp một đuốc lớn trên giá sắt. Ánh đuốc lên gỗ và hàng rào do [torch-glow.ts](../../src/scene/torch-glow.ts) tính trong shader theo khoảng cách và hướng mặt, chỉ áp vào vật liệu của cổng và hàng rào; mặt đất có vũng sáng riêng. **Không phải đèn thật**, nên không tốn thêm lượt tính sáng cho cả cảnh, và cũng không chiếu lên cầu hay vật khác.
- **Lính canh** (anh trai yêu cầu): 2 NPC áo trùm mũ xám cầm giáo, lớn hơn dân làng 15%, đứng trước hai tháp, hoạt ảnh `idle`, có cả ngày lẫn đêm. Giống NPC đi dạo, không đọc store và không liên quan tới vai nào.
- **Gia súc** (anh trai yêu cầu để lấp bãi trống): 6 bò, 4 ngựa (có con non) và 9 gà, dựng low-poly bằng code ([animal-models.ts](../../src/scene/animal-models.ts)), không tải model. Vị trí đặt tay trong [herd.ts](../../src/scene/herd.ts), phía camera của làng, nên chủ yếu thấy khi thu nhỏ hoặc xoay cảnh. Bò, ngựa đứng gặm cỏ rồi ngẩng đầu; gà đi từng đoạn ngắn rồi mổ. Mỗi loài hai `InstancedMesh` (thân, đầu).
- **Hoa** (anh trai yêu cầu thêm): [flowers.ts](../../src/scene/flowers.ts) rải 60 cụm, mỗi cụm 7 bông năm cánh có thân và nhụy; 16 cụm ở gần vòng ngồi để góc thường thấy được. Bông rơi vào đường hoặc sông thì bỏ. Vẫn một draw call.
- **Núi low-poly** (anh trai yêu cầu): [mountains.ts](../../src/scene/mountains.ts) dựng hai vòng núi, vòng gần bán kính khoảng 28, vòng xa khoảng 39 có đỉnh sáng màu. Chỗ con sông chảy qua được chừa trống. Tất cả là một mesh. Núi không dùng sương của cảnh vì sẽ chìm hẳn; thay vào đó chân núi trong suốt dần và cả dãy nhạt bớt khi camera ở gần (`mountainClarity`). Ở góc thường camera nhìn xuống nên chỉ thấy phần chân núi phía sau làng; thấy trọn dãy núi khi thu nhỏ hoặc ở góc toàn cảnh.
- **Giếng đá** ([Well.tsx](../../src/scene/Well.tsx)): bán kính 9, giữa hai nhà phía sau. Mọi khối gộp thành một geometry có màu theo đỉnh (`mergePainted`), nên chỉ tốn một draw call.
- **Đèn ban đêm:** mỗi nhà hai cửa sổ có khung gỗ, đèn lồng có bóng sáng và vũng sáng dưới đất. Tất cả là `InstancedMesh` với material không nhận sáng, đổi theo `skyState.nightness`; **không thêm đèn thật**.
- **Lửa:** cường độ đèn tăng từ 18 lên 30 để ánh hổ phách hắt rõ lên mặt đất.
- **Mặt trăng:** đã thử vẽ bóng trăng trên sông và anh trai yêu cầu bỏ. Góc camera nhìn xuống nên bầu trời không lọt vào khung hình.

Gói ban ngày đo ngày 2026-12-17, 8 người, cùng máy và khổ màn hình dưới đây: 73–75 FPS, khoảng 283 draw call, khoảng 108 nghìn tam giác ban ngày trong ván (trước khi sửa: khoảng 75 FPS, 282 draw call, 102 nghìn tam giác). Phòng chờ chạy gần trọn một vòng ngày: 60–72 FPS, thấp nhất lúc tối. **Chưa thử trên iPhone thật.**

Gói nhà, đuốc, NPC đo cùng cách dưới đây, cùng ngày: 48–50 FPS, 297 draw call, khoảng 106 nghìn tam giác, 78 texture; hạ `dpr` xuống 1,5 thì 65 FPS.

Gói lửa, gió, mặt đất đo cùng cách dưới đây, cùng ngày: 51–53 FPS, 293 draw call, khoảng 97 nghìn tam giác, 75 texture; ẩn hết lửa, sương và cỏ cây thì 53–54 FPS, hạ `dpr` xuống 1,5 thì 71 FPS.

Đã xem trong trình duyệt của app Claude ngày 2026-12-16 (390×844, dữ liệu phòng bơm thẳng vào store, không qua BE): ban đêm, ban ngày, buổi tối, góc toàn cảnh, thu nhỏ, phòng 8 và 15 người. Đo ban đêm với 8 người trên máy dev (Intel Iris Xe, 390×844, `dpr` 2): trước khi đổi phong cách là 75 FPS, 248 draw call và khoảng 61 nghìn tam giác mỗi khung; bản cuối là 54–60 FPS, 288 draw call (khoảng 315 khi thu nhỏ), khoảng 95 nghìn tam giác, 73 texture. Trước khi thêm gia súc, lính canh và đuốc cổng, cùng ngày vẫn đo được 75 FPS; nhưng ẩn các phần đó đi thì FPS không tăng lại, nên chưa tách được phần giảm do cảnh và phần do trạng thái máy. Hạ `dpr` xuống 1 thì về 75 FPS. **Chưa thử trên iPhone thật.**

## Rừng, sông, lều và chòi (Mini Forest)

Anh trai tải gói Kenney Mini Forest 1.0 ngày 2026-12-15, yêu cầu "cảnh quan đa dạng hơn" và duyệt 14 model: `tree`, `tree-high` (thông), `patch-grass`, `patch-dirt`, `plant`, `tent`, `fence` (hàng rào dây), `rocks-high`, `rocks-low`, `stones`, `bridge`, `flag`, `building-structure`, `building-roof`. Không lấy `character-archer`, `weapon-bow`, `weapon-arrow`, `target` vì dễ bị hiểu là gợi ý vai Thợ săn; không lấy `ladder`, `platform`, `building-platform`. Sau khi xem ảnh chụp, anh trai bỏ `patch-dirt` (miếng đất cam sáng, nhìn như bánh vuông trên nền đất đỏ), nên hiện còn 13 model.

Vị trí do hàm thuần `forestProps(seed, occupied)` trong [forest-layout.ts](../../src/scene/forest-layout.ts) tính, cố định theo seed `20261215`. Camera nhìn từ phía `+z`.

- **Sông** (anh trai chọn tự dựng vì gói không có model nước): [River.tsx](../../src/scene/River.tsx) dựng một dải nước chạy ngang phía sau làng, tâm ở `z = -15,5` uốn theo hình sin (`riverCenterZ`), rộng 2,6, dài 100. Từ 2026-12-16 mặt nước được làm lại vì anh trai thấy xấu: [river-surface.ts](../../src/scene/river-surface.ts) thêm vào shader hai lớp vân sóng trôi ngược nhau (texture ô lặp từ `cellPattern(seed, cells, size)`), nước nông sáng dần vào bờ và viền bọt nhấp nhô. Bờ sông là đất ẩm mờ dần vào nền, rải 130 viên sỏi (một `InstancedMesh`). Chuyển động chạy trên GPU, không còn sửa đỉnh mỗi khung. Cỏ, hoa, bụi cây không mọc trong sông nữa. `dispose()` khi gỡ.
- **Cầu** (làm lại ngày 2026-12-16 vì anh trai thấy chưa hợp lý): cầu vòm gỗ dựng bằng code ở `x = 4,6`, dài 4,6, nằm vuông góc với dòng sông, mặt cầu vừa bề ngang đường gạch và đường chạy thẳng vào hai đầu cầu (`BRIDGE`, `alongBridge`). Model `bridge.glb` không còn dùng hay nạp; file vẫn giữ trong `public/models/forest/`, xóa hay không chờ anh trai quyết. Hai đoạn hàng rào dây ở bờ gần hai bên đầu cầu. Đá dọc hai bờ: 2 `rocks-low`, 2 `stones`, 1 `rocks-high` ở bờ xa. Cây cũ của làng nằm sát sông thì bị bỏ (`nearRiver`).
- **Chòi** (anh trai chọn khung + mái): `building-structure` và `building-roof` chồng lên nhau, phóng 2,2 lần, ở vành ngoài bán kính 12 phía bên trái camera; cạnh chòi có cờ. **Lều:** 2 cái ở bán kính 12,6, đặt sau khe giữa các nhà.
- **Thông:** tối đa 14 cây ở bán kính 13–22 trong cung mở; cây nào rơi vào sông hoặc cách vật đã có dưới 2,2 thì bỏ.
- **Vật thấp:** tối đa 9 thảm cỏ và 10 cây non rải ở bán kính 5–14, kể cả phía camera vì không che lửa. Vật thấp không đổ bóng, chỉ nhận bóng.
- Mỗi model là một mesh, nên số draw call tăng khoảng 50 (cùng các lượt vẽ bóng của vật đổ bóng). Chưa đo trên iPhone.

Đã xem ảnh chụp Chrome headless ngày 2026-12-15 ở góc toàn cảnh lúc tải và ở phòng chờ; không có lỗi console. Ở góc thường của phòng chờ (lúc đó), sông và phần lớn rừng nằm ngoài khung hình hoặc chìm trong sương; nhìn rõ nhất ở màn tải.

## Model và giấy phép

Tất cả từ [Kenney](https://kenney.nl), giấy phép **CC0** (bản `License.txt` đi kèm trong từng thư mục). Anh trai tải tay ngày 2026-12-14 (Mini Forest ngày 2026-12-15) và duyệt danh sách file.

| Thư mục                     | Pack                 | File                                                                                                                                                                                                                  | Dung lượng |
| --------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `public/models/town/`       | Fantasy Town Kit 2.0 | `wall-wood`, `wall-wood-door`, `wall-wood-window-shutters`, `roof-point`, `roof-high-point`, 4 loại cây, 2 loại đá, `lantern`, `fence`, `cart`, `stall-bench`                                                         | ~0,3 MB    |
| `public/models/forest/`     | Mini Forest 1.0      | `tree`, `tree-high`, `patch-grass`, `plant`, `tent`, `fence`, `rocks-high`, `rocks-low`, `stones`, `bridge`, `flag`, `building-structure`, `building-roof`, kèm `Textures/colormap.png` gốc của pack và `License.txt` | ~0,4 MB    |
| `public/models/characters/` | Mini Characters 2.0  | `character-female-a`…`f`, `character-male-a`…`g` (13 người thường)                                                                                                                                                    | ~3,2 MB    |

- `public/models/town/Textures/colormap.png` thật ra là file **`variation-a.png`** của pack (mái xanh dương/tím), đổi tên vì GLB trỏ cứng tới `Textures/colormap.png` (anh trai chọn ngày 2026-12-14). Từ 2026-12-16 màu này được đổi lúc chạy, xem [Phong cách gothic của bản đồ](#phong-cách-gothic-của-bản-đồ).
- `fence`, `cart`, `stall-bench`: từ 2026-12-14 đã dùng (anh trai yêu cầu cảnh bớt trống). `villageExtras` đặt 3 đoạn hàng rào (mỗi đoạn 2 tấm) ở khe giữa các nhà, bán kính 10,5; từ 2026-12-16 có 2 ghế dài (bán kính 9,3 và 7,3), 1 xe kéo (9,2) và giếng đá (9), đều nằm trong cung mở, không lấn vòng ngồi.
- Không dùng các nhân vật alien, robot, zombie, knight, soldier, raider, worker vì dễ bị hiểu là gợi ý vai hoặc trạng thái chết.
- Mỗi nhân vật có 32 hoạt ảnh (`idle`, `sit`, `die`, `emote-yes`…). Người chơi dùng `sit`, `idle`, `die`; NPC dùng `walk`, `idle`.
- Nhà ghép từ 4 mảnh tường 1 ô và một mái, phóng to 1.8 lần, cửa quay vào lửa.

## Chân dung người chơi

Thêm ngày 2026-12-17 cho khung chọn, bỏ phiếu và màn hết ván ([in-game.md](in-game.md#chân-dung-người-chơi)). Không thêm file ảnh nào.

- Mỗi `Avatar` nạp xong model thì gọi `requestPortrait` trong [portrait-studio.ts](../../src/scene/portrait-studio.ts). [PortraitBooth.tsx](../../src/scene/PortraitBooth.tsx) nằm trong `<Canvas>`, mỗi khung hình chụp tối đa một nhân vật để không khựng.
- Chụp bằng chính renderer của cảnh vào `WebGLRenderTarget` 144px (MSAA 4), **không mở thêm WebGL context**. Nhân vật được clone, đứng ở khung đầu của hoạt ảnh `idle`, có sân khấu và đèn riêng nên ảnh giống nhau cả ngày lẫn đêm.
- three.js không đổi màu sang sRGB khi vẽ vào render target, nên material chụp ảnh tự đổi trong shader. `uprightPixels` ([portraits.ts](../../src/scene/portraits.ts)) lật ảnh cho đúng chiều và trả lại màu cho viền bán trong suốt, rồi ảnh thành data URL.
- `portraitStore` giữ ảnh theo model suốt phiên, mỗi model chỉ chụp một lần. 14 chân dung ở phòng 15 người tổng khoảng 255 KB.
- Cảnh ngừng vẽ khi chiếu cutscene, nên vào phòng đúng lúc đang chiếu thì chiếu xong mới có chân dung.
- Người chơi có ảnh mặt thì chân dung dùng ảnh mặt thay ảnh chụp model, và nhân vật đeo mặt nạ ảnh trước đầu: [player-faces.md](player-faces.md).

## Tài nguyên và hiệu năng

- Model nạp bằng `useGLTF` của drei với `useDraco = false`, `useMeshopt = false` để không tải bộ giải nén từ CDN. Model làng được nạp trước lúc tải trang; nhân vật chỉ nạp khi có người ngồi ghế tương ứng.
- Model nằm trong bộ nhớ đệm của `useGLTF` suốt phiên chơi, không giải phóng. Mỗi `Avatar` clone khung xương (`SkeletonUtils.clone`) và clone material để chỉnh độ trong riêng; material clone được `dispose()` khi avatar bị gỡ, texture dùng chung không bị giải phóng.
- Từ 2026-12-17 có bốn mức đồ họa (Rất thấp, Thấp, Vừa, Cao) do người chơi kéo trong [bảng cài đặt](settings.md#mức-đồ-họa): các mức thấp hạ `dpr`, tắt dần bóng đèn lửa, SMAA, bloom, bớt cỏ hoa; Rất thấp tắt cả bóng nắng và toàn bộ hậu kỳ. Từ 2026-12-18 thêm mức Cực cao (mặc định): `dpr` tới 3, bản đồ bóng nắng/trăng 2048, MSAA 4x, cỏ gấp đôi và số khóm hoa gấp đôi (khóm cũ giữ nguyên chỗ).
- Từ 2026-12-17 nhà, cây, đá, đèn lồng, hàng rào, ghế, xe kéo của làng và mọi model Mini Forest được vẽ bằng `InstancedMesh` ([model-instances.ts](../../src/scene/model-instances.ts) tính ma trận, `ModelBatch` trong [Village.tsx](../../src/scene/Village.tsx) dựng mesh): mỗi mesh của một model, cùng kiểu tô và cùng cờ đổ bóng, là một lượt vẽ. Mỗi nhà vẫn ghép từ 4 tường và 1 mái như trước. Shader tường ([wall-cover.ts](../../src/scene/wall-cover.ts)) lấy vị trí nhà từ `modelMatrix * instanceMatrix` để mỗi nhà giữ độ cũ, rêu riêng; shader gió và ánh đuốc đã tính `instanceMatrix` từ trước. Giếng vẫn là component riêng. Đo ở màn hình chính (Chromium, khổ 390×844): khoảng 240 lệnh vẽ mỗi khung trước khi gộp, 173 sau khi gộp (mức Cao). Không gộp thành một mesh duy nhất vì shader gió và tường cần vị trí riêng từng vật.
- Không "nướng" bóng tĩnh (`BakeShadows`): mặt trời đi theo chu kỳ ngày và nhân vật cử động nên bóng phải vẽ lại mỗi khung (anh trai đồng ý bỏ ngày 2026-12-17).
- `dpr` tối đa 2 ở mức Cao. Một đèn điểm (lửa), một đèn bán cầu, một đèn hướng; từ 2026-12-15 đèn lửa và đèn hướng đổ bóng, xem [Bóng đổ và hậu kỳ](#bóng-đổ-và-hậu-kỳ). Chuyển ngày/đêm chỉ đổi màu và cường độ của các đèn này, không thêm đèn.
- Khi hàng đợi cutscene khác rỗng, `<Canvas frameloop="never">`: video phủ toàn màn nên không cần vẽ cảnh.
- Ước tính draw call: làng khoảng 80, mỗi nhân vật 2. Từ 2026-12-14 thêm khoảng 15 (hàng rào, ghế, xe kéo) và 5 cho lớp cỏ cây (4 `InstancedMesh`: 180 bụi cỏ, 110 bông hoa, 60 bụi cây khi đó, 10 gốc cây; 1 `Points` 36 đom đóm). Chưa đo trên iPhone.
- Cũng ngày 2026-12-14, anh trai thấy cảnh nhiều đá quá nên Claude đổi như sau. Cỏ trước đây là 440 khối chóp xanh đậm, nhìn như hòn đá; nay là 180 bụi, mỗi bụi 7 lá mảnh, cao 0,32–0,55 (trước khi nhân `baseScale` 1,3), nghiêng ra ngoài, vẽ hai mặt (`DoubleSide`). Đá Kenney giảm từ 6 còn 2. Đá được sinh sau cùng trong `villageProps` nên vị trí nhà, cây, đèn lồng không đổi. Bụi cây đổi sang `icosahedronGeometry` chi tiết 1 cho tròn mềm hơn.
- Cỏ cây là vật thấp nên `groundScatter` rải khắp vòng tròn, kể cả phía camera; cỏ dày hơn ở vành gần lửa (bán kính 3,5–7,5) vì đó là phần camera thấy rõ nhất. Màu lấy từ `moss`, `moss-deep`, `sunrise`, `dawn`, `moonlight`, `amber`, `wood` trong `tokens.css`. Đom đóm dùng màu `sunrise`, chỉ hiện khi trời đủ tối (`skyState.nightness` từ 0,5 trở lên), nên ở phòng chờ đom đóm hiện vào buổi tối và khuya. Không dùng màu `wolf` hay `lovers` để cảnh không gợi ý vai.

## Kiểm thử

- `scene/layout.test.ts`: ghế đầu ở phía sau và quay vào lửa, 15 ghế không chạm nhau, camera lùi xa hơn khi màn hình dọc, vị trí làng cố định theo seed và không lấn vào vòng ngồi.
- `scene/characters.test.ts`: 13 ghế đầu có 13 nhân vật khác nhau, vòng lại từ ghế 14.
- `scene/gothic-tint.test.ts`: màu Kenney vào đúng nhóm vật liệu, ra màu trầm và tối hơn, đánh dấu đúng mái và lá.
- `scene/village-lights.test.ts`: mỗi nhà hai cửa sổ ở mặt quay vào lửa, mỗi đèn lồng một bóng sáng.
- `scene/cobblestone.test.ts`: gạch cố định theo seed, không chồng nhau, ghép liền khi lặp.
- `scene/village-path.test.ts`: mỗi nhà có đường tới cửa, đường chính uốn lượn và không khép vòng, nhánh nối liền đường chính, không lấn chỗ ngồi khi đủ 15 người, không đè lên vật nào, không bị gấp mặt.
- `scene/wander-route.test.ts`: NPC luôn ở trên đường, ghé đủ các nhà, lúc đi lúc dừng, lâu lâu ra cổng, đi trên mặt cầu và không đâm vào nhau. `scene/cloak.test.ts`: áo choàng hở phía trước, kín sau lưng và trên đỉnh mũ.
- `scene/mountains.test.ts`: núi nằm ngoài làng, chừa lối cho sông, chân núi trong suốt.
- `scene/village-wall.test.ts`: hàng rào bao hết làng, chỉ hở ở cổng và hai chỗ sông qua, đường đi giữa cổng.
- `scene/soft-noise.test.ts`, `scene/soil-cover.test.ts`, `scene/wind.test.ts`: nhiễu lặp liền mạch, rêu và lá không lấn chỗ ngồi, gió không nhảy cóc.
- `scene/herd.test.ts`: gia súc trong hàng rào, không chắn đường, không đè lên vật khác, cử động không giật.
- `scene/ivy.test.ts`, `scene/cloth-flow.test.ts`: dây leo bám sát tường và không che cửa, vạt áo không giật khi đi hay dừng.
- `scene/day-cycle.test.ts`, `scene/grade-effect.test.ts`: một ngày 60 giây trôi đều, đổi mặt trời sang mặt trăng lúc đèn đã tắt, màu ban đêm giữ mức cũ.
- `scene/label-spread.test.ts`: 15 thẻ tên quanh vòng nhỏ không đè nhau, thẻ không bị đẩy quá xa.
- `scene/victory-mood.test.ts`, `scene/sky-state.test.ts`: chỉ đổi không khí khi hết ván và có kết quả, sao và đom đóm hiện dần.
- `scene/torch.test.ts`, `scene/fire-share.test.ts`: đuốc chỉ cháy từ buổi tối, lửa trại ban ngày còn 30%.
- `scene/flowers.test.ts`, `scene/cell-pattern.test.ts`: hoa không mọc trong vòng ngồi, vân nước ghép liền khi lặp.
- `scene/portraits.test.ts`: ảnh chân dung đọc từ WebGL được lật đúng chiều, viền bán trong suốt không bị tối.
- Phần render chưa có test tự động (cần WebGL).

## Giới hạn

- Mới xem qua ảnh chụp headless; màu và độ sáng trên màn iPhone có thể khác.
- Ở góc toàn cảnh camera thấy nhiều nhà, cây hơn cùng lúc; chưa đo FPS của màn tải trên iPhone.
- Chưa đo FPS, nhiệt độ máy trên iPhone. Từ 2026-12-15 mỗi khung có thêm 7 lượt vẽ bóng (1 đèn hướng, 6 mặt đèn lửa chỉ với nhân vật) và các lượt hậu kỳ (bloom nhiều mức, SMAA 3 lượt) ở độ phân giải tới `dpr` 2; nếu iPhone nóng hay giật thì cần hạ `dpr` hoặc tắt bớt, hỏi anh trai trước. Từ F4 cảnh ngừng vẽ trong lúc phát cutscene.
