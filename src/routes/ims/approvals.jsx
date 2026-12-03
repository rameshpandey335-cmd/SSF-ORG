import { createFileRoute } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsApprovals from '../../ims/pages/ImsApprovals';

export const Route = createFileRoute('/ims/approvals')({
  component: () => <LangProvider><ImsApprovals /></LangProvider>,
});
