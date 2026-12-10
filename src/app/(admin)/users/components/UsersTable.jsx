/**
 * The customers list. Each row has a ⋯ menu with the actions.
 */
import { Table } from 'react-bootstrap';
import { formatDateTime } from '@/utils/date';
import { getInitials } from '@/utils/format';
import { fullName } from '../userRules';
import UserActionsMenu from './UserActionsMenu';
import UserStatus from './UserStatus';

const UsersTable = ({ users, onUpdated }) => (
  <div className="table-responsive">
    <Table className="data-table align-middle">
      <thead>
        <tr>
          <th>Customer</th>
          <th>Phone</th>
          <th>Nationality</th>
          <th>Status</th>
          <th>Last sign-in</th>
          <th className="text-end">
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.uuid}>
            <td>
              <div className="table-person">
                <span className="initials-avatar">{getInitials(fullName(user))}</span>
                <div>
                  <div className="fw-semibold">{fullName(user)}</div>
                  <div className="text-muted fs-13">
                    {user.email}
                    {!user.email_verified_at && <span className="ms-1 text-warning">(not verified)</span>}
                  </div>
                </div>
              </div>
            </td>
            <td>
              {user.main_phone ?? '—'}
              {user.alternative_phone && <div className="text-muted fs-13">{user.alternative_phone}</div>}
            </td>
            <td>{user.nationality ?? '—'}</td>
            <td>
              <UserStatus user={user} />
            </td>
            <td className="text-nowrap text-muted">{user.last_login_time ? formatDateTime(user.last_login_time) : 'Never'}</td>
            <td className="text-end">
              <UserActionsMenu user={user} onUpdated={(updated) => onUpdated(user.uuid, updated)} />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  </div>
);

export default UsersTable;