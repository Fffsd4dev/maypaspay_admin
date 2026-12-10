import { Form } from 'react-bootstrap';
import { REASON_MAX } from '../userRules';

/** The "Reason" box used by every change in this module. The reason is saved in the audit log. */
const ReasonField = ({ id, value, onChange, error, placeholder = 'This is saved in the audit log' }) => (
  <Form.Group controlId={id}>
    <Form.Label>Reason</Form.Label>
    <Form.Control
      as="textarea"
      rows={2}
      value={value}
      maxLength={REASON_MAX}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      isInvalid={Boolean(error)}
    />
    <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
  </Form.Group>
);

export default ReasonField;