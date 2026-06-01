// .eslintrc.architecture.js
// This file contains rules that ENFORCE the ARCHITECTURE_CONTRACT
// Add to your main .eslintrc.cjs if you want strict enforcement

module.exports = {
  // Extend base config
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],

  rules: {
    // ========================================
    // ANTI-PATTERN 1: useEffect with Fetch
    // ========================================
    'no-restricted-syntax': [
      'warn',
      {
        selector: `CallExpression[callee.object.name="React"][callee.property.name="useEffect"],
                   CallExpression[callee.name="useEffect"]`,
        message:
          '❌ ARCHITECTURE VIOLATION: Fetch belongs in stores, not components. Use useXxxStore().init() in App.tsx instead.',
      },
    ],

    // ========================================
    // ANTI-PATTERN 2: useState for Global Data
    // ========================================
    // Pattern: useState with names like 'products', 'stores', 'data', 'items'
    'no-restricted-syntax': [
      'warn',
      {
        selector:
          'CallExpression[callee.name="useState"] > Identifier[name=/^(products|stores|items|data|loading|error)$/]',
        message:
          '❌ ARCHITECTURE VIOLATION: Global data belongs in stores. Use useProductStore() or useStoreStore() instead.',
      },
    ],

    // ========================================
    // ANTI-PATTERN 3: Derived Truth in UI
    // ========================================
    'no-restricted-syntax': [
      'warn',
      {
        selector:
          'BinaryExpression[operator="||"] > LogicalExpression, BinaryExpression[operator="&&"] > CallExpression[callee.name="Boolean"]',
        message: '❌ ARCHITECTURE VIOLATION: Use switch(state.status) instead of derived boolean logic',
      },
    ],

    // ========================================
    // ANTI-PATTERN 4: Checking length for state
    // ========================================
    'no-restricted-syntax': [
      'warn',
      {
        selector:
          'BinaryExpression[operator="==="] > MemberExpression[property.name="length"], BinaryExpression[operator="==="] > MemberExpression[property.name="length"]',
        message:
          '❌ ARCHITECTURE VIOLATION: Never use length === 0 to infer state. Use state.status === "empty"',
      },
    ],

    // ========================================
    // ENFORCEMENT: Must use AsyncState pattern
    // ========================================
    '@typescript-eslint/switch-exhaustiveness-check': 'error',

    // ========================================
    // Style: Prevent common mistakes
    // ========================================
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',

    // Prevent prop drilling alternatives
    'no-restricted-globals': [
      'warn',
      {
        name: 'localStorage',
        message:
          'Use Zustand persist middleware instead of manual localStorage for state management',
      },
    ],

    // Prevent console.log in production
    'no-console': [
      'warn',
      {
        allow: ['warn', 'error', 'info'],
      },
    ],
  },

  // Override for specific file patterns
  overrides: [
    {
      files: ['src/store/**/*.ts'],
      rules: {
        // Stores ARE allowed to use async/await for fetch
        '@typescript-eslint/no-floating-promises': 'off',
      },
    },

    {
      files: ['src/services/**/*.ts'],
      rules: {
        // Services talk to external APIs
        'no-console': 'off',
      },
    },

    {
      files: ['src/**/*.page.tsx', 'src/**/*Page.tsx'],
      rules: {
        // Pages must follow pure view contract
        '@typescript-eslint/switch-exhaustiveness-check': 'error',
        'no-restricted-syntax': [
          'error',
          {
            selector: 'CallExpression[callee.name="useEffect"]',
            message:
              '❌ Pages must be pure views. useEffect for fetch belongs in stores. Use only for guards.',
          },
        ],
      },
    },
  ],
};
