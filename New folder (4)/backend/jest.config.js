module.exports = {
  testEnvironment: 'node',
  verbose: true,
  globalSetup: './tests/globalSetup.js',
  globalTeardown: './tests/globalTeardown.js',
  setupFilesAfterEnv: ['./tests/setup.js'],
  testMatch: ['**/tests/**/*.test.js'],
  testPathIgnorePatterns: ['/node_modules/', '/frontend/'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/scripts/**',
    '!src/config/swagger.js'
  ],
  coverageDirectory: 'coverage',
  forceExit: true,
  detectOpenHandles: true
};
