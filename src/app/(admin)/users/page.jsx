/**
 * Customers (people who use the app) — find them and manage their profile and access.
 * Route: /users   Needs: settings.admin.users
 * Staff accounts are a different module (Settings → Admins).
 */
import { useEffect, useState } from 'react';
import { Alert, Card, CardBody, Col, Form, Row, Spinner } from 'react-bootstrap';
import { listUsers } from '@/api/users';
import PageTitle from '@/components/PageTitle';
import TablePagination from '@/components/TablePagination';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import useApiRequest from '@/hooks/useApiRequest';
import useDebounce from '@/hooks/useDebounce';
import useUrlFilters from '@/hooks/useUrlFilters';
import { fromLaravelPage } from '@/utils/pagination';
import UsersTable from './components/UsersTable';
import { ACCESS_OPTIONS, COMPLIANCE_OPTIONS, PER_PAGE } from './userRules';

// Keys match the API's query parameters.
const EMPTY_FILTERS = { search: '', compliance_status: '', is_active: '' };

const UsersPage = () => {
  const { filters, page, setFilters, setPage, resetFilters } = useUrlFilters(EMPTY_FILTERS);
  const [reloadCount, setReloadCount] = useState(0);
  const debounced = useDebounce(filters);

  const params = { ...debounced, page, per_page: PER_PAGE };
  Object.keys(params).forEach((key) => params[key] === '' && delete params[key]);

  const { data, loading, error } = useApiRequest(() => listUsers(params), `${JSON.stringify(params)}|${reloadCount}`, {
    errorMessage: 'Could not load users.',
  });

  // Rows are kept here so a change can update one row straight away, without reloading the list.
  const [users, setUsers] = useState([]);
  useEffect(() => setUsers(data?.data ?? []), [data]);

  const handleUpdated = (uuid, updated) => {
    if (!updated) return; // e.g. a password change: nothing on the row changes
    // A change may move the user out of the current filter, so reload when filtered by status.
    if (filters.compliance_status || filters.is_active) {
      setReloadCount((n) => n + 1);
      return;
    }
    setUsers((rows) => rows.map((row) => (row.uuid === uuid ? { ...row, ...updated } : row)));
  };

  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <>
      <PageTitle title="Users" subTitle="Customers" />

      <Card>
        <CardBody>
          <p className="text-muted fs-13">People who use the MaypasPay app. Use the ⋯ menu on a row to edit, restrict or reset a password.</p>

          <Row className="g-2 align-items-end mb-3">
            <Col md={6}>
              <div className="search-box">
                <IconifyIcon icon="tabler:search" className="search-icon" />
                <Form.Control
                  type="search"
                  placeholder="Search name, email, phone or UUID"
                  value={filters.search}
                  onChange={(e) => setFilters({ search: e.target.value })}
                  aria-label="Search users"
                />
              </div>
            </Col>
            <Col sm={6} md={3}>
              <Form.Select value={filters.compliance_status} onChange={(e) => setFilters({ compliance_status: e.target.value })} aria-label="Compliance status">
                <option value="">All compliance statuses</option>
                {COMPLIANCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col sm={6} md={3}>
              <Form.Select value={filters.is_active} onChange={(e) => setFilters({ is_active: e.target.value })} aria-label="Access">
                <option value="">All accounts</option>
                {ACCESS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </Col>
          </Row>
          {isFiltered && (
            <button type="button" className="btn btn-link btn-sm px-0 mb-2" onClick={resetFilters}>
              <IconifyIcon icon="tabler:x" /> Clear all filters
            </button>
          )}

          {error && <Alert variant="danger" className="py-2">{error}</Alert>}

          {loading ? (
            <div className="text-center py-5">
              <Spinner />
            </div>
          ) : users.length === 0 ? (
            !error && <p className="text-center text-muted py-5 mb-0">{isFiltered ? 'No users match these filters.' : 'No users yet.'}</p>
          ) : (
            <UsersTable users={users} onUpdated={handleUpdated} />
          )}

          {!loading && <TablePagination meta={fromLaravelPage(data?.meta)} onPageChange={setPage} />}
        </CardBody>
      </Card>
    </>
  );
};

export default UsersPage;