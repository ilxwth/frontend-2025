import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { files: ['src/**/*.ts', 'src/**/*.tsx'] },

  { ignores: ['dist/', 'node_modules/', '*.config.*'] },

  { languageOptions: { parserOptions: { project: './tsconfig.json' } } },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,

  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],

  prettierConfig,

  {
    plugins: {
      prettier,
      'react-hooks': reactHooks,
    },
    rules: {
      'prettier/prettier': 'error',
      'no-console': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',
      'prefer-const': 'error',
      ...reactHooks.configs.recommended.rules,
    },
    settings: {
      react: { version: 'detect' },
    },
  }
);
