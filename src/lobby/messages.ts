import type { RequestFailureCode } from '../net/connection'
import type { HttpFailure } from '../net/http'
import type { ConnectionEnd } from '../protocol/constants'
import type { HttpErrorCode } from '../protocol/generated/HttpErrorCode'

const HTTP_ERROR_TEXT: Record<HttpErrorCode, string> = {
  validation_error: 'Tên phải dài từ 1 đến 10 ký tự.',
  bad_request: 'Yêu cầu không hợp lệ.',
  not_found: 'Không tìm thấy phòng này.',
  origin_not_allowed: 'Server chưa cho phép trang này kết nối.',
  room_full: 'Phòng đã đủ người.',
  nickname_taken: 'Tên này đã có người dùng trong phòng.',
  game_in_progress: 'Phòng đang chơi, người mới chưa vào được.',
  unauthorized: 'Phiên vào phòng đã hết hiệu lực.',
  not_in_lobby: 'Chỉ làm được việc này khi phòng đang chờ.',
  internal_error: 'Server gặp lỗi, thử lại sau.',
}

const COMMAND_ERROR_TEXT: Record<RequestFailureCode, string> = {
  bad_message: 'Lệnh không hợp lệ.',
  not_authenticated: 'Chưa xác thực với phòng.',
  not_host: 'Chỉ chủ phòng mới làm được việc này.',
  invalid_phase: 'Không làm được việc này lúc này.',
  not_your_turn: 'Chưa tới lượt bạn.',
  invalid_target: 'Không chọn được người này.',
  already_submitted: 'Bạn đã gửi rồi.',
  invalid_settings: 'Cài đặt không hợp lệ.',
  not_enough_players: 'Cần ít nhất 5 người chơi để bắt đầu.',
  game_paused: 'Ván đang tạm dừng.',
  rate_limited: 'Thao tác quá nhanh, chờ một chút.',
  internal_error: 'Server gặp lỗi, thử lại sau.',
  disconnected: 'Đang mất kết nối với phòng.',
  timeout: 'Server không trả lời kịp, thử lại.',
}

export type EndNoticeAction = 'home' | 'rejoin' | 'reconnect' | 'reload'

export type MascotPose = 'lost' | 'error' | 'rotate'

export type EndNoticeText = {
  readonly title: string
  readonly body: string
  readonly action: EndNoticeAction
  readonly mascot: MascotPose | null
}

const END_TEXT: Record<ConnectionEnd, EndNoticeText> = {
  auth_failed: {
    title: 'Phiên vào phòng đã hết hiệu lực',
    body: 'Hãy vào lại phòng bằng tên của bạn.',
    action: 'rejoin',
    mascot: 'error',
  },
  kicked: {
    title: 'Bạn đã bị mời ra khỏi phòng',
    body: 'Chủ phòng đã mời bạn ra.',
    action: 'home',
    mascot: null,
  },
  session_replaced: {
    title: 'Phòng đang mở ở nơi khác',
    body: 'Bạn vừa mở phòng này trên thiết bị hoặc thẻ khác.',
    action: 'reconnect',
    mascot: null,
  },
  room_closed: {
    title: 'Phòng đã đóng',
    body: 'Phòng không còn hoạt động.',
    action: 'home',
    mascot: 'lost',
  },
  reload_required: {
    title: 'Cần tải lại trang',
    body: 'Phiên bản trò chơi đã thay đổi.',
    action: 'reload',
    mascot: 'error',
  },
  left: {
    title: 'Bạn đã rời phòng',
    body: '',
    action: 'home',
    mascot: null,
  },
  room_gone: {
    title: 'Phòng không còn tồn tại',
    body: 'Có thể server vừa khởi động lại hoặc phòng đã bị xóa.',
    action: 'home',
    mascot: 'lost',
  },
}

export function httpFailureText(failure: HttpFailure): string {
  switch (failure.kind) {
    case 'server':
      return HTTP_ERROR_TEXT[failure.code]
    case 'network':
      return 'Không kết nối được server. Kiểm tra mạng rồi thử lại.'
    case 'unexpected':
      return `Server trả về dữ liệu không đọc được (mã ${failure.status}).`
  }
}

export function lookupMascot(failure: HttpFailure): MascotPose {
  return failure.kind === 'server' && failure.code === 'not_found' ? 'lost' : 'error'
}

export function commandErrorText(code: RequestFailureCode): string {
  return COMMAND_ERROR_TEXT[code]
}

export function endNoticeText(end: ConnectionEnd): EndNoticeText {
  return END_TEXT[end]
}
