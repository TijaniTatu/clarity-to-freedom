const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'ios/*', 'android/*', '.expo/*'] },
  {
    // The engine is pure. Keeping React, storage and the clock out is what makes it testable.
    files: ['src/engine/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['react*', 'expo*', '@/*', '../*'] }],
      'no-restricted-globals': ['error', 'Date', 'fetch', 'console'],
    },
  },
]);
