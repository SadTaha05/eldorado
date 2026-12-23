import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    fileParallelism: false, // all API test files share one database
    globalSetup: './tests/globalSetup.js',
    projects: [
      {
        // Unit tests: one function at a time, without database and server. They are very fast.
        extends: true,
        test: { name: 'unit', include: ['tests/unit/**/*.test.js'] },
      },
      {
        // API tests: real requests to the server with a real test database.
        extends: true,
        test: {
          name: 'api',
          include: ['tests/*.test.js'],
          setupFiles: './tests/freshDatabase.js',
          testTimeout: 20000,
        },
      },
    ],
  },
})
