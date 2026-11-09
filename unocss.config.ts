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
        sans: { name: 'DM Sans', weights: ['400', '700'] },
        display: { name: 'Chivo', weights: ['900'], italic: true },
      },
    }),
  ],
  shortcuts: {
    'g-display': 'font-display italic font-900 tabular-nums',
  },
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
      'bg': 'var(--color-bg)',
      'surface': 'var(--color-surface)',
      'bg-muted': 'var(--color-bg-muted)',
      'shadow': 'var(--color-shadow)',
      'on-primary': 'var(--color-on-primary)',
      'text-heading': 'var(--color-text-heading)',
      'text-body': 'var(--color-text-body)',
    },
    fontSize: {
      'display-xl': ['clamp(2.75rem, 9vw, 3.5rem)', '1'],
      'display-l': ['clamp(1.75rem, 6vw, 2.25rem)', '1.05'],
      'lead': ['1.125rem', '1.4'],
      'copy': ['1rem', '1.5'],
      'caption': ['0.8125rem', '1.35'],
    },
  },
});
