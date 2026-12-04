/**
 * Crypto ledger timeline: every posting across all crypto accounts, newest first.
 * Route: /ledger/crypto (filters live in the address bar, e.g. ?asset_code=USDT)
 */
import { useState } from 'react';
import { Alert, Card, CardBody, Spinner } from 'react-bootstrap';
import { getCryptoTimeline } from '@/api/cryptoLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { resolveDateRange } from '@/utils/datePeriods';
import { fromLaravelPage } from '@/utils/pagination';
import { toApiEndOfDay, toApiStartOfDay } from '../fiat/ledgerFormat';
import JournalDetails from './components/JournalDetails';
import LedgerTabs from './components/LedgerTabs';
import PostingsTable from './components/PostingsTable';
import TimelineFilters from './components/TimelineFilters';
import { PER_PAGE } from './ledgerConfig';

// Keys match the API's query parameters, except `period`, which is turned into from/to before sending.
const EMPTY_FILTERS = {
  period: '',
  from: '',
  to: '',
  reference: '',
  asset_code: '',
  direction: '',
  journal_type: '',
  user_id: '',
  ledger_account_id: '',
  network: '',
  provider_name: '',
  tx_hash: '',
  order: '',
};

const CryptoTimelinePage = () => {
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const [openReference, setOpenReference] = useState(null);

  // Wait until the admin stops typing before loading.
  const debounced = useDebounce(filters);
  const { period, ...apiFilters } = debounced; // eslint-disable-line no-unused-vars
  const range = resolveDateRange(debounced); // the period's dates, or the custom ones
  const rangeInvalid = Boolean(range.from && range.to && range.from > range.to);

  const params = { ...apiFilters, from: toApiStartOfDay(range.from), to: toApiEndOfDay(range.to), page, per_page: PER_PAGE };

  const { data, loading, error } = useApiRequest(() => getCryptoTimeline(params), JSON.stringify(params), {
    enabled: !rangeInvalid,
    errorMessage: 'Could not load the crypto ledger timeline.',
  });
  const postings = data?.data ?? [];

  return (
    <>
      <PageTitle title="Crypto ledger" subTitle="Ledger" />

      <Card>
        <CardBody>
          <LedgerTabs />
          <p className="text-muted fs-13">Every posting across all crypto accounts. Click a row to see its journal.</p>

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
                {postings.length === 0 ? (
                  !error && <p className="text-center text-muted py-5 mb-0">No postings match these filters.</p>
                ) : (
                  <PostingsTable postings={postings} onOpenJournal={setOpenReference} />
                )}
                <TablePagination meta={fromLaravelPage(data)} onPageChange={setPage} />
              </>
            ))}
        </CardBody>
      </Card>

      <JournalDetails reference={openReference} onClose={() => setOpenReference(null)} />
    </>
  );
};

export default CryptoTimelinePage;