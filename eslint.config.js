// @ts-check
import antfu from '@antfu/eslint-config';

export default antfu(
  {
    // Built by scripts/build-year.ts and deduplicated by exact content, so never reformatted.
    ignores: ['src/assets/maps/*.json'],
    unocss: true,
    formatters: true,
    stylistic: {
      semi: true,
    },
  },
  {
    files: ['pnpm-workspace.yaml'],
    rules: {
      // trustPolicy: no-downgrade rejects chokidar@4.0.3 and undici-types@6.21.0 in the current
      // lockfile, which breaks installs. TODO: enforce it again once those entries pass the policy.
      'pnpm/yaml-enforce-settings': ['error', { settings: { shellEmulator: true } }],
    },
  },
);
