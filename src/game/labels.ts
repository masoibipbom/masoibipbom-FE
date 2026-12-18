import type { AlignmentView } from '../protocol/generated/AlignmentView'
import type { NightStepView } from '../protocol/generated/NightStepView'
import type { PhaseKindView } from '../protocol/generated/PhaseKindView'
import type { RoleView } from '../protocol/generated/RoleView'
import type { SecretModeView } from '../protocol/generated/SecretModeView'
import type { WinnerView } from '../protocol/generated/WinnerView'

export const ROLE_NAMES: Record<RoleView, string> = {
  werewolf: 'Sói',
  villager: 'Dân',
  seer: 'Tiên tri',
  guard: 'Bảo vệ',
  witch: 'Phù thủy',
  hunter: 'Thợ săn',
  cupid: 'Cupid',
  half_wolf: 'Bán sói',
  fool: 'Gã hề',
  traitor: 'Kẻ phản bội',
  bear_tamer: 'Người nuôi gấu',
  elder: 'Già làng',
  piper: 'Kẻ thổi sáo',
  beast_hunter: 'Thợ săn quái thú',
  headhunter: 'Thợ săn người',
  detective: 'Thám tử',
  wolf_shaman: 'Sói Pháp Sư',
  alpha_wolf: 'Sói Đầu Đàn',
  priest: 'Mục Sư',
}

export const TURNED_ROLE_NAME = 'Bán sói (đã hóa Sói)'

export function roleName(role: RoleView, turned: boolean): string {
  return role === 'half_wolf' && turned ? TURNED_ROLE_NAME : ROLE_NAMES[role]
}

export const ROLE_DESCRIPTIONS: Record<RoleView, string> = {
  werewolf:
    'Mỗi đêm cùng bầy Sói chọn một người để cắn, ai nhiều phiếu nhất thì bị cắn. Phe Sói thắng khi số Sói còn sống không ít hơn số người còn lại.',
  villager: 'Không có hành động ban đêm. Tìm ra Sói qua thảo luận và bỏ phiếu.',
  seer: 'Mỗi đêm soi một người để biết người đó Tốt, Xấu hay Không rõ. Không soi được chính mình.',
  guard:
    'Mỗi đêm bảo vệ một người khỏi Sói cắn. Được tự bảo vệ, nhưng không được chọn cùng một người hai đêm liền.',
  witch:
    'Có một bình cứu và một bình độc cho cả ván. Ban đêm được biết ai vừa bị Sói cắn. Không được đầu độc chính mình.',
  hunter:
    'Mỗi đêm nhắm một người. Bạn chết vì bất kỳ lý do gì thì người đang bị nhắm chết theo. Không đổi thì giữ người cũ.',
  cupid: 'Đêm đầu tiên ghép hai người thành cặp đôi. Một người chết thì người kia chết theo.',
  half_wolf:
    'Bạn thuộc phe Dân, ban đêm không có hành động. Nếu bị Sói cắn mà không được cứu, bạn không chết mà hóa Sói và từ đêm sau thức dậy cùng bầy Sói.',
  fool: 'Bạn chơi một mình, ban đêm không có hành động. Làm sao để cả làng treo cổ bạn: bị treo là bạn thắng ngay. Chết kiểu khác thì không thắng.',
  traitor:
    'Bạn thắng cùng phe Sói, kể cả khi đã chết. Bạn biết ai là Sói nhưng Sói không biết bạn, nên có thể cắn nhầm bạn. Ban đêm không có hành động, Tiên tri soi bạn ra Không rõ.',
  bear_tamer:
    'Bạn thuộc phe Dân, ban đêm không có hành động. Mỗi sáng, nếu một trong hai người ngồi sát bên bạn là Sói còn sống thì cả làng nghe gấu gầm, không kèm tên ai.',
  elder:
    'Bạn thuộc phe Dân, ban đêm không có hành động. Bạn sống sót qua lần đầu bị Sói cắn trúng. Nếu làng treo cổ bạn, các vai đặc biệt của phe Dân mất năng lực tới hết ván.',
  piper:
    'Bạn chơi một mình. Mỗi đêm mê hoặc hai người. Khi bạn còn sống và mọi người khác còn sống đều đã bị mê hoặc thì chỉ mình bạn thắng.',
  beast_hunter:
    'Bạn thuộc phe Dân. Mỗi đêm đặt bẫy lên một người, kể cả chính mình, để canh đêm sau. Sói cắn người có bẫy thì người đó sống và một Sói chết. Không được đặt cùng một người hai đêm liền.',
  headhunter:
    'Bạn chơi một mình, ban đêm không có hành động. Lừa cả làng treo cổ mục tiêu khi bạn còn sống: chỉ mình bạn thắng. Mục tiêu chết kiểu khác thì bạn về phe Dân.',
  detective:
    'Bạn thuộc phe Dân. Mỗi đêm chọn hai người khác còn sống để biết họ có cùng phe hay không. Gã hề, Kẻ thổi sáo và Thợ săn người chưa về phe Dân chơi một mình nên luôn khác phe với người khác.',
  wolf_shaman:
    'Bạn là Sói, đi cắn cùng bầy. Mỗi ngày lúc thảo luận được yểm một người không phải Sói: đêm đó Tiên tri soi người này ra Xấu.',
  alpha_wolf:
    'Bạn là Sói, đi cắn cùng bầy. Lựa chọn cắn của bạn tính 2 phiếu, và Tiên tri soi bạn ra Không rõ. Ban ngày bỏ phiếu như mọi người.',
  priest:
    'Bạn thuộc phe Dân. Một lần cả ván, lúc thảo luận được vẩy nước thánh lên một người: người đó là Sói thì chết, không phải Sói thì bạn chết.',
}

