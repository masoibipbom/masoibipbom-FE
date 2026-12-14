import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, process.argv[2] ?? '../masoibipbom-BE/bindings')
const target = join(root, 'src', 'protocol', 'generated')

if (!existsSync(source)) {
  console.error(`Không tìm thấy thư mục bindings của BE: ${source}`)
  console.error(
    'Chạy `cargo test` trong repo BE trước, hoặc truyền đường dẫn: pnpm sync:protocol <thư-mục>',
  )
  process.exit(1)
}

const files = readdirSync(source).filter((name) => name.endsWith('.ts'))
if (files.length === 0) {
  console.error(`Thư mục ${source} không có file .ts nào`)
  process.exit(1)
}

rmSync(target, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
for (const name of files) {
  cpSync(join(source, name), join(target, name))
}
console.log(`Đã chép ${files.length} file kiểu từ ${source} sang ${target}`)
