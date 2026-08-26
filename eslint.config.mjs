import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default tseslint.config(
  {
    ignores: ['.next/**', 'node_modules/**', 'out/**', 'next-env.d.ts', 'supabase/**'],
  },

  nextCoreWebVitals,
  tseslint.configs.recommendedTypeChecked,

  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      // Phase 0 acceptance criterion: zero `any`, zero silent suppressions.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // ---------------------------------------------------------------------
  // Secret-leak guard. ARCHITECTURE.md 10.1: server-only secrets must never
  // be referenced from anywhere under app/ or components/, because a single
  // 'use client' boundary would inline them into the browser bundle.
  // lib/env.ts is the one sanctioned reader, and it is `server-only`.
  // ---------------------------------------------------------------------
  {
    files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Do not read process.env directly here. Import serverEnv() from @/lib/env (server-only) or publicEnv() from @/lib/env.public.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/scripts/**'],
              message:
                'scripts/ runs with the service-role key and must never be imported into the request path.',
            },
          ],
        },
      ],
    },
  },

  // ---------------------------------------------------------------------
  // Phase 1 acceptance criterion (IMPLEMENTATION_PLAN.md): every colour must
  // come from a design token in app/globals.css. A raw hex literal in a
  // component is a decision made outside the design system.
  // ---------------------------------------------------------------------
  {
    files: ['app/**/*.tsx', 'components/**/*.tsx'],
    // Satori (next/og's ImageResponse renderer) does not support CSS custom
    // properties, so generated social images cannot reference @theme tokens.
    // SocialButton renders Google's official brand mark, whose colour is
    // fixed by Google's brand guidelines, not a decision this design system
    // owns — it isn't a token candidate at all.
    ignores: [
      '**/opengraph-image.tsx',
      '**/twitter-image.tsx',
      '**/icon.tsx',
      '**/SocialButton.tsx',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-fA-F]{3}){1,2}$/]',
          message:
            'Raw hex color literals are not allowed here. Use a design token from app/globals.css (@theme) instead.',
        },
        {
          selector: 'TemplateElement[value.raw=/#([0-9a-fA-F]{3}){1,2}/]',
          message:
            'Raw hex color literals are not allowed here. Use a design token from app/globals.css (@theme) instead.',
        },
      ],
    },
  },

  // Config files and scripts are Node-side tooling; relax typed linting.
  {
    files: ['*.mjs', '*.config.{ts,mjs,js}', 'scripts/**/*.ts'],
    extends: [tseslint.configs.disableTypeChecked],
  },

  // Must stay last: turns off every rule that fights Prettier.
  prettier,
);
