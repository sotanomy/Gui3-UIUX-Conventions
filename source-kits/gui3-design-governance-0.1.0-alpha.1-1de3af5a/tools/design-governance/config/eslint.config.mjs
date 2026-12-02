import released from '@gui3/lint/eslint-config';

export default [
  ...released,
  {
    name: 'gui3-governance/public-consumer-imports',
    files: ['**/*.{js,jsx,ts,tsx,mjs}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@gui3/*/src/**', '@gui3/*/dist/**'],
              message:
                'Use the subpath declared in the installed GUI3 package exports.',
            },
          ],
        },
      ],
    },
  },
];
