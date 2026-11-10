import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import Vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import { defineConfig, loadEnv } from 'vite';
import Inspect from 'vite-plugin-inspect';
import generateSitemap from 'vite-ssg-sitemap';

const VUE_FILE = /\.vue$/;
const HEAD_CLOSE = /<\/head>/;

export default defineConfig(({ mode }) => {
  // No prefix filter so UMAMI_* are readable here without being exposed to the client bundle.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    resolve: {
      alias: {
        '~': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    plugins: [
      Vue({
        include: [VUE_FILE],
      }),

      // https://github.com/antfu/unocss
      // see unocss.config.ts for config
      Unocss(),

      // https://github.com/antfu/vite-plugin-inspect
      // Visit http://localhost:3333/__inspect/ to see the inspector
      Inspect(),

      {
        name: 'umami-analytics',
        transformIndexHtml(html) {
          const src = env.UMAMI_SCRIPT_SRC;
          const websiteId = env.UMAMI_WEBSITE_ID;

          if (!src || !websiteId)
            return html;

          const script = `    <script defer src="${src}" data-website-id="${websiteId}"></script>\n`;
          return html.replace(HEAD_CLOSE, `${script}  </head>`);
        },
      },
    ],

    // https://github.com/antfu/vite-ssg
    ssgOptions: {
      script: 'async',
      formatting: 'minify',
      mock: true,
      onFinished() { generateSitemap(); },
    },
  };
});
