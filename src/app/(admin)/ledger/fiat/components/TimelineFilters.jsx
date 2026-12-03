/**
 * Filters for the ledger timeline. The common ones are always visible; the rest sit under "More filters".
 */
import { useState } from 'react';
import { Col, Collapse, Row } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { DIRECTION_OPTIONS, JOURNAL_TYPE_SUGGESTIONS, PROVIDER_SUGGESTIONS } from '../ledgerConfig';
import FilterField from './FilterField';

const MORE_FILTER_KEYS = ['user_id', 'wallet_id', 'currency_code', 'provider_code', 'provider_reference', 'order'];

const ORDER_OPTIONS = [{ value: 'asc', label: 'Oldest first' }];

const TimelineFilters = ({ filters, onChange, onReset }) => {
  const [showMore, setShowMore] = useState(MORE_FILTER_KEYS.some((key) => filters[key]));
  const isFiltered = Object.values(filters).some(Boolean);

  // Props for one filter: its value and how to change it.
  const field = (key) => ({ id: `timeline-${key}`, value: filters[key], onChange: (value) => onChange({ [key]: value }) });

  return (
    <div className="mb-3">
      <Row className="g-2 align-items-end">
        <Col sm={6} lg={2}>
          <FilterField label="From" type="date" max={filters.to || undefined} {...field('from')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="To" type="date" min={filters.from || undefined} {...field('to')} />
        </Col>
        <Col sm={6} lg={3}>
          <FilterField label="Reference" placeholder="FIA-20261130-0001" className="font-monospace" {...field('reference')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="Direction" options={DIRECTION_OPTIONS} {...field('direction')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="Journal type" placeholder="Any" suggestions={JOURNAL_TYPE_SUGGESTIONS} {...field('journal_type')} />
        </Col>
        <Col sm={6} lg={1}>
          <button
            type="button"
            className="btn btn-outline-subtle w-100"
            onClick={() => setShowMore((v) => !v)}
            aria-expanded={showMore}
            aria-controls="timeline-more-filters"
            title="More filters"
          >
            <IconifyIcon icon="tabler:adjustments-horizontal" /> More
          </button>
        </Col>
      </Row>

      <Collapse in={showMore}>
        <div id="timeline-more-filters">
          <Row className="g-2 pt-2">
            <Col sm={6} lg={2}>
              <FilterField label="User ID" type="number" min="1" {...field('user_id')} />
            </Col>
            <Col sm={6} lg={3}>
              <FilterField label="Wallet ID" placeholder="WALLET-NGN-000072" className="font-monospace" {...field('wallet_id')} />
            </Col>
            <Col sm={6} lg={1}>
              <FilterField label="Currency" placeholder="NGN" maxLength={3} {...field('currency_code')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider" placeholder="Any" suggestions={PROVIDER_SUGGESTIONS} {...field('provider_code')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider reference" className="font-monospace" {...field('provider_reference')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Order" options={ORDER_OPTIONS} allLabel="Newest first" {...field('order')} />
            </Col>
          </Row>
        </div>
      </Collapse>

      {isFiltered && (
        <button type="button" className="btn btn-link btn-sm px-0 mt-2" onClick={onReset}>
          <IconifyIcon icon="tabler:x" /> Clear all filters
        </button>
      )}
    </div>
  );
};

export default TimelineFilters;