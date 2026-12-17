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
  'alpha_wolf',
  'wolf_shaman',
  'traitor',
  'half_wolf',
  'seer',
  'detective',
  'guard',
  'witch',
  'hunter',
  'beast_hunter',
  'priest',
  'bear_tamer',
  'elder',
  'cupid',
  'villager',
  'fool',
  'piper',
  'headhunter',
]

const WOLF_ROLES: ReadonlySet<RoleView> = new Set(['werewolf', 'alpha_wolf', 'wolf_shaman'])

export function isWolfRole(role: RoleView): boolean {
  return WOLF_ROLES.has(role)
}

export const ROLES_LOSING_POWER: ReadonlySet<RoleView> = new Set([
  'seer',
  'detective',
  'guard',
  'witch',
  'hunter',
  'bear_tamer',
  'beast_hunter',
  'priest',
])

const VILLAGE_WIN = 'Không còn Sói nào sống. Cả phe cùng thắng, kể cả người đã chết.'
const NO_NIGHT_ACTION =
  'Không có hành động riêng. Bạn vẫn chọn một người mình nghi trên điện thoại để không ai đoán được vai.'
const ELDER_LYNCHED = 'Làng treo cổ Già làng thì bạn mất năng lực tới hết ván'
const PACK_WIN = 'Số Sói còn sống bằng hoặc nhiều hơn số người còn lại.'
const COUNTS_AS_WOLF = 'Tính vào số Sói của ván, thay chỗ một Sói thường.'
const OPT_IN = 'Không có trong bộ vai gợi ý, chủ phòng phải tự bật.'

