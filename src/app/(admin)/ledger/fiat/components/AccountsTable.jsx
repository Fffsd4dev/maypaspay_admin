/**
 * Ledger accounts with their balances. "View ledger" opens the owner's postings.
 */
import { Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { formatDateTime } from '@/utils/date';
import { formatMinorAmount, getInitials, humanize } from '@/utils/format';
import { userLedgerPath } from '../ledgerConfig';

/** The ledger balance should match the wallet's own balance. Flag it when they don't. */
const BalanceCell = ({ account }) => {
  const walletBalance = account.fiat_account_balance_minor;
  const mismatch = walletBalance != null && Number(walletBalance) !== Number(account.balance_minor);

  return (
    <>
      <div className="fw-semibold">{formatMinorAmount(account.balance_minor, account.currency_code)}</div>
      {mismatch && (
        <div className="text-danger fs-13 d-flex align-items-center justify-content-end gap-1">
          <IconifyIcon icon="tabler:alert-triangle" />
          Wallet shows {formatMinorAmount(walletBalance, account.currency_code)}
        </div>
      )}
    </>
  );
};

const AccountsTable = ({ accounts }) => (
  <div className="table-responsive">
    <Table className="data-table align-middle">
      <thead>
        <tr>
          <th>Owner</th>
          <th>Wallet</th>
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
            <td>
              <div className="font-monospace fs-13">{account.wallet_id ?? '—'}</div>
              <div className="text-muted fs-13">{account.currency_code}</div>
            </td>
            <td>
              {humanize(account.account_type)}
              <div className="text-muted fs-13">Account #{account.id}</div>
            </td>
            <td>{humanize(account.normal_balance)}</td>
            <td className="text-end text-nowrap">
              <BalanceCell account={account} />
            </td>
            <td className="text-nowrap text-muted">{formatDateTime(account.updated_at)}</td>
            <td className="text-end">
              {account.user_id && (
                <Link
                  to={`${userLedgerPath(account.user_id)}?wallet_id=${encodeURIComponent(account.wallet_id ?? '')}`}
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