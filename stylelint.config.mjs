/** @type {import('stylelint').Config} */
export default {
  extends: 'stylelint-config-standard',
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: ['tailwind', 'apply', 'layer', 'theme', 'custom-variant'],
      },
    ],
    'declaration-block-single-line-max-declarations': null,
    'hue-degree-notation': null,
    'import-notation': null,
    'lightness-notation': null,
    'no-descending-specificity': null,
    'rule-empty-line-before': null,
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$',
    ],
    'value-keyword-case': null,
  },
};
