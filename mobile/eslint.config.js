const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const react = require('eslint-plugin-react');
const reactHooks = require('eslint-plugin-react-hooks');

/** @type {import('eslint').Linter.FlatConfig[]} */
module.exports = [
  { ignores: ['coverage/**', 'node_modules/**'] },
  {
    files: ['**/*.ts', '**/*.tsx'],
    ignores: ['node_modules/**', 'coverage/**'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module'
      }
    },
    settings: {
      react: {
        version: 'detect'
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      react,
      'react-hooks': reactHooks
    },
    rules: {
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'react/react-in-jsx-scope': 'off'
    }
  },
  {
    files: ['App.tsx', 'src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^(#[0-9a-fA-F]{3,8}|rgba?\\(.*\\))$/]',
          message: 'Hardcoded color. Use a color from useTheme() or makeStyles() in src/lib/theme.ts instead.'
        },
        {
          selector: 'Property[key.name="fontWeight"]',
          message: 'fontWeight fakes weights on custom fonts. Use a weighted family from `font` in src/lib/theme.ts (e.g. font.uiBold).'
        },
        {
          selector: 'Property[key.name="fontFamily"][value.type="Literal"]',
          message: 'Hardcoded font family. Use `font` from src/lib/theme.ts instead.'
        }
      ]
    }
  }
];
