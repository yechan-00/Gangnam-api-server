module.exports = {
  env: {
    jest: true,
  },
  extends: ['airbnb-base', 'prettier'],
  root: true,
  plugins: ['local-rules'],
  rules: {
    'arrow-body-style': 'off',
    'import/prefer-default-export': 'off',
    'import/no-named-as-default': 'off',
    // airbnb 규칙에서 for of 를 제거하였다. (따라서 for of는 사용 가능하다.)
    'no-restricted-syntax': [
      'error',
      'ForInStatement',
      'LabeledStatement',
      'WithStatement',
    ],
    'no-unused-vars': ['error', { args: 'all', argsIgnorePattern: '^_' }],
    'import/extensions': 'off',
    'local-rules/must-validate': 'warn', // 여기!!
  },
};
