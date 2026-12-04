import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default tseslint.config(
  { ignores: ['dist/**', 'dist-audit/**', '.astro/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: {
      globals: {
        window: 'readonly', document: 'readonly', fetch: 'readonly', performance: 'readonly',
        console: 'readonly', process: 'readonly', URL: 'readonly', AbortController: 'readonly',
        setTimeout: 'readonly', clearTimeout: 'readonly',
      },
    },
  },
  { files: ['**/*.{ts,tsx,astro}'], rules: { 'no-undef': 'off' } },
);
