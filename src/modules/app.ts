import { type UserModule } from '~/types';
import autofocus from '~/directives/autofocus';

export const install: UserModule = ({ app }) => {
  app.directive('autofocus', autofocus);
};
