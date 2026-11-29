import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsGeneralBody from '../../ims/pages/ImsGeneralBody';

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/general-body')({
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><ImsGeneralBody /></LangProvider>,
});