export const ROLE_GUIDE: Record<RoleView, RoleGuide> = {
  werewolf: {
    camp: 'werewolves',
    win: PACK_WIN,
    night: 'Cả bầy cùng chọn một người để cắn. Ai nhiều phiếu nhất thì bị cắn.',
    notes: [
      'Các Sói biết nhau: tên đồng bọn hiện màu đỏ, và thấy được lựa chọn của nhau.',
      'Cả bầy chọn giống nhau thì chốt ngay. Hết giờ mà còn lệch thì đếm phiếu, hòa thì máy chọn ngẫu nhiên trong những người hòa. Không Sói nào chọn thì không ai bị cắn.',
      'Bầy biết ai là Sói Đầu Đàn, ai là Sói Pháp Sư và ai đang bị yểm.',
      'Được cắn cả đồng bọn, kể cả chính mình.',
      'Kẻ phản bội cùng phe với bầy, biết bầy là ai, nhưng bầy không biết Kẻ phản bội là ai.',
      'Mặc định 5–6 người có 1 Sói, 7–10 người có 2, 11–15 người có 3.',
      'Chủ phòng có thể đổi số Sói, nhưng luôn phải ít hơn một nửa số người chơi.',
    ],
  },
  alpha_wolf: {
    camp: 'werewolves',
    win: PACK_WIN,
    night: 'Cắn cùng bầy, lựa chọn của bạn tính 2 phiếu.',
    notes: [
      'Hết giờ mà bầy chọn lệch thì đếm phiếu: bạn 2, mỗi Sói khác 1. Hòa thì máy chọn ngẫu nhiên trong những người hòa.',
      'Ban ngày bỏ phiếu treo cổ vẫn tính 1 phiếu.',
      'Tiên tri soi ra Không rõ.',
      'Bạn chết thì không Sói nào được thừa kế 2 phiếu.',
      COUNTS_AS_WOLF,
      OPT_IN,
    ],
  },
  wolf_shaman: {
    camp: 'werewolves',
    win: PACK_WIN,
    night: 'Cắn cùng bầy như Sói thường. Việc yểm làm vào ban ngày, lúc thảo luận.',
    notes: [
      'Mỗi ngày yểm một người còn sống không phải Sói, gửi rồi không đổi được. Ngày sau được yểm lại người cũ.',
      'Đêm đó Tiên tri soi người bị yểm ra Xấu. Hết đêm thì bùa mất, nhưng kết quả đã soi vẫn giữ nguyên.',
      'Hết giờ thảo luận mà chưa yểm thì mất lượt ngày đó, máy không chọn thay.',
      'Bùa chỉ lừa Tiên tri, không lừa được Thám tử hay gấu.',
      'Bạn yểm xong rồi chết trong ngày thì bùa vẫn còn đêm đó.',
      'Chỉ bầy Sói biết ai bị yểm. Cả làng biết khi xem cuốn phim sự thật.',
      'Tiên tri soi bạn ra Xấu.',
      COUNTS_AS_WOLF,
      OPT_IN,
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
    night: 'Soi một người để biết người đó Tốt, Xấu hay Không rõ. Biết kết quả ngay khi gửi.',
    notes: [
      'Không soi được chính mình.',
      'Sói, Sói Pháp Sư và Bán sói đã hóa ra Xấu. Sói Đầu Đàn, Thợ săn, Thợ săn quái thú, Gã hề, Kẻ phản bội, Kẻ thổi sáo và Thợ săn người ra Không rõ. Bán sói chưa hóa và các vai còn lại ra Tốt.',
      'Người bị Sói Pháp Sư yểm luôn ra Xấu đêm đó, dù không phải Sói. Bạn không được báo.',
      'Hết giờ mà chưa soi thì máy soi ngẫu nhiên một người khác người bạn vừa soi đêm trước.',
      `${ELDER_LYNCHED}, nhưng vẫn xem lại được các kết quả đã soi.`,
    ],
  },
  detective: {
    camp: 'village',
    win: VILLAGE_WIN,
    night:
      'Chọn hai người để biết họ Cùng phe hay Khác phe. Biết kết quả ngay khi gửi, sau lượt Tiên tri.',
    notes: [
      'Chỉ chọn người còn sống, không chọn chính mình. Đêm sau được chọn lại người cũ.',
      'Phe tính theo phe thắng lúc bạn gửi: Sói, Bán sói đã hóa và Kẻ phản bội cùng một phe; Dân, các vai phe Dân và Thợ săn người đã về phe Dân cùng một phe.',
      'Gã hề, Kẻ thổi sáo và Thợ săn người chưa về phe Dân chơi một mình nên luôn khác phe với bất kỳ ai.',
      'Cặp đôi không tính: hai người yêu nhau vẫn có thể ra Khác phe.',
      'Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên hai người khác còn sống.',
      `${ELDER_LYNCHED}, nhưng vẫn xem lại được các kết quả đã điều tra.`,
      'Tiên tri soi ra Tốt.',
      OPT_IN,
    ],
  },
  guard: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: 'Bảo vệ một người khỏi Sói cắn. Được tự bảo vệ mình.',
    notes: [
      'Không được chọn cùng một người hai đêm liền.',
      'Hết giờ mà chưa chọn thì máy chọn ngẫu nhiên, có thể trúng chính bạn, nhưng không trùng người đêm trước.',
      'Chỉ chặn Sói cắn, không chặn bình độc của Phù thủy hay việc chết theo Thợ săn.',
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
    night: 'Nhắm một người khác. Bạn chết thì người đang bị nhắm chết theo.',
    notes: [
      'Có tác dụng ngay: bạn chết trong đêm đó hay bị treo cổ ngày hôm sau thì người bị nhắm đều chết theo.',
      'Chết vì bất kỳ lý do gì cũng kéo người theo: bị cắn, bị đầu độc, bị treo cổ hay chết theo người yêu.',
      'Đêm sau được đổi người. Hết giờ mà không đổi thì giữ người cũ.',
      'Chưa nhắm ai hoặc người cũ đã chết mà hết giờ thì máy chọn ngẫu nhiên.',
      'Bạn chết trong đêm thì cả làng chỉ thấy danh sách người chết, không biết ai kéo ai.',
      `${ELDER_LYNCHED}: chết thì không kéo ai, kể cả khi chết theo người yêu là Già làng.`,
      'Tiên tri soi ra Không rõ.',
    ],
  },
  beast_hunter: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: 'Đặt bẫy lên một người, được đặt lên chính mình. Bẫy đặt đêm nay canh đêm sau.',
    notes: [
      'Sói cắn người có bẫy thì người đó sống và một Sói chết, máy chọn ngẫu nhiên trong bầy.',
      'Người có bẫy bị Phù thủy đầu độc thì cũng không chết và bẫy biến mất.',
      'Bẫy chỉ canh một đêm, và không được đặt cùng một người hai đêm liền.',
      'Hết giờ mà chưa đặt thì máy đặt ngẫu nhiên.',
      'Bảo vệ đỡ hay Phù thủy cứu đúng người có bẫy thì bẫy vẫn nổ.',
      'Bẫy không chặn treo cổ, cũng không chặn chết theo người yêu.',
      'Sáng hôm sau chỉ bạn được báo bẫy đã giết Sói hay đã chặn một đòn khác, không kèm tên ai. Bạn chết rồi thì bẫy đã đặt vẫn canh và bạn vẫn được báo.',
      `${ELDER_LYNCHED}, và bẫy đang chờ cũng mất tác dụng.`,
      'Tiên tri soi ra Không rõ.',
      OPT_IN,
    ],
  },
  priest: {
    camp: 'village',
    win: VILLAGE_WIN,
    night: `${NO_NIGHT_ACTION} Nước thánh vẩy vào ban ngày, lúc thảo luận.`,
    notes: [
      'Vẩy trúng Sói, Sói Đầu Đàn, Sói Pháp Sư hay Bán sói đã hóa thì người đó chết.',
      'Vẩy trúng bất kỳ ai khác thì bạn chết, kể cả Kẻ phản bội, Bán sói chưa hóa và người đang bị yểm.',
      'Cả ván chỉ một lần, gửi rồi không rút lại được. Chưa muốn dùng thì để dành cho ngày sau.',
      'Cả làng chỉ được báo ai chết vì nước thánh, không biết ai vẩy hay vẩy trúng ai.',
      'Không gì chặn được nước thánh. Người yêu và mục tiêu của Thợ săn chết theo như thường.',
      'Có người chết là xét thắng ngay. Chưa ai thắng thì thảo luận tiếp rồi bỏ phiếu.',
      `${ELDER_LYNCHED}: chưa vẩy thì không vẩy được nữa.`,
      'Tiên tri soi ra Tốt.',
      OPT_IN,
    ],
  },
  traitor: {
    camp: 'werewolves',
    win: 'Phe Sói thắng: số Sói còn sống bằng hoặc nhiều hơn số người còn lại. Bạn thắng cùng bầy, kể cả khi đã chết.',
    night: NO_NIGHT_ACTION,
    notes: [
      'Bạn biết ai là Sói: tên họ hiện màu đỏ. Bán sói hóa Sói thì bạn biết ngay từ sáng hôm đó.',
      'Bạn không biết ai trong bầy là Sói Đầu Đàn hay Sói Pháp Sư, cũng không biết ai bị yểm.',
      'Bạn không thức dậy cùng bầy và không được cắn. Bầy không biết bạn là ai nên có thể cắn nhầm bạn.',
      'Khi đếm số Sói, bạn tính vào bên người còn lại: còn 1 Sói và bạn thì phe Sói thắng.',
      'Hết Sói thì Dân thắng và bạn thua, dù còn sống.',
      'Tiên tri soi bạn ra Không rõ.',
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
      'Làng treo cổ bạn thì Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Người nuôi gấu, Thợ săn quái thú, Thám tử và Mục Sư mất năng lực tới hết ván, và cả làng đều được báo.',
      'Chết vì độc, vì nước thánh, bị Thợ săn kéo theo hay chết theo người yêu thì không ai mất năng lực.',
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
      'Cặp đôi có Kẻ phản bội, Kẻ thổi sáo hay Thợ săn người thì ai vẫn theo phe nấy, chỉ thêm luật chết theo nhau.',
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
  fool: {
    camp: 'solo',
    win: 'Chính bạn bị làng treo cổ, kể cả ngày đầu tiên. Ván kết thúc ngay và chỉ mình bạn thắng.',
    night: NO_NIGHT_ACTION,
    notes: [
      'Chết kiểu khác thì không thắng: bị cắn, bị đầu độc, vì nước thánh, bị Thợ săn kéo theo hay chết theo người yêu.',
      'Dân thắng thì bạn thua, dù còn sống.',
      'Bị ghép đôi với Sói thì có thêm cách thắng của cặp đôi: chỉ còn hai người sống.',
      'Tiên tri soi ra Không rõ.',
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
      'Tiên tri soi ra Không rõ.',
      OPT_IN,
    ],
  },
  headhunter: {
    camp: 'solo',
    win: 'Làng treo cổ đúng mục tiêu của bạn khi bạn còn sống, kể cả ngày đầu tiên. Ván kết thúc ngay và chỉ mình bạn thắng. Mục tiêu chết kiểu khác thì bạn thắng cùng phe Dân.',
    night: NO_NIGHT_ACTION,
    notes: [
      'Máy chọn mục tiêu ngẫu nhiên lúc chia vai, luôn là người phe Dân. Bạn thấy tên ngay khi xem vai.',
      'Mục tiêu không được báo. Cả làng chỉ biết khi xem cuốn phim sự thật.',
      'Mục tiêu bị cắn, bị đầu độc, chết vì nước thánh, chết theo người yêu hay bị Thợ săn kéo theo thì bạn về phe Dân tới hết ván và được báo riêng. Dân thắng là bạn thắng, kể cả khi bạn đã chết.',
      'Bạn chết trước rồi làng mới treo mục tiêu thì bạn không thắng.',
      'Mục tiêu bị treo mà kéo bạn chết theo thì bạn vẫn thắng.',
      'Hết Sói mà mục tiêu còn sống thì Dân thắng và bạn thua, dù còn sống.',
      'Mục tiêu là Bán sói rồi hóa Sói thì vẫn là mục tiêu.',
      'Bị ghép đôi thì ai vẫn theo phe nấy, người yêu không thắng cùng bạn.',
      'Tiên tri soi ra Không rõ.',
      OPT_IN,
    ],
  },
}
