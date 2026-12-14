import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const noComments = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      forbidden: 'Không viết comment trong code. Ghi lý do, bất biến và giới hạn vào docs/.',
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: 'forbidden' })
        }
      },
    }
  },
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'src/protocol/generated']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    plugins: {
      project: { rules: { 'no-comments': noComments } },
    },
    rules: {
      'project/no-comments': 'error',
    },
  },
  prettier,
])
