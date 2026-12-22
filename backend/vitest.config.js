import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globalSetup: './tests/globalSetup.js',
    fileParallelism: false, // all test files share one database
  },
})
