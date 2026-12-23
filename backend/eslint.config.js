// Rules that find mistakes in the code. Run them with: npm run lint
import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['uploads/', 'coverage/'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      eqeqeq: 'error', // === compares without surprises
      'no-var': 'error',
      'prefer-const': 'error',
      // Express recognises an error handler by its four parameters, so "next" may stay unused.
      // const { reason, ...changes } = body is our way to take one value out of an object.
      'no-unused-vars': ['error', { argsIgnorePattern: '^(next|req)$', ignoreRestSiblings: true }],
    },
  },
]
