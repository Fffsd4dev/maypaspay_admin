/**
 * Side panel with one journal and all its postings.
 * Loads GET /fiat/journals/:reference?include=postings when opened.
 */
import { Alert, Offcanvas, Spinner, Table } from 'react-bootstrap';
import { getFiatJournal } from '@/api/fiatLedger';
import useApiRequest from '@/hooks/useApiRequest';
import { formatDateTime } from '@/utils/date';
import { formatMinorAmount, humanize } from '@/utils/format';
import { JOURNAL_STATUS_STYLE, checkBalance, describeLedgerAccount } from '../ledgerFormat';
import DirectionPill from './DirectionPill';

const Detail = ({ label, children, mono }) => (
  <div className="d-flex justify-content-between gap-3 py-2 border-bottom border-light">
    <span className="text-muted text-nowrap">{label}</span>
    <span className={`text-end text-break ${mono ? 'font-monospace fs-13' : 'fw-medium'}`}>{children}</span>
  </div>
);

/** Shows metadata values like { channel: "bank_transfer" } as "Channel: Bank transfer". */
const MetadataRows = ({ metadata }) =>
  Object.entries(metadata ?? {}).map(([key, value]) => (
    <Detail key={key} label={humanize(key)}>
      {typeof value === 'object' ? JSON.stringify(value) : humanize(String(value))}
    </Detail>
  ));

const JournalBody = ({ reference }) => {
  const { data: journal, loading, error } = useApiRequest(() => getFiatJournal(reference), reference, {
    errorMessage: 'Could not load this journal.',
  });

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner />
      </div>
    );
  }
  if (error) return <Alert variant="danger" className="py-2">{error}</Alert>;
  if (!journal) return null;

  const currency = journal.currency_code;
  const postings = journal.postings ?? [];
  const { debit, credit, balanced } = checkBalance(postings);

  return (
    <>
      <Detail label="Type">{humanize(journal.journal_type)}</Detail>
      <Detail label="Status">
        <span className={`status-pill status-pill-${JOURNAL_STATUS_STYLE[journal.status] ?? 'neutral'}`}>{humanize(journal.status)}</span>
      </Detail>
      <Detail label="Currency">{currency}</Detail>
      <Detail label="Date">{formatDateTime(journal.created_at)}</Detail>
      <Detail label="Provider">{journal.provider_code ?? '—'}</Detail>
      <Detail label="Provider reference" mono>{journal.provider_reference ?? '—'}</Detail>
      {journal.provider_ledger_id && <Detail label="Provider ledger ID" mono>{journal.provider_ledger_id}</Detail>}
      <MetadataRows metadata={journal.metadata} />
      <Detail label="Idempotency key" mono>{journal.idempotency_key ?? '—'}</Detail>

      <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
        <h6 className="mb-0">Postings</h6>
        {postings.length > 0 &&
          (balanced ? (
            <span className="status-pill status-pill-success">Balanced</span>
          ) : (
            <span className="status-pill status-pill-warning" title="Total debits and credits are not equal">
              Not balanced
            </span>
          ))}
      </div>

      {postings.length === 0 ? (
        <p className="text-muted fs-13">No postings were returned for this journal.</p>
      ) : (
        <div className="table-responsive">
          <Table size="sm" className="data-table fs-13">
            <thead>
              <tr>
                <th>Account</th>
                <th>Direction</th>
                <th className="text-end">Amount</th>
                <th className="text-end">Balance after</th>
              </tr>
            </thead>
            <tbody>
              {postings.map((posting) => (
                <tr key={posting.id}>
                  <td>{describeLedgerAccount(posting.ledger_account, posting.ledger_account_id)}</td>
                  <td>
                    <DirectionPill direction={posting.direction} />
                  </td>
                  <td className="text-end text-nowrap">{formatMinorAmount(posting.amount_minor, currency)}</td>
                  <td className="text-end text-nowrap">{formatMinorAmount(posting.balance_after_minor, currency)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {!balanced && (
        <p className="text-muted fs-13 mb-0">
          Debits {formatMinorAmount(debit, currency)} · Credits {formatMinorAmount(credit, currency)}
        </p>
      )}
    </>
  );
};

const JournalDetails = ({ reference, onClose }) => {
  if (!reference) return null;

  return (
    <Offcanvas show onHide={onClose} placement="end" style={{ width: 480 }}>
      <Offcanvas.Header closeButton>
        <Offcanvas.Title as="h5">
          Journal
          <div className="fs-13 text-muted fw-normal font-monospace mt-1">{reference}</div>
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {/* key: load fresh when another journal is opened */}
        <JournalBody key={reference} reference={reference} />
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default JournalDetails;