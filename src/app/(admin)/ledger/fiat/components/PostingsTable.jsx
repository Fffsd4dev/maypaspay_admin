/**
 * Ledger postings (one line per debit or credit). Used by the timeline and the user ledger.
 * Clicking a row opens its journal.
 */
import { Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatDateTime } from '@/utils/date';
import { formatMinorAmount, humanize } from '@/utils/format';
import { userLedgerPath } from '../ledgerConfig';
import { describeLedgerAccount, postingCurrency } from '../ledgerFormat';
import DirectionPill from './DirectionPill';

/** Who the posting belongs to: the user (links to their ledger) or the ledger account. */
const AccountCell = ({ posting }) => {
  if (posting.user_id) {
    return (
      <>
        <Link to={userLedgerPath(posting.user_id)} onClick={(e) => e.stopPropagation()} className="fw-semibold">
          {posting.user_full_name || `User #${posting.user_id}`}
        </Link>
        <div className="text-muted fs-13">{posting.wallet_id ?? describeLedgerAccount(posting.ledger_account, posting.ledger_account_id)}</div>
      </>
    );
  }
  return <span className="text-muted">{describeLedgerAccount(posting.ledger_account, posting.ledger_account_id)}</span>;
};

const PostingsTable = ({ postings, onOpenJournal, showAccount = true }) => (
  <div className="table-responsive">
    <Table hover className="data-table align-middle">
      <thead>
        <tr>
          <th>Date</th>
          <th>Reference</th>
          {showAccount && <th>Account</th>}
          <th>Direction</th>
          <th className="text-end">Amount</th>
          <th className="text-end">Balance after</th>
        </tr>
      </thead>
      <tbody>
        {postings.map((posting) => {
          const journal = posting.journal ?? {};
          const currency = postingCurrency(posting);
          const isCredit = posting.direction === 'credit';
          const open = () => journal.reference && onOpenJournal(journal.reference);

          return (
            <tr
              key={posting.id}
              role="button"
              tabIndex={0}
              onClick={open}
              onKeyDown={(e) => e.key === 'Enter' && open()}
              aria-label={`View journal ${journal.reference ?? ''}`}
            >
              <td className="text-nowrap">{formatDateTime(posting.created_at)}</td>
              <td>
                <div className="font-monospace fs-13 text-primary">{journal.reference ?? '—'}</div>
                <div className="text-muted fs-13">
                  {humanize(journal.journal_type) || '—'}
                  {journal.provider_code && ` · ${journal.provider_code}`}
                </div>
              </td>
              {showAccount && (
                <td>
                  <AccountCell posting={posting} />
                </td>
              )}
              <td>
                <DirectionPill direction={posting.direction} />
              </td>
              <td className={`text-end text-nowrap fw-semibold ${isCredit ? 'text-success' : ''}`}>
                {isCredit ? '+' : '−'}
                {formatMinorAmount(posting.amount_minor, currency)}
              </td>
              <td className="text-end text-nowrap">{formatMinorAmount(posting.balance_after_minor, currency)}</td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  </div>
);

export default PostingsTable;