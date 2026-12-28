export default [
  {
    files: ['tools/*.js', 'scripts/**/*.mjs', 'app.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-unreachable': 'warn',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-unused-vars': ['warn', { args: 'none', ignoreRestSiblings: true }]
    }
  }
];
