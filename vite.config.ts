import { fileURLToPath, URL } from 'node:url';
import Vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import { defineConfig } from 'vite';
import Inspect from 'vite-plugin-inspect';
import generateSitemap from 'vite-ssg-sitemap';

export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  plugins: [
    Vue({
      include: [/\.vue$/],
    }),

    // https://github.com/antfu/unocss
    // see unocss.config.ts for config
    Unocss(),

    // https://github.com/antfu/vite-plugin-inspect
    // Visit http://localhost:3333/__inspect/ to see the inspector
    Inspect(),
  ],

  // https://github.com/antfu/vite-ssg
  ssgOptions: {
    script: 'async',
    formatting: 'minify',
    mock: true,
    onFinished() { generateSitemap(); },
  },
});
