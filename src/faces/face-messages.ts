import { httpFailureText } from '../lobby/messages'
import type { HttpFailure } from '../net/http'

export const FACE_TEXT = {
  unreadable: 'Không đọc được ảnh này. Chọn ảnh khác nhé.',
  tooLarge: 'Không nén được ảnh xuống đủ nhỏ. Thử ảnh khác nhé.',
  noRoom: 'Chưa vào phòng nên chưa lưu được ảnh.',
} as const

export function faceFailureText(failure: HttpFailure): string {
  if (failure.kind !== 'server') {
    return httpFailureText(failure)
  }
  switch (failure.code) {
    case 'validation_error':
    case 'bad_request':
      return 'Server không nhận ảnh này. Thử chọn lại ảnh.'
    case 'not_in_lobby':
      return 'Chỉ đổi được ảnh mặt khi phòng đang chờ.'
    case 'not_found':
      return 'Không tìm thấy phòng này.'
    default:
      return httpFailureText(failure)
  }
}
