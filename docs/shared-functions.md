# Thành phần dùng chung

> **Trạng thái:** có lớp mạng và store của F1; component, hàm phòng chờ và cảnh 3D của F2; hàm trong ván và cutscene của F3; `HoldButton` và âm thanh (`src/audio/`); thẻ vai 3D của F4; `resume` và `watchWake` của F5. Hành vi chi tiết: [features/room-connection.md](features/room-connection.md), [features/lobby.md](features/lobby.md), [features/village-scene.md](features/village-scene.md), [features/in-game.md](features/in-game.md).

## Bảng màu

[src/styles/tokens.css](../src/styles/tokens.css) khai báo biến CSS trên `:root`, được nạp một lần qua [global.css](../src/styles/global.css). Component dùng `var(--color-…)` trong file `*.module.css` của mình, không viết mã màu rời rạc.

10 màu đầu lấy từ bảng màu của cutscene trong tài liệu BE (`docs/cutscene-prompt.md`, mục _Bảng màu_), để giao diện cùng tông với video. 4 màu đá rêu thêm ngày 2026-12-14 cho [giao diện đá rêu](features/stone-ui.md); phần mô tả làng trong tài liệu cutscene có mái phủ rêu nên vẫn cùng tông.

| Biến                 | Mã        | Vai trò                                 |
| -------------------- | --------- | --------------------------------------- |
| `--color-night`      | `#0B1426` | Nền đêm, nền ứng dụng, `theme-color`    |
| `--color-night-mid`  | `#1C3A5E` | Đêm, mảng giữa                          |
| `--color-moonlight`  | `#C9D6E3` | Ánh trăng, màu chữ mặc định             |
| `--color-amber`      | `#E8A33D` | Ánh sáng ngày, đuốc, đèn lồng           |
| `--color-sunrise`    | `#F4C97A` | Nắng sớm                                |
| `--color-dawn`       | `#F2B48C` | Bình minh u ám                          |
| `--color-wolf`       | `#8B1E2D` | Điểm nhấn Sói                           |
| `--color-lovers`     | `#E57A9A` | Điểm nhấn Cặp đôi                       |
| `--color-pack`       | `#FF6B5E` | Tên đồng bọn Sói                        |
| `--color-wood`       | `#5A4632` | Gỗ, đất                                 |
| `--color-mist`       | `#8C96A3` | Sương                                   |
| `--color-moss`       | `#5C7A35` | Rêu sáng trên mép nút                   |
| `--color-moss-deep`  | `#3F5A24` | Rêu tối                                 |
| `--color-stone`      | `#585C54` | Mặt đá của nút, nhãn                    |
| `--color-stone-dark` | `#262923` | Viền, cạnh dày và rãnh của đá           |
| `--color-daylight`   | `#FFE27A` | Đường nối của Bảo vệ trong cuốn phim 3D |

