import ImsLayout from '../ImsLayout';
import { SectionHero } from '../ui';
import AdminPortalV2 from '../../pages/AdminPortalV2';

// The approval workflow is an IMS operation. It reuses the existing admin
// component so no approval capability is lost while the control panel stays
// focused on access, audit, automation and configuration.
export default function ImsApprovals() {
  return (
    <ImsLayout active="approvals">
      <SectionHero
        title="Member & Volunteer Approvals"
        hi="सदस्य एवं स्वयंसेवक अनुमोदन"
        eyebrow="Operations"
        icon="ClipboardCheck"
      />
      <div className="rounded-3xl border border-slate-200 bg-white p-2 sm:p-4">
        <AdminPortalV2 />
      </div>
    </ImsLayout>
  );
}
