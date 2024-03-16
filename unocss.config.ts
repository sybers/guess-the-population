import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetUno,
  presetWebFonts,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss';

export default defineConfig({
  presets: [
    presetUno(),
    presetAttributify(),
    presetIcons({
      scale: 1.2,
      warn: true,
    }),
    presetTypography(),
    presetWebFonts({
      fonts: {
        sans: 'DM Sans',
        serif: 'DM Serif Display',
        mono: 'DM Mono',
      },
    }),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
  safelist: 'prose prose-sm m-auto text-left'.split(' '),
  theme: {
    colors: {
      'primary': 'var(--color-primary)',
      'success': 'var(--color-success)',
      'danger': 'var(--color-danger)',
      'danger-dark': 'var(--color-danger-dark)',
      'bg': 'var(--color-bg)',
      'bg-muted': 'var(--color-bg-muted)',
      'text-heading': 'var(--color-text-heading)',
      'text-body': 'var(--color-text-body)',
    },
  },
});
