import type { RoleView } from '../protocol/generated/RoleView'

export type Camp = 'village' | 'werewolves' | 'solo'

export type RoleGuide = {
  readonly camp: Camp
  readonly win: string
  readonly night: string
  readonly notes: readonly string[]
}

export const CAMP_NAMES: Record<Camp, string> = {
  village: 'Phe Dân',
  werewolves: 'Phe Sói',
  solo: 'Chơi một mình',
}

export const GUIDE_ROLES: readonly RoleView[] = [
  'werewolf',
  'traitor',
  'half_wolf',
  'seer',
  'guard',
  'witch',
  'hunter',
  'bear_tamer',
  'elder',
  'cupid',
  'villager',
  'jester',
  'piper',
]

export const ROLES_LOSING_POWER: ReadonlySet<RoleView> = new Set([
  'seer',
  'guard',
  'witch',
  'hunter',
  'bear_tamer',
])

const VILLAGE_WIN = 'Không còn Sói nào sống. Cả phe cùng thắng, kể cả người đã chết.'
const NO_NIGHT_ACTION =
  'Không có hành động riêng. Bạn vẫn chọn một người mình nghi trên điện thoại để không ai đoán được vai.'
const ELDER_LYNCHED = 'Làng treo cổ Già làng thì bạn mất năng lực tới hết ván'
const OPT_IN = 'Không có trong bộ vai gợi ý, chủ phòng phải tự bật.'

