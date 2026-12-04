import { getInitials, humanize } from '@/utils/format';

const COMPLIANCE_STYLE = { approved: 'success', pending: 'warning', rejected: 'danger' };

/** Name, contact details and status of the user whose ledger this is. */
const UserHeader = ({ user, userId }) => (
  <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
    <span className="initials-avatar" style={{ width: 44, height: 44 }}>
      {getInitials(user?.full_name ?? '')}
    </span>
    <div className="me-auto">
      <h5 className="mb-1">{user?.full_name ?? `User #${userId}`}</h5>
      <div className="text-muted fs-13">{[user?.email, user?.main_phone, `User #${userId}`].filter(Boolean).join(' · ')}</div>
    </div>
    {user && (
      <div className="d-flex gap-2">
        <span className={`status-pill status-pill-${COMPLIANCE_STYLE[user.compliance_status] ?? 'neutral'}`}>
          Compliance: {humanize(user.compliance_status)}
        </span>
        <span className={`status-pill status-pill-${user.is_active ? 'success' : 'neutral'}`}>{user.is_active ? 'Active' : 'Inactive'}</span>
      </div>
    )}
  </div>
);

export default UserHeader;