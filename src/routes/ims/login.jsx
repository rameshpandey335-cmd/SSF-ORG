import { createFileRoute } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsLogin from '../../ims/pages/ImsLogin';

const clean = (v) => (typeof v === 'string' ? v.replace(/^"|"$/g, '') : '');

export const Route = createFileRoute('/ims/login')({
  validateSearch: (s) => ({ redirect: clean(s && s.redirect), reason: clean(s && s.reason) }),
  component: () => <LangProvider><ImsLogin /></LangProvider>,
});
