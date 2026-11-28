import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsGovernanceCalendar from '../../ims/pages/ImsGovernanceCalendar';

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/governance-calendar')({
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><ImsGovernanceCalendar /></LangProvider>,
});
