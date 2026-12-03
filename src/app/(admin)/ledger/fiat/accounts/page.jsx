/**
 * Fiat ledger accounts and their balances.
 * Route: /ledger/fiat/accounts
 */
import { Alert, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { listFiatAccounts } from '@/api/fiatLedger';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { fromLaravelPage } from '@/utils/pagination';
import AccountsTable from '../components/AccountsTable';
import FilterField from '../components/FilterField';
import LedgerTabs from '../components/LedgerTabs';
import { ACCOUNT_TYPE_SUGGESTIONS, OWNER_TYPE_SUGGESTIONS, PER_PAGE } from '../ledgerConfig';

// Keys match the API's query parameters.
const EMPTY_FILTERS = { user_id: '', wallet_id: '', currency_code: '', account_type: '', owner_type: '' };

const FiatAccountsPage = () => {
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const debounced = useDebounce(filters);

  const params = { ...debounced, page, per_page: PER_PAGE };
  Object.keys(params).forEach((key) => params[key] === '' && delete params[key]);

  const { data, loading, error } = useApiRequest(() => listFiatAccounts(params), JSON.stringify(params), {
    errorMessage: 'Could not load ledger accounts.',
  });
  const accounts = data?.data ?? [];

  const field = (key) => ({ id: `accounts-${key}`, value: filters[key], onChange: (value) => setFilters({ [key]: value }) });

  return (
    <>
      <PageTitle title="Fiat ledger" subTitle="Ledger" />

      <Card>
        <CardBody>
          <LedgerTabs />
          <p className="text-muted fs-13">Ledger accounts and their current balances.</p>

          <Row className="g-2 align-items-end mb-3">
            <Col sm={6} lg={2}>
              <FilterField label="User ID" type="number" min="1" {...field('user_id')} />
            </Col>
            <Col sm={6} lg={3}>
              <FilterField label="Wallet ID" placeholder="WALLET-NGN-000072" className="font-monospace" {...field('wallet_id')} />
            </Col>
            <Col sm={4} lg={2}>
              <FilterField label="Currency" placeholder="NGN" maxLength={3} {...field('currency_code')} />
            </Col>
            <Col sm={4} lg={2}>
              <FilterField label="Account type" placeholder="Any" suggestions={ACCOUNT_TYPE_SUGGESTIONS} {...field('account_type')} />
            </Col>
            <Col sm={4} lg={3}>
              <FilterField label="Owner type" placeholder="Any" suggestions={OWNER_TYPE_SUGGESTIONS} {...field('owner_type')} />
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

export default FiatAccountsPage;