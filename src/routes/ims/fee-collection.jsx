import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsFeeCollection from '../../ims/pages/ImsFeeCollection';

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/fee-collection')({
  validateSearch: (s) => ({ member: String((s && s.member) || '').replace(/^"|"$/g, '') }),
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><ImsFeeCollection /></LangProvider>,
});
