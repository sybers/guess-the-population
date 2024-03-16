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
      primary: 'var(--color-primary)',
      success: 'var(--color-success)',
      danger: 'var(--color-danger)',
      dangerDarker: 'var(--color-danger-darker)',
      bg: 'var(--color-bg)',
      bgMuted: 'var(--color-bg-muted)',
      textHeading: 'var(--color-text-heading)',
      textBody: 'var(--color-text-body)',
    },
  },
});
