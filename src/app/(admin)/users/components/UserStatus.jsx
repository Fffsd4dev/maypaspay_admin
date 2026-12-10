import { complianceOption, isRestricted } from '../userRules';

/** Compliance pill, plus a "Restricted" pill when the account has no access. */
const UserStatus = ({ user }) => {
  const compliance = complianceOption(user.compliance_status);
  return (
    <div className="d-flex flex-wrap gap-1">
      <span className={`status-pill status-pill-${compliance.style}`}>{compliance.label}</span>
      {isRestricted(user) && user.compliance_status !== 'blocked' && <span className="status-pill status-pill-neutral">Restricted</span>}
    </div>
  );
};

export default UserStatus;