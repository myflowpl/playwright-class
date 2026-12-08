// ESLint dla testów (lekcja 6.2 Jakość kodu). Najważniejsza reguła: no-floating-promises,
// czyli brakujące `await` przed akcją lub asercją Playwrighta (najczęstszy błąd początkujących).
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['app/**', 'node_modules/**', 'playwright-report/**', 'test-results/**'] },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },
);
