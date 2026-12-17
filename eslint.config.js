const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'ios/*', 'android/*'] },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'Literal[value=/^(#[0-9a-fA-F]{3,8}|rgba?\\(.+\\)|hsla?\\(.+\\)|black|white|transparent)$/]',
          message: 'Define colors in src/theme.ts and use the appropriate palette.',
        },
      ],
    },
  },
  {
    files: ['src/theme.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
]);
