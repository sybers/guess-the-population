// @ts-check
import antfu from '@antfu/eslint-config';

export default antfu(
  {
    unocss: true,
    // eslint-plugin-format est très lent avec « fix on save » dans l’IDE.
    formatters: false,
    stylistic: {
      semi: true,
    },
  },
);
