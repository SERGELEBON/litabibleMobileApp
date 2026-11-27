// https://docs.expo.dev/guides/using-eslint/ — one config for the whole monorepo.
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  {
    settings: {
      'import/resolver': {
        typescript: {
          project: ['apps/mobile/tsconfig.json', 'packages/*/tsconfig.json'],
        },
      },
    },
  },
  {
    ignores: ['**/dist/*', '**/.expo/*', '**/node_modules/*', 'apps/mobile/android/*', 'apps/mobile/ios/*'],
  },
])
