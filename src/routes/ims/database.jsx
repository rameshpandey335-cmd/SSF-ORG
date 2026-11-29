import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsDatabase from '../../ims/pages/ImsDatabase';

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/database')({
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><ImsDatabase /></LangProvider>,
});
