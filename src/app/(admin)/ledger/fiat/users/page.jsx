/**
 * One user's fiat ledger: who they are, then their postings.
 * Route: /ledger/fiat/users/:userId
 */
import { useState } from 'react';
import { Alert, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { getFiatUserLedger } from '@/api/fiatLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { getInitials, humanize } from '@/utils/format';
import { fromLaravelPage } from '@/utils/pagination';
import FilterField from '../components/FilterField';
import JournalDetails from '../components/JournalDetails';
import PostingsTable from '../components/PostingsTable';
import { ACCOUNT_TYPE_SUGGESTIONS, BASE_PATH, DIRECTION_OPTIONS, PER_PAGE } from '../ledgerConfig';

// Keys match the API's query parameters.
const EMPTY_FILTERS = { wallet_id: '', currency_code: '', account_type: '', direction: '' };

const COMPLIANCE_STYLE = { approved: 'success', pending: 'warning', rejected: 'danger' };

/** Name, contact details and status of the user whose ledger this is. */
const UserHeader = ({ user, userId }) => (
  <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
    <span className="initials-avatar" style={{ width: 44, height: 44 }}>
      {getInitials(user?.full_name ?? '')}
    </span>
    <div className="me-auto">
      <h5 className="mb-1">{user?.full_name ?? `User #${userId}`}</h5>
      <div className="text-muted fs-13">
        {[user?.email, user?.main_phone, `User #${userId}`].filter(Boolean).join(' · ')}
      </div>
    </div>
    {user && (
      <div className="d-flex gap-2">
        <span className={`status-pill status-pill-${COMPLIANCE_STYLE[user.compliance_status] ?? 'neutral'}`}>
          Compliance: {humanize(user.compliance_status)}
        </span>
        <span className={`status-pill status-pill-${user.is_active ? 'success' : 'neutral'}`}>{user.is_active ? 'Active' : 'Inactive'}</span>
      </div>
    )}
  </div>
);

const FiatUserLedgerPage = () => {
  const { userId } = useParams();
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const [openReference, setOpenReference] = useState(null);
  const debounced = useDebounce(filters);

  const params = { ...debounced, page, per_page: PER_PAGE };
  Object.keys(params).forEach((key) => params[key] === '' && delete params[key]);

  const { data, loading, error } = useApiRequest(() => getFiatUserLedger(userId, params), `${userId}|${JSON.stringify(params)}`, {
    errorMessage: "Could not load this user's ledger.",
  });
  const postings = data?.postings?.data ?? [];

  const field = (key) => ({ id: `user-ledger-${key}`, value: filters[key], onChange: (value) => setFilters({ [key]: value }) });

  return (
    <>
      <PageTitle title="User ledger" subTitle="Fiat ledger" />

      <Card>
        <CardBody>
          <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
            <Link to={`${BASE_PATH}/accounts`} className="fs-13">
              <IconifyIcon icon="tabler:arrow-left" /> Back to accounts
            </Link>
            <Link to={`${BASE_PATH}?user_id=${userId}`} className="fs-13">
              See in timeline <IconifyIcon icon="tabler:arrow-right" />
            </Link>
          </div>

          <UserHeader user={data?.user} userId={userId} />

          <Row className="g-2 align-items-end mb-3">
            <Col sm={6} lg={4}>
              <FilterField label="Wallet ID" placeholder="WALLET-NGN-000072" className="font-monospace" {...field('wallet_id')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Currency" placeholder="NGN" maxLength={3} {...field('currency_code')} />
            </Col>
            <Col sm={6} lg={3}>
              <FilterField label="Account type" placeholder="Any" suggestions={ACCOUNT_TYPE_SUGGESTIONS} {...field('account_type')} />
            </Col>
            <Col sm={6} lg={3}>
              <FilterField label="Direction" options={DIRECTION_OPTIONS} {...field('direction')} />
            </Col>
          </Row>
          {Object.values(filters).some(Boolean) && (
            <button type="button" className="btn btn-link btn-sm px-0 mb-2" onClick={resetFilters}>
              <IconifyIcon icon="tabler:x" /> Clear all filters
            </button>
          )}

          {error && <Alert variant="danger" className="py-2">{error}</Alert>}

          {loading ? (
            <div className="text-center py-5">
              <Spinner />
            </div>
          ) : postings.length === 0 ? (
            !error && <p className="text-center text-muted py-5 mb-0">No postings match these filters.</p>
          ) : (
            <PostingsTable postings={postings} onOpenJournal={setOpenReference} showAccount={false} />
          )}

          {!loading && <TablePagination meta={fromLaravelPage(data?.postings)} onPageChange={setPage} />}
        </CardBody>
      </Card>

      <JournalDetails reference={openReference} onClose={() => setOpenReference(null)} />
    </>
  );
};

export default FiatUserLedgerPage;