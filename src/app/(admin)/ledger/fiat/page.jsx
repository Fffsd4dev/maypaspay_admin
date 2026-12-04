/**
 * Fiat ledger timeline: every posting across all accounts, newest first.
 * Route: /ledger/fiat (filters live in the address bar, e.g. ?direction=credit)
 */
import { useState } from 'react';
import { Alert, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { getFiatTimeline } from '@/api/fiatLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { resolveDateRange } from '@/utils/datePeriods';
import { formatMinorAmount, formatNumber } from '@/utils/format';
import { fromLaravelPage } from '@/utils/pagination';
import JournalDetails from './components/JournalDetails';
import LedgerTabs from './components/LedgerTabs';
import PostingsTable from './components/PostingsTable';
import TimelineFilters from './components/TimelineFilters';
import { PER_PAGE } from './ledgerConfig';
import { toApiEndOfDay, toApiStartOfDay } from './ledgerFormat';

// Keys match the API's query parameters, except `period`, which is turned into from/to before sending.
const EMPTY_FILTERS = {
  period: '',
  from: '',
  to: '',
  reference: '',
  direction: '',
  journal_type: '',
  user_id: '',
  wallet_id: '',
  currency_code: '',
  provider_code: '',
  provider_reference: '',
  order: '',
};

/** Totals for the current filters, from the API's meta.summary. */
const SummaryCards = ({ summary }) => {
  if (!summary) return null;
  const currency = summary.currency_code;
  const cards = [
    { label: `Credits${currency ? ` (${currency})` : ''}`, value: currency ? formatMinorAmount(summary.credit_total_minor, currency) : '—', className: 'text-success' },
    { label: `Debits${currency ? ` (${currency})` : ''}`, value: currency ? formatMinorAmount(summary.debit_total_minor, currency) : '—' },
    { label: 'Postings', value: formatNumber(summary.posting_count) },
  ];

  return (
    <Row className="g-2 mb-3">
      {cards.map((card) => (
        <Col sm={4} key={card.label}>
          <div className="border rounded p-3 h-100">
            <div className="text-muted fs-13">{card.label}</div>
            <div className={`fs-4 fw-semibold ${card.className ?? ''}`}>{card.value}</div>
          </div>
        </Col>
      ))}
      {!currency && <p className="text-muted fs-13 mb-0">Filter by one currency to see credit and debit totals.</p>}
    </Row>
  );
};

const FiatTimelinePage = () => {
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const [openReference, setOpenReference] = useState(null);

  // Wait until the admin stops typing before loading.
  const debounced = useDebounce(filters);
  const { period, ...apiFilters } = debounced; // eslint-disable-line no-unused-vars
  const range = resolveDateRange(debounced); // the period's dates, or the custom ones
  const rangeInvalid = Boolean(range.from && range.to && range.from > range.to);

  const params = { ...apiFilters, from: toApiStartOfDay(range.from), to: toApiEndOfDay(range.to), page, per_page: PER_PAGE };

  const { data, loading, error } = useApiRequest(() => getFiatTimeline(params), JSON.stringify(params), {
    enabled: !rangeInvalid,
    errorMessage: 'Could not load the ledger timeline.',
  });
  const postings = data?.page?.data ?? [];

  return (
    <>
      <PageTitle title="Fiat ledger" subTitle="Ledger" />

      <Card>
        <CardBody>
          <LedgerTabs />
          <p className="text-muted fs-13">Every posting across all fiat accounts. Click a row to see its journal.</p>

          <TimelineFilters filters={filters} onChange={setFilters} onReset={resetFilters} />

          {rangeInvalid && <Alert variant="warning" className="py-2">The "From" date is after the "To" date.</Alert>}
          {error && !rangeInvalid && <Alert variant="danger" className="py-2">{error}</Alert>}

          {!rangeInvalid &&
            (loading ? (
              <div className="text-center py-5">
                <Spinner />
              </div>
            ) : (
              <>
                <SummaryCards summary={data?.summary} />
                {postings.length === 0 ? (
                  !error && <p className="text-center text-muted py-5 mb-0">No postings match these filters.</p>
                ) : (
                  <PostingsTable postings={postings} onOpenJournal={setOpenReference} />
                )}
                <TablePagination meta={fromLaravelPage(data?.page)} onPageChange={setPage} />
              </>
            ))}
        </CardBody>
      </Card>

      <JournalDetails reference={openReference} onClose={() => setOpenReference(null)} />
    </>
  );
};

export default FiatTimelinePage;