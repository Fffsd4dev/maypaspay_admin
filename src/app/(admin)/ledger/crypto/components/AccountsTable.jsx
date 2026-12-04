/**
 * Crypto ledger accounts with their balances. "View ledger" opens the owner's postings.
 */
import { Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatDateTime } from '@/utils/date';
import { getInitials, humanize } from '@/utils/format';
import { userLedgerPath } from '../ledgerConfig';
import { describeAsset, formatCryptoAmount } from '../ledgerFormat';

const AccountsTable = ({ accounts }) => (
  <div className="table-responsive">
    <Table className="data-table align-middle">
      <thead>
        <tr>
          <th>Owner</th>
          <th>Asset</th>
          <th>Provider</th>
          <th>Account type</th>
          <th>Normal balance</th>
          <th className="text-end">Balance</th>
          <th>Updated</th>
          <th className="text-end">
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {accounts.map((account) => (
          <tr key={account.id}>
            <td>
              {account.user ? (
                <div className="table-person">
                  <span className="initials-avatar">{getInitials(account.user.full_name)}</span>
                  <div>
                    <div className="fw-semibold">{account.user.full_name}</div>
                    <div className="text-muted fs-13">{account.user.email}</div>
                  </div>
                </div>
              ) : (
                <span className="text-muted">
                  {humanize(account.owner_type)} #{account.owner_id}
                </span>
              )}
            </td>
            <td className="text-nowrap">{describeAsset(account.asset_code, account.network)}</td>
            <td>
              {account.provider_name ?? '—'}
              {account.provider_user_id && <div className="text-muted fs-13 font-monospace">{account.provider_user_id}</div>}
            </td>
            <td>
              {humanize(account.account_type)}
              <div className="text-muted fs-13">Account #{account.id}</div>
            </td>
            <td>{humanize(account.normal_balance)}</td>
            <td className="text-end text-nowrap fw-semibold">{formatCryptoAmount(account.balance, account.asset_code)}</td>
            <td className="text-nowrap text-muted">{formatDateTime(account.updated_at)}</td>
            <td className="text-end">
              {account.user_id && (
                <Link
                  to={`${userLedgerPath(account.user_id)}?asset_code=${encodeURIComponent(account.asset_code ?? '')}&network=${encodeURIComponent(account.network ?? '')}`}
                  className="btn btn-sm btn-outline-subtle text-nowrap"
                >
                  View ledger
                </Link>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  </div>
);

export default AccountsTable;