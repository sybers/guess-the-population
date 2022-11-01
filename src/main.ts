import { ViteSSG } from 'vite-ssg/single-page';
import App from './App.vue';
import type { UserModule } from './types';

import '@unocss/reset/tailwind.css';
import './styles/main.scss';
import 'uno.css';

// https://github.com/antfu/vite-ssg
export const createApp = ViteSSG(
  App,
  (ctx) => {
    // install all modules under `modules/`
    Object.values(import.meta.glob<{ install: UserModule }>('./modules/*.ts', { eager: true }))
      .forEach(i => i.install?.(ctx));
  },
);
