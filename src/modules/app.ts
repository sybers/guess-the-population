import autofocus from '~/directives/autofocus';
import type { UserModule } from '~/types';

export const install: UserModule = ({ app }) => {
  app.directive('autofocus', autofocus);
};