export const PHASE_TITLES: Record<PhaseKindView, string> = {
  lobby: 'Phòng chờ',
  role_reveal: 'Xem vai',
  night: 'Đêm',
  dawn: 'Trời sáng',
  discussion: 'Thảo luận',
  vote: 'Bỏ phiếu',
  game_over: 'Hết ván',
}

export const NIGHT_STEP_NAMES: Record<NightStepView, string> = {
  cupid: 'Cupid',
  guard: 'Bảo vệ',
  beast_hunter: 'Thợ săn quái thú',
  hunter: 'Thợ săn',
  wolves: 'Sói',
  witch: 'Phù thủy',
  seer: 'Tiên tri',
  detective: 'Thám tử',
  piper: 'Kẻ thổi sáo',
}

export const ALIGNMENT_TEXT: Record<AlignmentView, string> = {
  good: 'Tốt',
  evil: 'Xấu',
  unknown: 'Không rõ',
}

export const WINNER_TEXT: Record<WinnerView, string> = {
  village: 'Dân làng thắng',
  werewolves: 'Phe Sói thắng',
  lovers: 'Cặp đôi thắng',
  fool: 'Gã hề thắng',
  piper: 'Kẻ thổi sáo thắng',
  headhunter: 'Thợ săn người thắng',
}

export const NO_WINNER_TEXT = 'Không ai thắng'

export function phaseTitle(kind: PhaseKindView, night: number | null, step: NightStepView | null) {
  if (kind !== 'night') {
    return PHASE_TITLES[kind]
  }
  const head = night === null ? 'Đêm' : `Đêm ${night}`
  return step === null ? head : `${head} · lượt ${NIGHT_STEP_NAMES[step]}`
}

export function sameSideText(sameSide: boolean): string {
  return sameSide ? 'Cùng phe' : 'Khác phe'
}

export const SECRET_MODES: readonly SecretModeView[] = [
  'shuffle_names',
  'fake_names',
  'spin',
  'lone_alpha',
]

export const SECRET_MODE_NAMES: Record<SecretModeView, string> = {
  shuffle_names: 'Tráo tên',
  fake_names: 'Đổi tên giả',
  spin: 'Vòng quay',
  lone_alpha: 'Sói Đầu Đàn đơn độc',
}

export const SECRET_MODE_DESCRIPTIONS: Record<SecretModeView, string> = {
  shuffle_names: 'Mỗi người thấy người khác dưới tên, ảnh, ghế của người khác',
  fake_names: 'Cả phòng bị đổi sang tên giả',
  spin: 'Ban đêm không tự chọn người mà bấm quay',
  lone_alpha: 'Chỉ có 1 Sói Đầu Đàn, 1 Mục Sư, còn lại là Dân; Sói cắn 2 người mỗi đêm',
}
