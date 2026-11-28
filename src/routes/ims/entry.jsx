import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsQuickEntry from '../../ims/pages/ImsQuickEntry';

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/entry')({
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><ImsQuickEntry /></LangProvider>,
});