Bốn biến font: `--font-heading` (tiêu đề), `--font-label` (nhãn ngắn), `--font-name` (nút, tên vai), `--font-body` (còn lại, gồm tên người chơi). `global.css` gán `--font-body` cho `body`; `button`, `input`, `select`, `textarea` kế thừa. Font khai báo trong [src/styles/fonts.css](../src/styles/fonts.css), quy tắc chọn font ở [features/stone-ui.md](features/stone-ui.md#font-chữ).

`palette.ts` của cảnh 3D đọc 10 màu đầu cùng `stone`, `stone-dark`, `moss`, `moss-deep`, `daylight`.

## Cấu hình — [src/config.ts](../src/config.ts)

- **`resolveEndpoints(raw)`** → `{ httpBase, wsBase } | null`: đổi `VITE_API_URL` thành địa chỉ HTTP và WebSocket. `null` khi thiếu hoặc sai.
- **`endpoints`**: kết quả của hàm trên với biến môi trường lúc build. Màn hình phải xử lý trường hợp `null`.

## Giao thức — [src/protocol/](../src/protocol/)

- **`generated/`**: kiểu `ts-rs` từ BE (`ServerMessage`, `ClientMessage`, `StateView`, DTO HTTP…). Cập nhật bằng `pnpm sync:protocol`, không sửa tay.
- **`constants.ts`**: `PROTOCOL_VERSION`, `CloseCode`, `endForCloseCode(code)` → `ConnectionEnd | null`, `reconnectDelayMs(attempt)` (1s, 2s, 4s, 8s, tối đa 15s), `HEARTBEAT_INTERVAL_MS`, `REQUEST_TIMEOUT_MS`.
- **`guards.ts`**: `parseServerMessage(text)` → `ServerMessage | null`; `isCreateRoomResponse`, `isJoinRoomResponse`, `isRoomInfoResponse`, `isHttpErrorBody`. Chỉ kiểm tra nông.

## Mạng — [src/net/](../src/net/)

- **`createRoomsApi(httpBase, fetch?)`**: `createRoom`, `joinRoom`, `getRoom`, trả `HttpResult<T>`, không `throw`. Ảnh mặt: `uploadFace(code, token, blob)` (`PUT` JPEG, `FACE_MIME`), `deleteFace(code, token)`, `getFace(code, token, playerId)` → `HttpResult<Blob>`, token luôn nằm ở header `Authorization`; xem [features/player-faces.md](features/player-faces.md). **`roomSocketUrl(wsBase, code)`**: đường dẫn WebSocket của phòng.
- **`createCredentialStore(storage)`**: `load`, `save`, `clear` token theo mã phòng; nuốt lỗi của storage.
- **`createRoomConnection(options)`**: `start`, `stop`, `resume` (kết nối lại ngay hoặc `ping` thử khi app quay lại, xem [features/room-connection.md](features/room-connection.md)), `request(ClientMessage)` → `Promise<RequestResult>`. Nhận `socketFactory` để test; mặc định dùng `WebSocket` của trình duyệt.
- **`connectRoom(options)`**: reset store, mở kết nối, đổ message vào store, xóa token khi phiên kết thúc (`forgetsCredentials(end)`). Trả `RoomConnection`; màn hình phải gọi `stop()` khi rời phòng.
- **`watchWake(onWake, page?, network?)`** ([wake.ts](../src/net/wake.ts)): gọi `onWake` khi trang hiện lại (`visibilitychange`), có mạng (`online`) hoặc khôi phục từ bộ nhớ đệm (`pageshow`). Mặc định nghe `document` và `window`; trả hàm gỡ listener.

## Store — [src/store/](../src/store/)

- **`roomStore`**, **`useRoom(selector)`**: trạng thái phòng dùng chung cho UI 2D và cảnh 3D. **`createRoomStore()`** tạo store riêng cho test.
- **`applyServerMessage(snapshot, message, receivedAt)`**: hàm thuần cập nhật trạng thái theo một message.
- **`remainingMs(view, clockOffsetMs, now)`**, **`clockOffsetMs(serverTime, receivedAt)`**: thời gian còn lại tới `deadline_at`, đứng yên khi tạm dừng.
- **`phaseClock(view, clockOffsetMs, now)`** → `{remainingMs, waitingCutscene} | null`: như trên nhưng không tính phần cutscene còn chiếu; khi `now < cutscene_until` thì đứng yên ở thời lượng pha và `waitingCutscene = true`.
- **`cutscenes`**, **`cutsceneSeq`**, **`shiftCutscene()`**: hàng đợi cutscene; `cutsceneSeq` tăng mỗi lần lấy ra (hàng rỗng thì không đổi), để hai cutscene trùng tên liền nhau vẫn là hai lượt phát.

- **`chats`**, **`chatSeq`**, **`expireChat(playerId, seq)`**: câu chat mẫu mới nhất của từng người. `expireChat` chỉ xóa khi `seq` còn khớp, nên hẹn giờ của câu cũ không xóa nhầm câu mới.

- **`film`**: phim cuối ván `{view, autoplay}`, tự xóa khi phòng rời `game_over`.

## Cuốn phim sự thật — [src/film/](../src/film/)

- **`build-film.ts`**: hàm thuần `buildFilm(film, result)` → `FilmBeat[]` (rỗng khi không có gì để chiếu), `hasFilm(film)`, `mostSuspected(suspicions)`, `trimChats(entries, limit)`.
- **`film-store.ts`**: `playFilm(film, result)`, `nextBeat()` (hết cảnh thì tự đóng), `stopFilm()`; hook `useFilmBeat()` trả cảnh đang chiếu hoặc `null`, `useFilm(selector)`.
- Hành vi chi tiết: [features/truth-film.md](features/truth-film.md).

## Chat mẫu — [src/chat/](../src/chat/)

- **`phrases.ts`**: `CHAT_TEXT` (mã câu → chữ), `CHAT_PHRASES` (thứ tự trong bảng), `isChatPhrase(value)`.
- **`quick-chat.ts`**: hàm thuần `canChat(view)`, `latestChats(chats, limit)`, `coversGathering(sheetTop, viewportHeight)`, `panelTop(...)`, `clampBubbleX(...)`; hằng `CHAT_COOLDOWN_MS`, `BUBBLE_MS`.
- **`chat-expiry.ts`**: `watchChatExpiry(store)` hẹn giờ xóa từng câu, trả hàm dừng; phải gọi hàm dừng khi rời phòng.
- **[avatar-cover.ts](../src/scene/avatar-cover.ts)**: `setAvatarsCovered(bool)`, `useAvatarsCovered()`; `ChatFeed` bật khi đang hiện để ẩn bong bóng 3D.
- Hành vi chi tiết: [features/quick-chat.md](features/quick-chat.md).

## Dịch vụ — [src/app/services.ts](../src/app/services.ts)

- **`roomsApi`**: `createRoomsApi(endpoints.httpBase)`, `null` khi thiếu `VITE_API_URL` (khi đó `App` chỉ hiện lỗi cấu hình).
- **`credentialStore`**: `createCredentialStore` trên `window.localStorage`; lỗi của storage bị nuốt như mô tả ở F1.

## Phòng chờ — [src/lobby/](../src/lobby/)

Hàm thuần, không I/O:

- **`validation.ts`**: `checkNickname(raw)` → `{ok, nickname}` hoặc `{ok: false, reason: 'empty' | 'too_long'}` (trim, 1–10 code point); `nicknameProblemText(reason)`; `normalizeRoomCode(raw)` → 6 chữ số hoặc `null`; `joinLink(origin, code)` → link trong QR.
- **`messages.ts`**: `httpFailureText(HttpFailure)`, `commandErrorText(RequestFailureCode)`, `endNoticeText(ConnectionEnd)` → `{title, body, action, mascot}`, `lookupMascot(HttpFailure)` → `MascotPose` (`lost` khi `not_found`, còn lại `error`). Bảng câu chữ khai báo bằng `Record` theo kiểu sinh từ BE, nên BE thêm mã lỗi mới thì `tsc` báo thiếu.
- **[`game/name-color.ts`](../src/game/name-color.ts)**: `nameColor(you, playerId)` → màu tên hoặc `undefined`: hồng cho cặp đôi khi người xem là Cupid hoặc là người yêu của người đó, đỏ cho đồng bọn khi người xem là Sói. Dùng cho mọi nơi hiện tên trong ván.
- **`settings.ts`**: `NUMBER_LIMITS`, `ROLE_ORDER`, `ROLE_LABELS`, `MODERATOR_MODES`, `MODERATOR_MODE_LABELS`, `stepNumber(value, limit, ±1)`, `formatSeconds(s)`, `countPlayers(players)` (bỏ quản trò đứng ngoài), `roleSetupText(role_setup, roles)`, `ROLE_GROUPS` (vai đặc biệt chia theo phe), `enabledRoles(roles, keys?)` (các vai đang bật), `roleTallyText(role_setup, roles)` và `seatsCovered(role_setup, roles)` (dòng đếm của bảng chọn vai), `roleSetupWarning(role_setup)` (câu cảnh báo hoặc `null`), `wolfLimit(role_setup)` (giới hạn nút −/+ của số Sói, lấy từ server). Giới hạn số chép từ tài liệu BE chỉ để chặn nút +/−; server vẫn kiểm tra.

## Trong ván — [src/game/](../src/game/)

Hàm thuần cho màn hình trong ván, không I/O. Không tự tính luật: chỉ đổi `state` thành chữ và lệnh.

- **`labels.ts`**: `ROLE_NAMES`, `ROLE_DESCRIPTIONS`, `TURNED_ROLE_NAME`, `roleName(role, turned)` (trả "Bán sói (đã hóa Sói)" khi `half_wolf` đã hóa, còn lại `ROLE_NAMES[role]`), `PHASE_TITLES`, `NIGHT_STEP_NAMES`, `ALIGNMENT_TEXT`, `WINNER_TEXT`, `NO_WINNER_TEXT`, `phaseTitle(kind, night, step)`, `sameSideText(sameSide)` ("Cùng phe" hoặc "Khác phe", dùng cho kết quả của Thám tử ở khung chọn, bảng chi tiết và cuốn phim). Khai báo bằng `Record` theo kiểu sinh từ BE, nên BE thêm vai hay pha mới thì `tsc` báo thiếu.
- **`role-guide.ts`**: nội dung thư viện vai trò. `ROLE_GUIDE` (`{camp, win, night, notes}` cho từng vai), `GUIDE_ROLES` (thứ tự hiển thị), `CAMP_NAMES`, kiểu `Camp`, `ROLES_LOSING_POWER` (vai mất năng lực khi làng treo Già làng, chỉ để hiển thị, khớp `Role::loses_power_when_elder_lynched` của BE), `isWolfRole(role)` (đúng cho Sói, Sói Đầu Đàn, Sói Pháp Sư; đừng so thẳng với `werewolf`. Không gồm Bán sói đã hóa). Luật gốc ở `game-rules.md` của BE. Chi tiết: [features/role-library.md](features/role-library.md).
- **`prompt.ts`**: `PROMPT_COPY` (câu hướng dẫn, nút xác nhận, câu sau khi gửi theo `prompt.action`), `isTargetAction(action)`, `selectionLimit(action, charmCount)` (Cupid và Thám tử 2, Kẻ thổi sáo theo `prompt.charm_count`, còn lại 1), `blockedTargets(action, youId, knowledge)` (người mà Kẻ thổi sáo, Thợ săn, Thám tử hay Thợ săn quái thú không chọn được; vai khác trả tập rỗng), `toggleTarget(selected, id, limit)`, `promptCommand(action, {targets, save}, limit)` → `ClientMessage | null` (`null` khi chưa chọn đủ), `awaitsAction(prompt)` (có `prompt` chưa gửi, trừ thao tác ban ngày để không lộ vai), `isDaytimeAction(action)` (`shaman_hex`, `priest_splash`), `withoutGoneTargets(selection, targets)` (bỏ người đang chọn mà không còn trong `prompt.targets`).
- **`pack.ts`**: `packNames(ids, wolfRoles, directory)` ghi "An (Sói Đầu Đàn), Bình"; `biterNames(ids, wolfRoles, directory)` ghi "An (x2), Bình" cho lựa chọn cắn. `wolfRoles` lấy từ `knowledge.wolf_roles`.
- **`votes.ts`**: `tallyVotes(votes, seatOf)` → `{byTarget, abstained}`: gom người vote theo mục tiêu, xếp theo ghế. Chỉ để hiển thị, không quyết định ai bị treo.
- **`moderator.ts`**: `moderatorControls(view)` → `{skip, extend, pause, resume, end}` theo bảng quyền M3.2 của BE; `canVoteResume(view)`; `EXTEND_SECONDS = 30`.
- **`players.ts`**: `bySeat`, `playerDirectory(players)` → `{name, names, seat, get}` (id lạ trả `UNKNOWN_PLAYER`), `formatClock(ms)` → `m:ss` làm tròn lên.
- **`use-now.ts`**: hook `useNow(intervalMs)` trả `Date.now()` cập nhật theo chu kỳ, tự dọn timer.

## Cutscene — [src/cutscene/](../src/cutscene/)

- **`CutsceneStage`**: bọc nội dung phòng, phát hàng đợi cutscene trên một thẻ `<video>` toàn màn hình (tải trước video do `src/loading/` lo). Lấy engine từ `AudioEngineContext` để nối tiếng video, và bọc lại `SoundContext` để bật tiếng thì mở khóa thẻ video. Chi tiết: [features/in-game.md](features/in-game.md#cutscene).
- **`cutscenes.ts`**: `CUTSCENE_IDS` (đủ 12 id của giao thức), `cutsceneUrl(id)` → `/cutscenes/<id>.mp4`, `CUTSCENE_WATCHDOG_MS`, `CUTSCENE_FADE_SECS`, `shouldFadeOut(currentTime, duration, fadeSecs)`.

## Tải asset — [src/loading/](../src/loading/)

- **`roomAssets()`** ([assets.ts](../src/loading/assets.ts)) → danh sách `Asset` (`fonts`, `file` có `url`, `video` có `url`) gồm font, model làng, model nhân vật, texture, ảnh thẻ, video. `CARD_FACES`: mặt sau + mọi vai.
- **`preloadAssets(assets, loaders, onProgress, videoConcurrency?, pacing?)`** ([preload.ts](../src/loading/preload.ts)): tải font và file song song, rồi video tối đa `VIDEO_CONCURRENCY` (2) cùng lúc; gọi `onProgress({done, total})` mỗi khi một mục xong. Mục lỗi vẫn tính là xong; không bao giờ reject. `progressRatio` → 0..1 (chưa có tổng thì 0). `SKIP_AFTER_MS` = 10 giây. `pacing` (`Pacing`: `speed`, `now`, `wait`; mặc định `FULL_SPEED`) cho mỗi mục nghỉ `restAfter(loadMs, speed)` sau khi tải; `paced(speed)` dùng đồng hồ và timer thật; `LOAD_SPEED` = 0,8. `timedPercent(loadRatio, elapsedMs, minMs)` → 0..100, số nhỏ hơn giữa tiến độ tải và thời gian.
- **`browserLoaders`** ([browser-loaders.ts](../src/loading/browser-loaders.ts)): `fonts` qua `document.fonts.load`, `file` qua `fetch`, `video` tạo thẻ `<video>` ẩn giữ trong `body` suốt trang và chờ `canplaythrough`/`error`. Tác dụng phụ: gắn một `div` ẩn vào `body`.
- **`roomPreload`**, **`useRoomPreload(select)`** ([preload-store.ts](../src/loading/preload-store.ts)): store `{started, finished, done, total}`; `roomPreload.start(assets, loaders)` chỉ chạy lần đầu mỗi trang. `createPreloadStore(pacing?)` tạo store riêng; `roomPreload` và `startPreload` chạy ở `LOAD_SPEED`.
- **`startAssets()`**, **`ROOM_LOADING_IMAGES`** ([assets.ts](../src/loading/assets.ts)): font và 6 ảnh giao diện ngoài phòng cho màn mở game; 4 ảnh nền màn vào phòng.
- **`setRoomReady(ready)`**, **`useRoomReady()`** ([room-ready.ts](../src/loading/room-ready.ts)): cờ phòng đã vào xong (màn tải vào phòng đã hết hoặc đang mờ). `RoomScreen` ghi, gỡ thì về `false`; `AudioProvider` đọc để chọn nhạc.
- **`startPreload`**, **`useStartPreload(select)`** ([preload-store.ts](../src/loading/preload-store.ts)): store tiến độ riêng của màn mở game, cùng kiểu `roomPreload`.
- **`InkReveal`** ([InkReveal.tsx](../src/loading/InkReveal.tsx)): canvas phủ khối cha, vẽ ảnh `src` lên bằng nét cọ mực trong `INK_DRAW_MS` (1,5 giây) theo `seed`, xong gọi `onDone`; ảnh lỗi thì gọi `onDone` ngay. Dọn `requestAnimationFrame` khi gỡ. Hàm thuần đi kèm trong [ink.ts](../src/loading/ink.ts): `brushStrokes`, `strokeProgress`, `coverRect` (như `object-fit: cover` canh mép trên), `pathLength`, `pointAt`, `tipScale`.
- **`TipLoading`** ([TipLoading.tsx](../src/loading/TipLoading.tsx)): khung màn tải chung, phủ toàn màn (`position: fixed`, `z-index: 30`). Props: `images?` (ảnh nền đổi mỗi 4 giây, mỗi ảnh vẽ lên bằng `InkReveal`, trừ khi bật giảm chuyển động; không có thì trong suốt), `showTips?` (mặc định có), `framed?` (bảng đen, mặc định có), `percent`, `status`, `leaving?` (mờ dần `fadeMs?`, mặc định `LOADING_FADE_MS` = 0,6 giây, rồi gọi `onExited?`), `onSkip?` (có thì hiện nút Vào luôn).
- **`LOADING_TIPS`**, **`SLIDE_MS`**, **`cycled(items, step)`**, **`useSlideStep(intervalMs?)`** ([tips.ts](../src/loading/tips.ts)): bộ mẹo, nhịp 4 giây, lấy phần tử quay vòng (danh sách rỗng trả `undefined`), hook đếm bước có dọn timer.
- **`StartLoading`** ([StartLoading.tsx](../src/loading/StartLoading.tsx)): màn tải khi mở game, gọi `onReady` khi đã tải xong và thanh đầy sau `START_MIN_MS` (4 giây).
- Màn hình dùng chúng: `StartLoading` (gắn trong `App.tsx`) và `LoadingScreen` trong `src/screens/room/`. Chi tiết: [features/loading-screen.md](features/loading-screen.md).

## Âm thanh — [src/audio/](../src/audio/)

- **`AudioProvider`** ([AudioProvider.tsx](../src/audio/AudioProvider.tsx)): bọc các route trong `App.tsx`, giữ một engine cho cả app, chọn bản nhạc theo route và `state` qua `screenTrack` (`loading` ngoài phòng và lúc phòng chưa vào xong, sau đó theo `musicTrackFor`), nhỏ nhạc khi có cutscene, phát tiếng bấm cho mọi nút.
- **`useSound()`** → `{soundOn, setSound(on)}`, **`useAudioEngine()`** → engine ([sound-context.ts](../src/audio/sound-context.ts)). Ngoài `AudioProvider` thì nhận giá trị im lặng, không làm gì.
- **`SoundToggle`**, **`CornerSoundToggle`** ([SoundToggle.tsx](../src/audio/SoundToggle.tsx)): nút đá `size="sm"` chỉ có icon loa, `aria-pressed`, `aria-label`; bật/tắt chung tiếng video, tiếng bấm và nhạc nền. `CornerSoundToggle({settings = true})` đặt nút loa và nút cài đặt cố định ở góc trên bên phải (màn nhập tên); menu chính truyền `settings={false}` để chỉ còn nút loa.
- **`createAudioEngine()`**: `setEnabled(on)` (gọi trong thao tác chạm: tạo `AudioContext`, phát bản nhạc đang chọn, mở khóa thẻ audio thứ hai bằng WAV im lặng), `setMusic(track, ducked)` (chuyển bài qua hai thẻ audio luân phiên, to dần/nhỏ dần 1 giây; tắt rồi bật tiếng khi bài không đổi thì phát tiếp từ chỗ đã tắt), `playSfx(kind)` (không làm gì khi tắt tiếng), `attachVideo(element)` và `setVideoLevel(level, fadeSecs)` (đưa tiếng video qua `GainNode` để mờ dần), `setVolumes({music, sfx})` (độ lớn hai bus tổng: Nhạc gồm nhạc nền và tiếng video, SFX gồm tiếng bấm và âm báo chat), `dispose()`. `volumeGain(volume)` đổi giá trị thanh trượt 0–1 sang độ lớn theo đường cong bình phương.
- **`useVolumes`** ([volume.ts](../src/audio/volume.ts)): store zustand `{volumes: {music, sfx}, setVolume(kind, value)}`, lưu ở `localStorage` khóa `masoibipbom:volume`; `readVolumes(storage)`, `saveVolumes(storage, volumes)`, `clampVolume(value)` (0–1, bước `VOLUME_STEP` 5%). `AudioProvider` đẩy giá trị vào engine. Chi tiết: [features/settings.md](features/settings.md). `AudioProvider` giữ một engine.
- **`sounds.ts`**: `SFX_TONES` (`tap`, `confirm`, `danger`, `chat`), `sfxKindFor(variant)`, `MusicTrack` (`loading`, `room`, `night`, `day`, `win_village`, `win_werewolves`, `win_lovers`, `win_fool`; Kẻ thổi sáo và Thợ săn người thắng cũng dùng `win_fool`), `MUSIC_TRACKS` (đường dẫn file), `musicTrackFor(kind, winner)`, `screenTrack(inRoom, roomReady, roomTrack)` (ngoài phòng luôn là `loading`), `musicLevel(track, enabled, ducked)` (nhạc thắng im khi đang chiếu video), `startsFromBeginning(track)`, các hằng `MUSIC_VOLUME`, `MUSIC_DUCK`, `MUSIC_FADE_SECS`. Chi tiết: [features/in-game.md](features/in-game.md#âm-thanh).

## Component — [src/components/](../src/components/)

Phong cách chung và nguồn ảnh, font: [features/stone-ui.md](features/stone-ui.md).

- **`Button`**: nút đá rêu. `variant`: `primary` (chữ hổ phách), `secondary` (chữ trăng), `danger` (đá ám đỏ), `ghost` (chữ trơn gạch chấm, không có đá). `size` `md` (cao 48px, mặc định) | `sm` (44px, dùng cho chip và nút +/−). `busy` vừa khóa nút vừa đặt `aria-busy`. Truyền `aria-pressed` thì nút có trạng thái chọn: lún xuống, chữ sáng. Mặc định `type="button"`. Gắn `data-variant` để `CutsceneStage` chọn tiếng bấm. Ngoài `/room/` (`<html data-backdrop="night">`) nút không phải `ghost` đổi sang ảnh `ui/menu-button.webp`; thêm thuộc tính `data-icon` cho nút chỉ có icon để dùng ảnh vuông `ui/icon-button.webp`. Xem [features/main-menu.md](features/main-menu.md#khung-bảng-ngoài-phòng).
- **`HoldButton({durationMs, onComplete, holdingLabel, children, variant?, size?, busy?, disabled?})`**: nút phải nhấn giữ đủ `durationMs` mới gọi `onComplete`; hiện tiến độ và `holdingLabel(giâyCònLại)`. Hủy khi thả, mất pointer capture hoặc mất focus; bàn phím giữ phím cách/Enter. Hàm thuần ở [hold.ts](../src/components/hold.ts): `holdProgress`, `holdSecondsLeft`, `isHoldKey`. Dùng cho nút Kết thúc ván.
- **`Field`**: nhãn + ô nhập kiểu rãnh khắc + dòng lỗi (`aria-invalid` làm viền đỏ, `aria-describedby`). Ngoài `/room/` ô nhập đổi sang nền đá đen viền bạc. Cỡ chữ 16px để Safari iOS không tự phóng to khi chạm. **`ErrorText`**: dòng lỗi `role="alert"`, không hiện gì khi `null`.
- **`Screen`**: khung màn hình nổi trên cảnh 3D, có lề safe area; `align` `center` | `stretch`. `stretch` cao đúng một màn (`100dvh`), nên khối dài bên trong phải có `min-height: 0` để co lại và tự cuộn (như hai sheet của phòng chờ và trong ván). **`Panel`**: tấm gỗ sẫm nẹp sắt, nền đặc, đặt lại `--color-mist` sáng hơn cho nội dung bên trong. Khối khác muốn cùng kiểu thì dùng `composes: panel from '…/components/Screen.module.css'` rồi chỉnh `padding`, `max-width` (như `Lobby`, `RoomHeader`). Nội dung cần cách mép ít nhất khoảng 1.2rem để không đè lên khung. Ngoài `/room/` (khi `<html data-backdrop="night">`) mọi `.panel` đổi sang khung đá đen viền bạc `ui/night-panel.webp` với lề trong riêng, xem [features/main-menu.md](features/main-menu.md#khung-bảng-ngoài-phòng).
- **`Mascot({pose})`** ([Mascot.tsx](../src/components/Mascot.tsx)): ảnh sói `public/mascot/{lost,error,rotate}.webp`, rộng tối đa 12rem, căn giữa, `alt` rỗng.
- **`GameTitle({className?})`** ([GameTitle.tsx](../src/components/GameTitle.tsx)): ảnh tên game dạng huy hiệu kèm tia lấp lánh, là thẻ `h1`. Từ ngày 2026-12-18 không màn nào dùng, chờ anh trai quyết định giữ hay bỏ; xem [features/stone-ui.md](features/stone-ui.md#tên-game).
- **`Dialog({open, label, onClose, className?, children})`** ([Dialog.tsx](../src/components/Dialog.tsx)): khung đá nổi giữa màn trên lớp phủ tối, gắn bằng portal vào `body`. Tự giữ hiệu ứng mở và đóng (`usePresence`, `useOverlayMotion`), nên sau khi `open` thành `false` thì khung còn gắn thêm khoảng 0,28 giây để mờ đi. Chạm ra ngoài khung hoặc bấm Esc thì gọi `onClose`. `role="dialog"`, `aria-modal`, `aria-label={label}`. Dùng cho Cài đặt và hai khung Tạo phòng, Vào phòng của menu chính. `className` gắn thêm vào khung, ví dụ để đổi `--panel-art`/`--panel-slice` sang ảnh khung khác.
- **`Title`** (`h1`) và **`Heading`** (`h2`), file [Title.tsx](../src/components/Title.tsx): tiêu đề có thanh phân cách hai bên, nhận `children` và `className`. Cả hai giữ chữ trên một dòng, thanh phân cách tự co khi màn hẹp; tiêu đề dài thì nơi dùng phải tự giảm cỡ chữ (như `EndNotice`, cỡ chữ theo bề ngang màn hình).
- **`QrCode({value, label})`**: dùng `encode` của `uqr` (mức sửa lỗi M, viền 2 ô) rồi vẽ SVG, màu lấy từ biến CSS. Màu nền sáng đổi được qua biến `--qr-light` đặt ở phần tử cha (mặc định `--color-moonlight`).
- **`Portrait({seat, playerId?, size?, dead?})`** ([Portrait.tsx](../src/components/Portrait.tsx)): chân dung tròn của nhân vật ngồi ghế `seat`; có `playerId` và người đó có ảnh mặt thì dùng ảnh mặt (`useFaceUrl`), gắn `data-face`; `size` `sm` (mặc định, 2,25rem) | `md` (3,2rem), `dead` thì ảnh xám. Nằm trong nút có `aria-pressed="true"` thì tự có viền hổ phách. Trang trí thôi (`aria-hidden`), luôn để tên bên cạnh. Chưa có ảnh thì hiện khung trống.
- **`SkullIcon`** ([SkullIcon.tsx](../src/components/SkullIcon.tsx)): icon đầu lâu màu đỏ mờ, có `aria-label` "Đã chết". Dùng thay chữ "Đã chết" trong danh sách người chơi.
- **`Collapse({open, id?, shrink?, children})`** ([Collapse.tsx](../src/components/Collapse.tsx)): khối co giãn có hiệu ứng trượt chiều cao và mờ dần bằng GSAP. Khi đóng thì cao 0, `inert`, `aria-hidden`. `shrink` cho khối co theo flex (`min-height: 0`) để nội dung cuộn bên trong; chỉ dùng cho sheet ngoài cùng. Chi tiết: [features/motion.md](features/motion.md).
- **`useSwipeToggle(open, setOpen, opensToward)`** ([swipe-toggle.ts](../src/components/swipe-toggle.ts)): trả `{onPointerDown, onPointerUp, onPointerCancel, onClick}` để trải vào nút tay nắm của sheet; chạm thì đảo trạng thái, vuốt quá `SWIPE_PX` (24px) về `opensToward` (`up` | `down`) thì mở, ngược lại thì thu. Hàm thuần `swipeIntent(deltaY, opensToward, open)`. Tay nắm cần `touch-action: none`. Chi tiết: [features/motion.md](features/motion.md#vuốt-tay-nắm).
- **`motion.ts`** ([motion.ts](../src/components/motion.ts)): `MOTION_SECS` (0,28 giây). `useCollapseMotion(open)` → ref gắn vào khối cần co giãn (`Collapse` dùng). `usePresence(open)` → `{mounted, closing, exited}`: giữ phần tử trong DOM tới khi gọi `exited()`. `useOverlayMotion(closing, onExited)` → `{overlay, panel}`: hai ref cho nền và khung của lớp phủ; hiệu ứng vào chạy lúc gắn, hiệu ứng ra chạy khi `closing` rồi gọi `onExited`. Mọi tween được hủy hoặc `revert()` khi unmount. `usePageEnter()` → ref gắn vào `<main>` (`Screen` đã dùng sẵn); `usePageExit(leaving, onExited)` → ref của khối bọc trang (`PageTransition` dùng). Chi tiết: [features/motion.md](features/motion.md#chuyển-trang).

## Ảnh mặt — [src/faces/](../src/faces/)

Chi tiết: [features/player-faces.md](features/player-faces.md).

- **`crop.ts`**: hằng `FACE_WIDTH_PX` (288), `FACE_HEIGHT_PX` (216), `FACE_ASPECT` (4:3), `FACE_CORNER` (bán kính góc bo theo bề ngang) và `FACE_CORNER_CSS` (giá trị `border-radius` cho khung crop), `MAX_FACE_BYTES` (32 KiB), `MAX_ZOOM` (4). Hàm thuần trên `CropView {scale, x, y, rotation}` (`rotation` tính bằng radian, chiều kim đồng hồ trên màn hình): `coverScale(image, frame, rotation?)` (mức phóng nhỏ nhất để phủ khung ở góc xoay đó), `initialView`, `clampView` (ảnh luôn phủ khung, giới hạn tính trên trục của ảnh đã xoay), `pivotView(view, scale, rotation, focus, image, frame)` (vừa phóng vừa xoay quanh điểm chạm), `zoomView` và `rotateView` (trường hợp riêng của `pivotView`), `wrapRotation` (đưa góc về −π…π), `faceTransform(view, image, frame, output)` (ma trận `setTransform` để vẽ ảnh gốc lên canvas đầu ra). `encode.ts`: `encodeFace(source, matrix)` nhận ma trận này.
- **`encode.ts`**: `smallestFittingJpeg(encode, maxBytes)` thử lần lượt `JPEG_QUALITIES` và trả blob JPEG đầu tiên vừa giới hạn, không vừa thì `null`. `encodeFace(source, rect)` vẽ vùng cắt ra canvas 288×216 rồi gọi hàm trên.
- **`face-store.ts`**: `faceStore` (zustand vanilla) giữ `{revision, url}` theo `playerId`; `useFaceUrl(playerId?)` → object URL hoặc `null`. `watchFaces(roomStore, faces, {fetchFace, createUrl, revokeUrl})` theo dõi `players[].face`, tải ảnh mới, giữ ảnh cũ tới khi ảnh mới về, bỏ ảnh khi xóa hoặc rời phòng, bỏ qua kết quả về muộn; trả hàm dừng, hàm này `revokeUrl` mọi ảnh và xóa store. `RoomScreen` gọi cùng vòng đời kết nối.
- **`face-mask.ts`**: `attachFaceMask(root, rest, headGeometry, texture)` gắn tấm ảnh bo góc vào xương `head` của bản sao nhân vật; mặt nạ ôm theo mặt da nhờ raycast tại từng đỉnh (`faceDepths`, lưu theo geometry; `plateGeometry` là lưới chữ nhật bo góc có uv phủ cả ảnh, đường viền từ `roundedOutline`), vị trí xương lấy từ scene gốc `rest`. Trả `{mesh, material, detach}`; `detach()` gỡ mesh và `dispose` geometry, material (texture do nơi gọi dọn).
- **`face-messages.ts`**: `FACE_TEXT` và `faceFailureText(failure)`: câu báo lỗi tiếng Việt cho luồng ảnh mặt.
- **`FaceButton({code, youId})`**: nút ở header lobby, mở hộp thoại chọn, crop, lưu và xóa ảnh. Đọc token qua `credentialStore`, gọi `roomsApi`.

## Cài đặt — [src/app/SettingsButton.tsx](../src/app/SettingsButton.tsx)

- **`SettingsButton`**: nút bánh răng `size="sm"` mở lớp phủ Cài đặt (âm lượng Nhạc, Hiệu ứng và thanh kéo đồ họa 5 nấc). Không nhận props; tự giữ trạng thái mở. Đặt cạnh `SoundToggle`. Chi tiết: [features/settings.md](features/settings.md).
- **`SettingsDialog({open, onClose})`**: riêng lớp phủ Cài đặt, dựng trên `Dialog`. Dùng khi nơi mở không phải nút bánh răng, như mục Cài đặt của menu chính.

## Nền đêm — [src/backdrop/](../src/backdrop/)

- **`NightBackdrop`** ([NightBackdrop.tsx](../src/backdrop/NightBackdrop.tsx)): nền đen phủ màn, `position: fixed`, `z-index: 0`, không nhận chạm: ảnh `night-backdrop.webp` trôi chậm và hạt bay canvas. `App.tsx` gắn nó cho mọi trang trừ trang phòng, theo trang đang hiện chứ không theo URL (`useShownBackdrop`). Tác dụng phụ: lúc gắn đặt `data-backdrop="night"` lên `<html>`, lúc gỡ thì xóa (qua `useNightTheme`); khung `Panel` dựa vào thuộc tính này.
- **`useNightTheme(active)`** ([night-theme.ts](../src/backdrop/night-theme.ts)): khi `active` thì đặt `data-backdrop="night"` lên `<html>`, hết `active` hoặc gỡ thì nhả ra. Đếm số nơi đang giữ (`createNightTheme`), chỉ xóa thuộc tính khi nơi cuối cùng nhả, nên nền đêm gỡ sau màn tải không xóa mất thuộc tính màn tải đang cần.
- **`showPage(pathname)`**, **`useShownBackdrop()`**, **`backdropFor(pathname)`** ([shown-page.ts](../src/app/shown-page.ts)): store đường dẫn của trang đang thật sự hiện. `PageTransition` ghi vào (trong lúc trang cũ đang đóng thì vẫn là trang cũ); `Backdrop` trong `App.tsx` đọc ra `night` hoặc `village`. Lý do: URL đổi sang `/room/` ngay khi bấm Tạo phòng, nếu nền đổi theo URL thì trong 0,18 giây trang menu đang đóng sẽ hiện trên làng 3D và bảng Tạo phòng mất kiểu nền đêm, lộ khung gỗ (anh trai báo ngày 2026-12-18). Dùng trong `NightBackdrop` và màn tải vào phòng. Chi tiết: [features/main-menu.md](features/main-menu.md#nền-đêm-dùng-chung).
- **`EmberCanvas({className?})`** ([EmberCanvas.tsx](../src/backdrop/EmberCanvas.tsx)): canvas hạt bay, tự đo cỡ bằng `ResizeObserver`, chạy `requestAnimationFrame`; gỡ thì hủy cả hai. Logic thuần ở [embers.ts](../src/backdrop/embers.ts).
- **`TitleStage({children, titleClassName?, belowClassName?})`** ([TitleStage.tsx](../src/backdrop/TitleStage.tsx)): khung bố cục phủ màn có logo `intro-title.webp` (thẻ `h1`, có vệt sáng lướt qua mỗi 6 giây bằng `::after`) ở trên và `children` bên dưới. Màn intro và menu chính cùng dùng để logo nằm đúng một chỗ.

## Lệnh trong phòng — [src/screens/room/room-commands.ts](../src/screens/room/room-commands.ts)

- **`RoomCommandsContext`**: `RoomScreen` cung cấp `{request(ClientMessage)}` trỏ tới kết nối hiện tại. Ngoài phòng thì mọi lệnh trả `disconnected`.
- **`RoleLibraryButton({notice?})`** ([RoleLibraryButton.tsx](../src/screens/roles/RoleLibraryButton.tsx)): nút mở thư viện vai trò dạng lớp phủ; `notice` là câu nhắc hiện ở đầu lớp phủ. Trong phòng, nút được truyền làm `children` của `SceneControls` cùng `SettingsButton`, nên nằm ở cột nút bên phải: Thư viện vai, Cài đặt, rồi Về góc nhìn gốc.
- **`RoleDetail({role, open, notice?, onClose})`** ([RoleDetail.tsx](../src/screens/roles/RoleDetail.tsx)): lớp phủ luật của một vai, tự lo hiệu ứng mở/đóng và `createPortal`. Nơi dùng giữ `role` cũ khi đặt `open={false}` để nội dung không đổi trong lúc đóng. Đặt nó bên trong khung có `stopPropagation` nếu lớp phủ cha đóng khi chạm ra ngoài.
- **`RoleArt({role})`** ([RoleArt.tsx](../src/screens/roles/RoleArt.tsx)): tranh vai cắt bỏ viền thẻ, phủ kín phần tử cha. Phần tử cha phải có `position: relative`, chiều cao riêng và `overflow: hidden`. Chỉ để trang trí (`aria-hidden`).
- **`RoomHeader({code, invite?, children?})`**: thanh mã phòng. `invite` mặc định `true`: hiện nút Mời và mã QR `<origin>/join/{code}` ở cột bên phải. `invite = false` ẩn cả hai và giữ bố cục một hàng. `children` là nút thêm đặt trước nút Mời (ví dụ `SoundToggle`). Tự giữ trạng thái thu/mở, mặc định mở; khi thu chỉ còn thanh có mã phòng.
- **`useCommand()`** → `{send, pending, error}`. `send(message)` trả `Promise<boolean>`; `error` là câu tiếng Việt từ `commandErrorText`. Mỗi lần gọi hook có trạng thái riêng, nên lỗi hiện đúng chỗ thao tác.

## Cảnh 3D — [src/scene/](../src/scene/)

- **`VillageScene`**: canvas nền đặt một lần trong `App`, nạp lazy (`React.lazy`) nên three.js nằm ngoài bundle chính. Chi tiết: [features/village-scene.md](features/village-scene.md).
- **`layout.ts`**: `circleRadius(n)`, `seatPlacements(n, r)`, `standingPlacements(n, r)`, `cameraDistance(aspect, fov, halfWidth, halfHeight)`, `villageProps(seed, counts)`, `villageExtras(houses)` (hàng rào, ghế, xe kéo, giếng), `groundScatter(seed, count, minRadius, maxRadius)` (rải vật thấp khắp vòng tròn), `facingCenter(x, z)`.
- **`characters.ts`**: `characterForSeat(seat)`, `characterUrl(model)`.
- **`portraits.ts`**: `usePortrait(model)` → data URL của chân dung hoặc `null` khi chưa chụp. `requestPortrait(model, scene, clips)` trong `portrait-studio.ts` xếp hàng chụp; gọi lại với model đã có ảnh thì bỏ qua.
- **`palette.ts`**: `documentPalette()` đọc 15 biến `--color-*` từ `:root` để three.js dùng cùng màu với CSS; `mixedHex(palette, from, to, share)` trả mã màu pha.
- **`day-cycle.ts`**: `isDaytime(kind)`, `stepDaylight(current, target, delta)`, `DAYLIGHT_TRANSITION_SECS`; chu kỳ ngày ở phòng chờ: `DAY_CYCLE_SECS` (60), `DAY_PERIODS` (bốn mốc màu `morning`, `afternoon`, `evening`, `late_night`), `cycleBlend(elapsedSecs)` → `{from, to, t}` trôi đều, `skyArc(elapsedSecs)` → `{x, y, strength}` là chỗ đứng và độ sáng của mặt trời hoặc mặt trăng. Dùng trong `Daylight.tsx`.
- **`sky-state.ts`**: `skyState.nightness` (0 là ngày, 1 là khuya), `Daylight` ghi mỗi khung, `Undergrowth`, `Campfire`, `VillageLights` đọc để bật đom đóm và đèn đêm. Biến thường, không phải store React, để đọc trong `useFrame` không gây render lại. `nightShare(nightness, from, full)` trả độ hiện 0–1 tăng dần khi trời tối.
- **`sky-look.ts`**: kiểu `Look` (màu trời, đèn, `nightness`), `dayLooks(palette)`, `victoryLooks(palette)`, `emptyLook()`, `mixLook(out, a, b, t)`. **`victory-mood.ts`**: `victoryMood(phase)` và hook `useVictoryMood()` trả phe thắng, `none` hoặc `null` khi chưa hết ván hay đang chiếu phim.
- **`graphics-quality.ts`**: `GRAPHICS_LEVELS` (`very_low`, `low`, `medium`, `high`, `ultra`, từ nhẹ tới nặng), kiểu `GraphicsQuality`, `DEFAULT_QUALITY` (`ultra`, dùng khi chưa lưu hoặc lưu sai), `QUALITY_LABELS` (tên tiếng Việt), `QUALITY_PROFILES`, `qualityAt(index)` (vị trí thanh kéo → nấc, giữ trong khoảng), store `useGraphics` `{quality, setQuality}` lưu ở `localStorage` khóa `masoibipbom:graphics`, hook `useQualityProfile()` → mức đang chọn, `readQuality`, `saveQuality`, `thinned(items, share)` (lấy cách đều một phần danh sách khi `share` dưới 1), `densified(count, share)` (nhân số lượng khi `share` trên 1, dùng cho cỏ ở mức Cực cao). Chi tiết: [features/settings.md](features/settings.md#mức-đồ-họa).
- **`model-instances.ts`**: `villagePlacements(props)`, `forestPlacements(props)` → danh sách `{url, pack, castShadow, matrix}`; `batchPlacements(placements)` gom theo model, kiểu tô và cờ đổ bóng; `placeMatrix(position, rotationY, scale)`. `Village` dựng mỗi lô thành các `InstancedMesh`.
- **`label-spread.ts`**: hàm thuần `spreadLabels(boxes, maxShift?)` → độ lệch từng thẻ, `labelScale(zoom)`. **`name-labels.ts`**: `trackLabel(label)` (trả hàm gỡ), `arrangeLabels(camera, size, zoom)`; thẻ đăng ký qua component `NameTag`, `Gathering` gọi sắp xếp. **`chat-bubbles.ts`**: `trackBubble(holder, bubble)` (trả hàm gỡ), `arrangeBubbles()` đẩy các bong bóng chat đè nhau ra, tối đa `BUBBLE_MAX_SHIFT` (64px); `Gathering` gọi cùng nhịp với thẻ tên.
- **`forest-layout.ts`**: `forestProps(seed, occupied)` → danh sách `ForestProp` `{model, x, y, z, rotation, scale, castShadow}` (sông, cầu, chòi, lều, thông, vật thấp); `riverCenterZ(x)`, `nearRiver(x, z, margin)`, hằng `RIVER_Z`, `RIVER_HALF_WIDTH`, `RIVER_BANK`, `BRIDGE`, `BRIDGE_LENGTH`, hàm `alongBridge(distance)`, `bridgeHeight(across)`, `walkHeight(x, z)`. `village-models.ts` có thêm `FOREST_MODELS` và `forestModelUrl(name)`. `layout.ts` export thêm `seededRandom` và `arcAngle`. Chi tiết: [features/village-scene.md](features/village-scene.md#rừng-sông-lều-và-chòi-mini-forest).
- **`gothic-material.ts`**: `paintGothic(scene, pack, palette)` đổi màu một model GLB của pack `town`, `forest` hoặc `forest-shelter` (lều, mái chòi) sang bảng màu gothic và trả lại chính `scene`; gọi lại không làm gì thêm. Nó sửa scene trong bộ nhớ đệm của `useGLTF`, nên không dùng cho nhân vật. **`gothic-tint.ts`**: hàm thuần `villageRamps(palette)`, `tintFamily(hue, saturation, lightness)`, `tintColor(rgb, ramps)`, `tintPixels(pixels, ramps)`.
- **`vertex-paint.ts`**: `mergePainted(parts)` gộp nhiều geometry thành một, màu theo đỉnh; phần nào có `roof: true` thì geometry có thêm thuộc tính `roof` cho `surfaceDetail`; tự `dispose()` các geometry đầu vào, người gọi `dispose()` kết quả.
- **`village-plan.ts`**: `VILLAGE_LAYOUT`, `FOREST_LAYOUT`, `VILLAGE_ROADS`, `WALKING_ROUTE`: vị trí mọi vật, các con đường và lộ trình NPC của làng, tính một lần. **`village-path.ts`**: `villageRoads(props, gateRoads?)` → `{trunk, branches, gate}`, `walkingRoute(roads, turnBack?)`, `routePose(route, share)` → `{x, z, heading}`, `nearRoads(roads, x, z, margin)`, `distanceToRoads(roads, x, z)`, `roadRibbon(roads, tile)`, `PATH_HALF_WIDTH`.
- **`wander-route.ts`**: `WANDERERS`, `wandererPose(route, wanderer, elapsedSecs)` → `{x, z, heading, activity}`. **`villager.ts`**: `createVillager(scene, cloak, color, glow)`, `giveItem`, `holdOut`, `warmCloth`, `disposeVillager`, `startAnimation`: dựng và điều khiển NPC áo trùm mũ. **`herd.ts`**: `HERD`, `animalPose(species, animal, elapsedSecs)`, `nearHerd(x, z, margin)`. **`animal-models.ts`**: `createAnimalModel(species, palette)` → `{body, head, neck, nodAngle}`, người gọi `dispose()` hai geometry. **`cloak.ts`**: `createCloakGeometry(palette)`, người gọi `dispose()`. **`mountains.ts`**: `mountains(seed?)`, `mountainMesh(range, tones, seed?)`, `mountainClarity(fogFar)`.
- **`surface-detail.ts`**: `surfaceDetail(source, {roof, leaf})` trả `onBeforeCompile` và `customProgramCacheKey` để trải vào `MeshStandardMaterial`, vẽ ngói hoặc lá; `source` là `marked-map`, `marked-map-roof`, `leaf` hoặc `roof-attribute`. Texture tạo một lần, dùng chung, không giải phóng.
- **`village-wall.ts`**: `GATE`, `GATE_ROADS`, `GATE_TORCHES`, `GUARD_SPOTS`, `atGate(x, z)`, `WALL_RADIUS`, `wallPanels()`, `nearWall(x, z, margin)`. **`torch.ts`**: `torchShare(nightness)`, `flicker(time)`, `shinePools(kit, opacity)`, `createTorchKit(palette)` (người gọi `dispose()`). **`soft-noise.ts`**: `softNoise(seed, size)`, `noiseAt(u, v)` (đọc trên CPU), `noiseTexture()` (texture dùng chung cả phiên, **không** `dispose()`). **`wind.ts`**: `swayHooks({reach, height, leavesOnly?})` cho vật liệu cây cỏ, `windClock`, `WIND_X`, `WIND_Z`, `blow(delta)` (chỉ `Mist` gọi). **`flame.ts`**: `createFlame(palette, {width, height})` → `{mesh, burn(time, size, glow), dispose()}`. **`wall-cover.ts`**: `wallCover(palette, boards, 'wall' | 'door')`; **`wall-texture.ts`**: `wallTexture(palette)`. **`ivy.ts`**: `ivyLeaves(houses)`, `createIvyGeometry()` (người gọi `dispose()`). **`cloth-flow.ts`**: `clothFlow(stride)`, `easeStride(stride, walking, delta)`. **`fire-effects.ts`**: `createFireEffects(palette)` → `{root, burn(moment), dispose()}`. **`soil-cover.ts`**: `mossiness(x, z)`, `mossClumps()`, `fallenLeaves()`, `CLEARING_RADIUS`, `soilCoverHooks(palette, turf)`, `turfTexture()` (người gọi `dispose()`). **`torch-glow.ts`**: `createTorchGlow(spots, {reach, falloff, strength})` → `{hooks, dimmed(gain), spots, shine(share, color)}` tô ánh đuốc lên một vật liệu, `spots` là `Vector3` sửa được mỗi khung; **`walker-glow.ts`**: `walkerGlow`, ánh đuốc của NPC, `Wanderers` cập nhật, vật liệu nào cần sáng theo thì trải `walkerGlow.hooks`; `joinHooks(...hooks)` ghép nhiều đoạn sửa shader. **`light-pool.ts`**: `lightPoolTexture()`, `LIGHT_POOL_ORDER`. **`fire-share.ts`**: `fireShare(nightness)`. **`flowers.ts`**: `flowerPatches()`, `createFlowerGeometry(palette)`. **`river-surface.ts`**: `createRiverSurface(palette)` (người gọi `dispose()`). **`cell-pattern.ts`**: `cellPattern(seed, cells, size)`.
- **`village-lights.ts`**: `windowSpots(props)`, `lampSpots(props)`. **`cobblestone.ts`**: `cobbles(seed, columns?, rows?)`. **`GradeEffect`**: hiệu ứng chỉnh màu và hạt phim. Chi tiết: [features/village-scene.md](features/village-scene.md#phong-cách-gothic-của-bản-đồ).
- **`shadows.ts`**: `FIRE_SHADOW_LAYER` (layer duy nhất mà bóng đèn lửa thấy; mesh muốn đổ bóng từ lửa phải `layers.enable` layer này), kích thước bản đồ bóng và tầm bóng. **`Effects`**: `EffectComposer` hậu kỳ của cảnh làng, `BLOOM_THRESHOLD`. Chi tiết: [features/village-scene.md](features/village-scene.md#bóng-đổ-và-hậu-kỳ).
- **`camera-mode.ts`**: store zustand vanilla `cameraMode` `{overview}` và `setOverview(bool)`. `RoomScreen` bật `overview` khi màn tải đang hiện; `Gathering` và `Daylight` đọc.
- **`camera-view.ts`**: đối tượng thường `cameraView` `{zoom, tilt}`; hằng `MIN_ZOOM` (0,3), `MAX_ZOOM` (2,2), `DEFAULT_ZOOM` (1), `DRIFT_ZOOM` (1,05), `WHEEL_ZOOM_RATE`, `MIN_ELEVATION`, `MAX_ELEVATION`; hàm `clampZoom`, `pinchZoom(startZoom, startGap, gap)`, `wheelZoom(zoom, deltaY)`, `isZoomedOut(zoom)`, `tiltPerPixel(height)`, `clampTilt(tilt)`, `resetCameraView()` (hủy tween, về mặc định). **`camera-spin.ts`**: đối tượng thường `cameraSpin` `{angle, velocity, dragging}`, `spinPerPixel(width)`, `dragAxis(dx, dy)` → `'spin'` | `'tilt'` | `null`, `coast(angle, velocity, delta)`, `driftSpeed(speed, drifting, delta)` (tốc độ tự xoay khi thu nhỏ, tăng giảm dần), `stopSpin()`, hằng `SPIN_DAMPING`, `SPIN_START_PX`, `RESET_SECS`, `DRIFT_TURN_SECS`, `DRIFT_RAMP_SECS`. **`SceneControls`** (`screens/room/`): nút về góc gốc (đưa góc xoay, góc nghiêng, zoom về mặc định) và gọi **`useSceneGestures()`**: trên vùng cảnh trống, kéo ngang để xoay, kéo dọc để nghiêng, chụm hai ngón hoặc lăn chuột để zoom. `FilmScreen` cũng gọi hook này. Chi tiết: [features/village-scene.md](features/village-scene.md#thu-phóng-và-xoay).
- **`camera-path.ts`**: hằng `GATHERING_ELEVATION`, `GATHERING_LOOK_LIFT`, `OVERVIEW_ELEVATION`, `OVERVIEW_HALF_WIDTH`, `ORBIT_SECS`, `FLY_SECS`, `FOG_NEAR`, `FOG_FAR`; kiểu `CameraPose`; hàm `clamp01`, `wrapAngle` (về khoảng (−π, π]), `blendPose(gathering, overview, t)`, `posePosition(pose)`, `orbitStep(angle, delta)`, `fogRange(distance, gatheringDistance, nightness)`. Chi tiết: [features/village-scene.md](features/village-scene.md#camera).
- **`RoleCard3D`**: thẻ vai 3D có thể lật. Props `{role, title, revealed, onFlip?}` (`role` để chọn ảnh mặt trước, `title` hiện bằng lớp chữ HTML không lật cùng thẻ). Có `onFlip` thì chạm vào thẻ gọi nó và con trỏ là bàn tay; không có thì thẻ chỉ lật theo `revealed` (lớp "Xem lại vai" dùng cách này để nhấn giữ). Cao 14rem, nơi dùng đổi được bằng biến CSS `--role-card-height`. Tự tạo `<Canvas>` riêng với `frameloop="demand"`, `aria-hidden`. Canvas đo bằng `offsetSize`, vì hiệu ứng mở lớp phủ thu nhỏ khung 0,96 sẽ làm số đo mặc định bị hụt và tên lệch khỏi thẻ. Nơi dùng phải tự đưa tên vai cho trình đọc màn hình. Màn hình dùng **`LazyRoleCard3D`** ([LazyRoleCard3D.tsx](../src/scene/LazyRoleCard3D.tsx), cùng props) để nạp lazy; lúc chưa tải xong thì giữ khung trống cùng chiều cao. Chi tiết: [features/in-game.md](features/in-game.md#cảnh-3d).
- **`role-card.ts`**: `FLIP_SECS`, `flipProgress(current, target, delta)`, `easeInOut(t)`, `cardRotation(progress)`, `cardLift(progress)`, `NAME_BAND` (tỉ lệ dải tên ở đáy mặt trước), `CARD_HEIGHT`, `CAMERA_FOV`, `CAMERA_DISTANCE`, `TITLE_HEIGHT`, `TITLE_DELAY_SECS`, `titleLayout(cardHeight?, fov?, distance?)` → `{cardShare, bottomShare}` (tỉ lệ chiều cao thẻ trong khung và vị trí tâm dải tên tính từ đáy khung), `cardArtUrl(face)` → `/cards/<face>.webp` với `face` là id vai hoặc `back`.
- **`role-card-texture.ts`**: `createCardTexture()`, `paintCardBack(texture, palette, art?)`, `paintCardFront(texture, palette, art?)` (không vẽ chữ), `loadCardArt(url)` → `HTMLImageElement` hoặc `null` khi ảnh lỗi hay chưa có. Có `art` thì vẽ ảnh, không có thì vẽ kiểu cũ. Vẽ Canvas 2D rồi đặt `needsUpdate`; người gọi phải `dispose()` texture.

## Hỗ trợ test — [src/test/](../src/test/)

- **`lobbyState(version)`**, **`discussionState(serverTime, deadlineAt, paused)`**: `StateView` mẫu đúng kiểu.
- **`lobbyPlayer(seat, overrides)`**: `PlayerView` mẫu.
- **`fakeSockets()`**, **`serverSends(socket, message)`**: socket giả cho `createRoomConnection`, ghi lại message đã gửi và cho test giả lập server.
