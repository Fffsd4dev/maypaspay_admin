/**
 * Rules and labels for the customer (Users) module, in one place.
 */

// The permission needed for everything in this module.
export const USERS_PERMISSION = 'settings.admin.users';

export const PER_PAGE = 15;

// Compliance states. Add to this list if the API gains more (e.g. pending).
export const COMPLIANCE_OPTIONS = [
  { value: 'approved', label: 'Approved', style: 'success' },
  { value: 'blocked', label: 'Blocked', style: 'danger' },
];

export const ACCESS_OPTIONS = [
  { value: 'true', label: 'Has access' },
  { value: 'false', label: 'Restricted' },
];

// The API's rule for customer passwords.
export const MIN_PASSWORD_LENGTH = 8;

export const REASON_MIN = 3;
export const REASON_MAX = 500;

/** "Ada Chidera Obi" */
export const fullName = (user) => [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(' ') || user.email;

/**
 * Whether the customer is restricted. Uses is_active when the API sends it;
 * otherwise treats "blocked" as restricted (the list doesn't include is_active yet).
 */
export const isRestricted = (user) => (typeof user.is_active === 'boolean' ? !user.is_active : user.compliance_status === 'blocked');

export const complianceOption = (status) =>
  COMPLIANCE_OPTIONS.find((option) => option.value === status) ?? { value: status, label: status || 'Unknown', style: 'neutral' };

/** Checks a reason the admin typed. Returns an error message, or '' when it's fine. */
export const checkReason = (reason) => {
  const length = reason.trim().length;
  if (length < REASON_MIN) return `Give a reason of at least ${REASON_MIN} characters.`;
  if (length > REASON_MAX) return `Keep the reason under ${REASON_MAX} characters.`;
  return '';
};