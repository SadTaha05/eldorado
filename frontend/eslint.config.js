// Rules that find mistakes in the code. Run them with: npm run lint
import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/'] },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    languageOptions: { globals: globals.browser },
    rules: {
      eqeqeq: 'error', // === compares without surprises
      'no-var': 'error',
      'prefer-const': 'error',
      // The form of an item writes directly into the reactive object of useForm
      'vue/no-mutating-props': ['error', { shallowOnly: true }],
      'vue/no-v-html': 'error', // v-html would let users put their own code into our pages
      'vue/require-default-prop': 'error',
      'vue/no-unused-refs': 'error',
    },
  },
]
