/**
 * Change only a customer's compliance status, with PATCH /admin/users/:uuid.
 * This does not restrict or restore access; that's the Restrict action.
 */
import { useState } from 'react';
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap';
import { patchUser } from '@/api/users';
import { getErrorMessage, getFieldErrors } from '@/api/client';
import { COMPLIANCE_OPTIONS, checkReason, complianceOption, fullName } from '../userRules';
import ReasonField from './ReasonField';

const ComplianceModal = ({ user, onClose, onDone }) => {
  const [status, setStatus] = useState(user.compliance_status ?? '');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Keep the user's current status in the list even if it's one we don't know yet.
  const options = COMPLIANCE_OPTIONS.some((o) => o.value === user.compliance_status) || !user.compliance_status
    ? COMPLIANCE_OPTIONS
    : [complianceOption(user.compliance_status), ...COMPLIANCE_OPTIONS];

  const handleSubmit = async (event) => {
    event.preventDefault();
    const reasonError = checkReason(reason);
    setErrors(reasonError ? { reason: reasonError } : {});
    if (reasonError) return;

    setLoading(true);
    try {
      const response = await patchUser(user.uuid, { compliance_status: status, reason: reason.trim() });
      onDone(response.user, 'Compliance status updated.');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      setErrors(Object.keys(fieldErrors).length ? { reason: fieldErrors.reason, general: fieldErrors.compliance_status } : { general: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show onHide={() => !loading && onClose()} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Change compliance status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errors.general && <Alert variant="danger" className="py-2">{errors.general}</Alert>}
          <p className="mb-3">
            <strong>{fullName(user)}</strong> is currently <strong>{complianceOption(user.compliance_status).label}</strong>.
          </p>
          <Form.Group controlId="compliance-status" className="mb-3">
            <Form.Label>New status</Form.Label>
            <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
            {status === 'blocked' && (
              <Form.Text className="text-danger">A blocked customer is signed out of every device straight away.</Form.Text>
            )}
          </Form.Group>
          <ReasonField id="compliance-reason" value={reason} onChange={setReason} error={errors.reason} placeholder="e.g. ID verified" />
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <Button type="submit" variant={status === 'blocked' ? 'danger' : 'primary'} disabled={loading || status === user.compliance_status}>
            {loading ? <Spinner size="sm" /> : 'Save status'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ComplianceModal;