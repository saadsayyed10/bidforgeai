/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  // Use ts-jest to transform TypeScript files
  preset: 'ts-jest',

  // Test environment - node for backend tests
  testEnvironment: 'node',

  // Root directory for tests
  rootDir: '.',

  // Test file patterns - only run tests in src/__tests__
  testMatch: ['<rootDir>/src/__tests__/**/*.test.ts'],

  // Module file extensions
  moduleFileExtensions: ['ts', 'js', 'json'],

  // Transform TypeScript files with ts-jest
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
    }],
  },

  // Ignore dist folder and node_modules
  transformIgnorePatterns: [
    '/node_modules/',
    '/dist/',
  ],

  // Collect coverage from these directories
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/__tests__/**',
    '!src/server.ts',
  ],

  // Coverage directory
  coverageDirectory: 'coverage',

  // Setup files after environment
  setupFilesAfterEnv: [],

  // Test timeout
  testTimeout: 30000,

  // Verbose output
  verbose: true,

  // Module name mapper for path aliases if needed
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};