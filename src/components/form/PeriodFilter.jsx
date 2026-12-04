/**
 * Period dropdown + From/To dates, for list filters.
 *
 * Expects filters with `period`, `from` and `to` keys. Picking a period fills in the dates;
 * editing a date switches to "Custom dates".
 */
import { Col, Form } from 'react-bootstrap';
import { PERIOD_GROUPS, resolveDateRange } from '@/utils/datePeriods';

const PeriodFilter = ({ idPrefix, filters, onChange, colProps = { sm: 4, lg: 2 } }) => {
  const { from, to } = resolveDateRange(filters);
  const selected = filters.period || (filters.from || filters.to ? 'custom' : '');

  const choosePeriod = (period) => onChange({ period: period === 'custom' ? '' : period, from: period === 'custom' ? from : '', to: period === 'custom' ? to : '' });
  // Editing a date keeps the other date as shown and switches to custom dates.
  const changeDate = (changes) => onChange({ period: '', from, to, ...changes });

  return (
    <>
      <Col {...colProps}>
        <Form.Label className="fs-13 text-muted mb-1" htmlFor={`${idPrefix}-period`}>
          Period
        </Form.Label>
        <Form.Select id={`${idPrefix}-period`} value={selected} onChange={(e) => choosePeriod(e.target.value)}>
          <option value="">All time</option>
          {PERIOD_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="custom">Custom dates</option>
        </Form.Select>
      </Col>
      <Col {...colProps}>
        <Form.Label className="fs-13 text-muted mb-1" htmlFor={`${idPrefix}-from`}>
          From
        </Form.Label>
        <Form.Control id={`${idPrefix}-from`} type="date" value={from} max={to || undefined} onChange={(e) => changeDate({ from: e.target.value })} />
      </Col>
      <Col {...colProps}>
        <Form.Label className="fs-13 text-muted mb-1" htmlFor={`${idPrefix}-to`}>
          To
        </Form.Label>
        <Form.Control id={`${idPrefix}-to`} type="date" value={to} min={from || undefined} onChange={(e) => changeDate({ to: e.target.value })} />
      </Col>
    </>
  );
};

export default PeriodFilter;