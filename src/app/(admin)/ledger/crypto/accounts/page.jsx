/**
 * Crypto ledger accounts and their balances.
 * Route: /ledger/crypto/accounts
 */
import { Alert, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { listCryptoAccounts } from '@/api/cryptoLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { fromLaravelPage } from '@/utils/pagination';
import FilterField from '../../fiat/components/FilterField';
import AccountsTable from '../components/AccountsTable';
import LedgerTabs from '../components/LedgerTabs';
import {
  ACCOUNT_TYPE_SUGGESTIONS,
  ASSET_SUGGESTIONS,
  NETWORK_SUGGESTIONS,
  OWNER_TYPE_SUGGESTIONS,
  PER_PAGE,
  PROVIDER_SUGGESTIONS,
} from '../ledgerConfig';

// Keys match the API's query parameters.
const EMPTY_FILTERS = {
  user_id: '',
  asset_code: '',
  network: '',
  provider_name: '',
  provider_user_id: '',
  account_type: '',
  owner_type: '',
};

const CryptoAccountsPage = () => {
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const debounced = useDebounce(filters);

  const params = { ...debounced, page, per_page: PER_PAGE };
  Object.keys(params).forEach((key) => params[key] === '' && delete params[key]);

  const { data, loading, error } = useApiRequest(() => listCryptoAccounts(params), JSON.stringify(params), {
    errorMessage: 'Could not load crypto ledger accounts.',
  });
  const accounts = data?.data ?? [];

  const field = (key) => ({ id: `crypto-accounts-${key}`, value: filters[key], onChange: (value) => setFilters({ [key]: value }) });

  return (
    <>
      <PageTitle title="Crypto ledger" subTitle="Ledger" />

      <Card>
        <CardBody>
          <LedgerTabs />
          <p className="text-muted fs-13">Crypto ledger accounts and their current balances.</p>

          <Row className="g-2 align-items-end mb-3">
            <Col sm={6} lg={2}>
              <FilterField label="User ID" type="number" min="1" {...field('user_id')} />
            </Col>
            <Col sm={6} lg={1}>
              <FilterField label="Asset" placeholder="Any" suggestions={ASSET_SUGGESTIONS} {...field('asset_code')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Network" placeholder="Any" suggestions={NETWORK_SUGGESTIONS} {...field('network')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider" placeholder="Any" suggestions={PROVIDER_SUGGESTIONS} {...field('provider_name')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider user ID" className="font-monospace" {...field('provider_user_id')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Account type" placeholder="Any" suggestions={ACCOUNT_TYPE_SUGGESTIONS} {...field('account_type')} />
            </Col>
            <Col sm={6} lg={1}>
              <FilterField label="Owner" placeholder="Any" suggestions={OWNER_TYPE_SUGGESTIONS} {...field('owner_type')} />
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
          ) : accounts.length === 0 ? (
            !error && <p className="text-center text-muted py-5 mb-0">No accounts match these filters.</p>
          ) : (
            <AccountsTable accounts={accounts} />
          )}

          {!loading && <TablePagination meta={fromLaravelPage(data)} onPageChange={setPage} />}
        </CardBody>
      </Card>
    </>
  );
};

export default CryptoAccountsPage;