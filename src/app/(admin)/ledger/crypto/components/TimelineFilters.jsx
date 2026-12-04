/**
 * Filters for the crypto ledger timeline. The common ones are always visible; the rest sit under "More".
 */
import { useState } from 'react';
import { Col, Collapse, Row } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import FilterField from '../../fiat/components/FilterField';
import { ASSET_SUGGESTIONS, DIRECTION_OPTIONS, JOURNAL_TYPE_SUGGESTIONS, NETWORK_SUGGESTIONS, PROVIDER_SUGGESTIONS } from '../ledgerConfig';

const MORE_FILTER_KEYS = ['user_id', 'ledger_account_id', 'network', 'provider_name', 'tx_hash', 'order'];

const ORDER_OPTIONS = [{ value: 'asc', label: 'Oldest first' }];

const TimelineFilters = ({ filters, onChange, onReset }) => {
  const [showMore, setShowMore] = useState(MORE_FILTER_KEYS.some((key) => filters[key]));
  const isFiltered = Object.values(filters).some(Boolean);

  // Props for one filter: its value and how to change it.
  const field = (key) => ({ id: `crypto-timeline-${key}`, value: filters[key], onChange: (value) => onChange({ [key]: value }) });

  return (
    <div className="mb-3">
      <Row className="g-2 align-items-end">
        <Col sm={6} lg={2}>
          <FilterField label="From" type="date" max={filters.to || undefined} {...field('from')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="To" type="date" min={filters.from || undefined} {...field('to')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="Reference" placeholder="CRY-20261130-0001" className="font-monospace" {...field('reference')} />
        </Col>
        <Col sm={6} lg={2}>
          <FilterField label="Asset" placeholder="Any" suggestions={ASSET_SUGGESTIONS} {...field('asset_code')} />
        </Col>
        <Col sm={6} lg={1}>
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
            aria-controls="crypto-timeline-more-filters"
            title="More filters"
          >
            <IconifyIcon icon="tabler:adjustments-horizontal" /> More
          </button>
        </Col>
      </Row>

      <Collapse in={showMore}>
        <div id="crypto-timeline-more-filters">
          <Row className="g-2 pt-2">
            <Col sm={6} lg={2}>
              <FilterField label="User ID" type="number" min="1" {...field('user_id')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Ledger account ID" type="number" min="1" {...field('ledger_account_id')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Network" placeholder="Any" suggestions={NETWORK_SUGGESTIONS} {...field('network')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Provider" placeholder="Any" suggestions={PROVIDER_SUGGESTIONS} {...field('provider_name')} />
            </Col>
            <Col sm={6} lg={2}>
              <FilterField label="Transaction hash" className="font-monospace" {...field('tx_hash')} />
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