export const ROLE_GUIDE: Record<RoleView, RoleGuide> = {
  werewolf: {
    camp: 'werewolves',
    win: 'Số Sói còn sống bằng hoặc nhiều hơn số người còn lại.',
    night: 'Cả bầy cùng chọn một người để cắn, và phải chọn giống nhau.',
    notes: [
      'Các Sói biết nhau: tên đồng bọn hiện màu đỏ, và thấy được lựa chọn của nhau.',
      'Hết giờ mà chưa chọn giống nhau thì đêm đó không ai bị cắn.',
      'Được cắn cả đồng bọn, kể cả chính mình.',
      'Kẻ phản bội cùng phe với bầy, biết bầy là ai, nhưng bầy không biết Kẻ phản bội là ai.',
      'Mặc định 5–6 người có 1 Sói, 7–10 người có 2, 11–15 người có 3.',
      'Chủ phòng có thể đổi số Sói, nhưng luôn phải ít hơn một nửa số người chơi.',
    ],
  },
  half_wolf: {
    camp: 'village',
    win: 'Chưa hóa Sói thì thắng cùng phe Dân. Đã hóa Sói thì thắng cùng phe Sói.',
    night: `${NO_NIGHT_ACTION} Hóa Sói rồi thì đi cắn cùng bầy.`,
    notes: [
      'Bị Sói cắn mà không được Bảo vệ đỡ hay Phù thủy cứu thì không chết mà hóa Sói.',
      'Sáng hôm sau bạn được báo đã hóa Sói và biết đồng đội là ai. Cả làng chỉ thấy không ai chết.',
      'Tiên tri soi trước khi hóa ra Tốt, sau khi hóa ra Xấu.',
      'Đã hóa Sói mà bị bầy cắn tiếp thì chết như Sói thường.',
      OPT_IN,
    ],
  },
  seer: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: 'Soi một người để biết người đó Tốt hay Xấu. Biết kết quả ngay khi gửi.',
    notes: [
      'Không soi được chính mình.',
      'Chỉ Sói mới ra Xấu. Gã hề, Bán sói chưa hóa, Kẻ phản bội và Kẻ thổi sáo đều ra Tốt.',
      'Hết giờ mà chưa soi thì máy soi ngẫu nhiên một người khác người bạn vừa soi đêm trước.',
      `${ELDER_LYNCHED}, nhưng vẫn xem lại được các kết quả đã soi.`,
    ],
  },
  guard: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: 'Bảo vệ một người khỏi Sói cắn. Được tự bảo vệ mình.',
    notes: [
      'Không được chọn cùng một người hai đêm liền.',
      'Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên, có thể trúng chính bạn, nhưng không trùng người đêm trước.',
      'Chỉ chặn Sói cắn, không chặn bình độc của Phù thủy.',
      `${ELDER_LYNCHED}.`,
    ],
  },
  witch: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: 'Được biết ai vừa bị Sói cắn, rồi dùng bình cứu, bình độc, cả hai hoặc không dùng.',
    notes: [
      'Mỗi bình chỉ dùng được một lần trong cả ván.',
      'Được tự cứu mình, không được tự đầu độc.',
      'Bảo vệ đã đỡ đúng người bị cắn thì bạn vẫn thấy người đó bị cắn mà không được báo là đã đỡ, nên có thể phí bình cứu.',
      'Dùng bình cứu rồi vẫn biết ai bị cắn, trừ khi chủ phòng tắt điều này.',
      `${ELDER_LYNCHED}: không dùng được bình nào và không còn thấy ai bị cắn.`,
    ],
  },
  hunter: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: NO_NIGHT_ACTION,
    notes: [
      'Chết vì bất kỳ lý do gì cũng phải bắn một người, có 20 giây để chọn.',
      'Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên.',
      'Ngoại lệ: chết theo người yêu là Gã hề bị treo cổ thì không được bắn, vì ván đã kết thúc.',
      `${ELDER_LYNCHED}: chết thì không được bắn, kể cả khi chết theo người yêu là Già làng.`,
    ],
  },
  traitor: {
    camp: 'werewolves',
    win: 'Phe Sói thắng: số Sói còn sống bằng hoặc nhiều hơn số người còn lại. Bạn thắng cùng bầy, kể cả khi đã chết.',
    night: NO_NIGHT_ACTION,
    notes: [
      'Bạn biết ai là Sói: tên họ hiện màu đỏ. Bán sói hóa Sói thì bạn biết ngay từ sáng hôm đó.',
      'Bạn không thức dậy cùng bầy và không được cắn. Bầy không biết bạn là ai nên có thể cắn nhầm bạn.',
      'Khi đếm số Sói, bạn tính vào bên người còn lại: còn 1 Sói và bạn thì phe Sói thắng.',
      'Hết Sói thì Dân thắng và bạn thua, dù còn sống.',
      'Tiên tri soi bạn ra Tốt.',
      OPT_IN,
    ],
  },
  bear_tamer: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: NO_NIGHT_ACTION,
    notes: [
      'Mỗi sáng, nếu một trong hai người ngồi sát bên bạn là Sói còn sống thì cả làng được báo gấu gầm, không kèm tên ai.',
      'Ghế là thứ tự vào phòng, ghế cuối sát ghế đầu. Mọi người ngồi theo số ghế trên màn hình. Quản trò đứng ngoài không chiếm ghế.',
      'Người ngồi sát bên đã chết thì bên đó không tính, không xét sang người kế tiếp.',
      'Kẻ phản bội ngồi sát bên thì gấu không gầm. Bán sói vừa hóa Sói thì gấu gầm ngay sáng đó.',
      'Bạn chết trong đêm thì sáng đó gấu không gầm.',
      `${ELDER_LYNCHED}: gấu không gầm nữa.`,
      OPT_IN,
    ],
  },
  elder: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: NO_NIGHT_ACTION,
    notes: [
      'Sống sót qua lần đầu bị Sói cắn trúng. Được Bảo vệ đỡ hay Phù thủy cứu thì chưa tính là trúng.',
      'Đêm bạn sống sót, cả làng chỉ thấy không ai chết. Sáng hôm sau bạn được báo riêng.',
      'Bị cắn trúng lần thứ hai thì chết. Bị đầu độc thì chết, kể cả đêm bị cắn lần đầu.',
      'Làng treo cổ bạn thì Tiên tri, Bảo vệ, Phù thủy, Thợ săn và Người nuôi gấu mất năng lực tới hết ván, và cả làng đều được báo.',
      'Chết vì độc, bị Thợ săn bắn hay chết theo người yêu thì không ai mất năng lực.',
      OPT_IN,
    ],
  },
  cupid: {
    camp: 'village',
    win: 'Thường thì thắng cùng phe Dân. Nếu ghép một Sói với một người không phải Sói, bạn chỉ thắng khi còn đúng hai người họ sống, kể cả lúc bạn đã chết.',
    night: 'Chỉ đêm đầu tiên: ghép hai người thành cặp đôi, được ghép chính mình.',
    notes: [
      'Hai người yêu biết nhau là ai nhưng không biết vai của nhau.',
      'Một người chết thì người kia chết theo.',
      'Cặp đôi cùng phe vẫn thắng thua theo phe của mình.',
      'Cặp đôi có Kẻ phản bội hay Kẻ thổi sáo thì ai vẫn theo phe nấy, chỉ thêm luật chết theo nhau.',
      'Hết giờ mà chưa ghép thì máy ghép ngẫu nhiên.',
    ],
  },
  villager: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: NO_NIGHT_ACTION,
    notes: [
      'Tìm ra Sói bằng thảo luận và bỏ phiếu.',
      'Sáng ra cả làng biết ai bị nghi nhất đêm qua, trừ khi chủ phòng tắt điều này.',
      'Ván nào cũng có ít nhất một Dân.',
    ],
  },
  jester: {
    camp: 'solo',
    win: 'Chính bạn bị làng treo cổ, kể cả ngày đầu tiên. Ván kết thúc ngay và chỉ mình bạn thắng.',
    night: NO_NIGHT_ACTION,
    notes: [
      'Chết kiểu khác thì không thắng: bị cắn, bị đầu độc, bị Thợ săn bắn hay chết theo người yêu.',
      'Dân thắng thì bạn thua, dù còn sống.',
      'Bị ghép đôi với Sói thì có thêm cách thắng của cặp đôi: chỉ còn hai người sống.',
      'Tiên tri soi ra Tốt.',
      OPT_IN,
    ],
  },
  piper: {
    camp: 'solo',
    win: 'Bạn còn sống và mọi người khác còn sống đều đã bị mê hoặc. Chỉ mình bạn thắng.',
    night:
      'Sau Tiên tri, mê hoặc hai người chưa bị mê hoặc. Chỉ còn một người như vậy thì chọn một.',
    notes: [
      'Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên.',
      'Sáng ra, người bị mê hoặc được báo riêng và thấy tên mọi người đã bị mê hoặc, nhưng không biết bạn là ai. Cả làng không được báo gì.',
      'Bị mê hoặc thì không hết, và không làm mất vai hay năng lực. Bảo vệ và Phù thủy không chặn được.',
      'Người chết không tính: người cuối cùng chưa bị mê hoặc mà chết thì bạn thắng.',
      'Hết Sói mà bạn chưa mê hoặc đủ người thì Dân thắng và bạn thua, dù còn sống.',
      'Bị ghép đôi thì ai vẫn theo phe nấy, người yêu không thắng cùng bạn.',
      'Làng treo cổ Già làng thì bạn không mất năng lực.',
      'Tiên tri soi ra Tốt.',
      OPT_IN,
    ],
  },
}
