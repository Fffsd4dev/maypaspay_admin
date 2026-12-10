/**
 * The ⋯ menu for one customer, plus the dialogs it opens.
 */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Dropdown } from 'react-bootstrap';
import { toast } from 'react-toastify';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { fullName, isRestricted } from '../userRules';
import ChangePasswordModal from './ChangePasswordModal';
import ComplianceModal from './ComplianceModal';
import EditProfileModal from './EditProfileModal';
import RestrictModal from './RestrictModal';

// Keep the menu positioned from the top-left when it's drawn at the top level (see AdminActionsMenu).
const MENU_POSITIONING = { modifiers: [{ name: 'computeStyles', options: { adaptive: false } }] };

const UserActionsMenu = ({ user, onUpdated }) => {
  const [open, setOpen] = useState(null); // 'edit' | 'compliance' | 'password' | 'restrict' | null
  const restricted = isRestricted(user);
  const close = () => setOpen(null);

  // Called by every dialog when it succeeds. `updated` is the user returned by the API (or null).
  const done = (updated, message) => {
    toast.success(message);
    close();
    onUpdated(updated);
  };

  return (
    <>
      <Dropdown align="end">
        <Dropdown.Toggle as="button" type="button" className="btn btn-kebab" aria-label={`Actions for ${fullName(user)}`}>
          <IconifyIcon icon="tabler:dots" />
        </Dropdown.Toggle>
        {/* Drawn at the top level so the table's scroll box doesn't cut it off. */}
        {createPortal(
          <Dropdown.Menu className="actions-menu" popperConfig={MENU_POSITIONING}>
            <Dropdown.Item onClick={() => setOpen('edit')}>
              <IconifyIcon icon="tabler:edit" className="fs-16" /> Edit profile
            </Dropdown.Item>
            <Dropdown.Item onClick={() => setOpen('compliance')}>
              <IconifyIcon icon="tabler:shield-check" className="fs-16" /> Change compliance status
            </Dropdown.Item>
            <Dropdown.Item onClick={() => setOpen('password')}>
              <IconifyIcon icon="tabler:key" className="fs-16" /> Change password
            </Dropdown.Item>
            <Dropdown.Divider />
            {restricted ? (
              <Dropdown.Item onClick={() => setOpen('restrict')}>
                <IconifyIcon icon="tabler:lock-open" className="fs-16" /> Lift restriction
              </Dropdown.Item>
            ) : (
              <Dropdown.Item onClick={() => setOpen('restrict')} className="is-danger">
                <IconifyIcon icon="tabler:lock" className="fs-16" /> Restrict account
              </Dropdown.Item>
            )}
          </Dropdown.Menu>,
          document.body,
        )}
      </Dropdown>

      {open === 'edit' && <EditProfileModal user={user} onClose={close} onDone={done} />}
      {open === 'compliance' && <ComplianceModal user={user} onClose={close} onDone={done} />}
      {open === 'password' && <ChangePasswordModal user={user} onClose={close} onDone={done} />}
      {open === 'restrict' && <RestrictModal user={user} lift={restricted} onClose={close} onDone={done} />}
    </>
  );
};

export default UserActionsMenu;