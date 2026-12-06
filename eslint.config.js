// Vérifications automatiques du code (npm run lint).
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'jeu/', 'prototypes/', 'maquettes/', 'histoire/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    ignores: ['src/moteur/**'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Le moteur est « pur » : pas d'accès à la page, et aucun import hors de src/moteur/.
    files: ['src/moteur/**/*.js'],
    languageOptions: { globals: { console: 'readonly' } },
    rules: { 'no-restricted-imports': ['error', { patterns: ['../*', '!./*'] }] },
  },
  {
    files: ['outils/**/*.js', 'tests/**/*.js', '*.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Le code passé à page.waitForFunction s'exécute dans la page.
    files: ['tests/navigateur/**/*.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-constant-condition': ['error', { checkLoops: false }],
    },
  },
];
