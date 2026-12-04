/**
 * One user's crypto ledger: who they are, then their postings.
 * Route: /ledger/crypto/users/:userId
 */
import { useState } from 'react';
import { Alert, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { getCryptoUserLedger } from '@/api/cryptoLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { fromLaravelPage } from '@/utils/pagination';
import FilterField from '../../fiat/components/FilterField';
import JournalDetails from '../components/JournalDetails';
import PostingsTable from '../components/PostingsTable';
import UserHeader from '../components/UserHeader';
import {
  ACCOUNT_TYPE_SUGGESTIONS,
  ASSET_SUGGESTIONS,
  BASE_PATH,
  DIRECTION_OPTIONS,
  NETWORK_SUGGESTIONS,
  PER_PAGE,
  PROVIDER_SUGGESTIONS,
} from '../ledgerConfig';

// Keys match the API's query parameters.
const EMPTY_FILTERS = { asset_code: '', network: '', account_type: '', provider_name: '', direction: '' };

const CryptoUserLedgerPage = () => {
  const { userId } = useParams();
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const [openReference, setOpenReference] = useState(null);
  const debounced = useDebounce(filters);

  const params = { ...debounced, page, per_page: PER_PAGE };
  Object.keys(params).forEach((key) => params[key] === '' && delete params[key]);

  const { data, loading, error } = useApiRequest(() => getCryptoUserLedger(userId, params), `${userId}|${JSON.stringify(params)}`, {
    errorMessage: "Could not load this user's crypto ledger.",
  });
  const postings = data?.postings?.data ?? [];

  const field = (key) => ({ id: `crypto-user-${key}`, value: filters[key], onChange: (value) => setFilters({ [key]: value }) });

  return (
    <>
      <PageTitle title="User crypto ledger" subTitle="Crypto ledger" />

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
            <Col sm={6} lg={2}>
              <FilterField label="Asset" placeholder="Any" suggestions={ASSET_SUGGESTIONS} {...field('asset_code')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Network" placeholder="Any" suggestions={NETWORK_SUGGESTIONS} {...field('network')} />
            </Col>
            <Col sm={6} lg={3}>
              <FilterField label="Account type" placeholder="Any" suggestions={ACCOUNT_TYPE_SUGGESTIONS} {...field('account_type')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider" placeholder="Any" suggestions={PROVIDER_SUGGESTIONS} {...field('provider_name')} />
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

export default CryptoUserLedgerPage;