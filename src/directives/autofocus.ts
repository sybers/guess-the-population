import type { Directive } from 'vue';

const autofocus: Directive<HTMLElement> = {
  mounted: el => el.focus(),
};

export default autofocus;
