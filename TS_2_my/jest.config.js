// jest.config.js
module.exports = {
  testEnvironment: 'jsdom', // Use jsdom for DOM-related tests, as we are testing browser APIs like localStorage
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  // Specifies where Jest should look for test files
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  // Defines how Jest should transform files, specifically using ts-jest for TypeScript files
  transform: {
    '^.+\.(ts|tsx)$': ['ts-jest', {
      tsconfig: 'tsconfig.test.json', // Point to the test-specific tsconfig
    }],
  },
};