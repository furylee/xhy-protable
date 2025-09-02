import antfu from '@antfu/eslint-config'
// import eslintConfigPrettier from 'eslint-config-prettier'

export default antfu({
  type: 'lib',
  typescript: true,
  gitignore: true,
  vue: true,
  prettier: false,
  ignores: ['dist', 'node_modules', '*.cjs', 'pnpm-lock.yaml'],
  stylistic: {
    indent: 2,
    semi: false, // 分号
    quotes: 'single'
  },
  jsonc: false,
  yaml: false,
  markdown: false,
  regexp: false,
  rules: {
    'no-throw-literal': 0,
    'prefer-promise-reject-errors': 0,
    'style/comma-dangle': ['error', 'never'],
    'node/prefer-global/process': 0,
    'no-unused-vars': [
      'error',
      {
        args: 'none',
        caughtErrors: 'none'
      }
    ],
    'no-console': 0,
    'prefer-regex-literals': 0,
    'antfu/if-newline': 0,
    'brace-style': ['error', '1tbs', { allowSingleLine: true }],
    'style/brace-style': 0,
    'jsdoc/require-returns-description': 0,
    'jsdoc/require-returns-check': 0,
    'jsdoc/check-param-names': 0,
    'style/arrow-parens': ['error', 'as-needed'],
    'object-curly-newline': [
      'error',
      {
        ObjectExpression: {
          minProperties: 6, // 当对象字面量有5个或更多属性时，强制换行
          multiline: true,
          consistent: true
        },
        ObjectPattern: {
          minProperties: 6, // 当对象解构有5个或更多属性时，强制换行
          multiline: true,
          consistent: true
        }
      }
    ],
    'max-len': [
      'error',
      {
        code: 130,
        ignoreComments: true,
        ignoreUrls: true,
        ignoreStrings: true,
        ignoreTemplateLiterals: true
      }
    ],
    'eslint-comments/no-unlimited-disable': 'off',
    'vue/operator-linebreak': ['error', 'before'],
    'vue/block-order': [
      'error',
      {
        order: ['template', 'script', 'style']
      }
    ],
    'vue/require-component-is': 0,
    'vue/max-attributes-per-line': [
      'error',
      {
        singleline: {
          max: 4
        },
        multiline: {
          max: 1
        }
      }
    ],
    'vue/attributes-order': [
      'error',
      {
        order: [
          'DEFINITION',
          'LIST_RENDERING',
          'CONDITIONALS',
          'RENDER_MODIFIERS',
          'GLOBAL',
          ['UNIQUE', 'SLOT'],
          'TWO_WAY_BINDING',
          'OTHER_DIRECTIVES',
          'OTHER_ATTR',
          'EVENTS',
          'CONTENT'
        ],
        alphabetical: false
      }
    ]
  }
})
