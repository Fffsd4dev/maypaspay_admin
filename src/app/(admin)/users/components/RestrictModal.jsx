/**
 * Restrict a customer's account, or lift the restriction, with POST /admin/users/:uuid/restrict.
 * Restricting signs them out of every device. If no status is picked, the API sets
 * compliance to "blocked" when restricting and "approved" when lifting.
 */
import { useState } from 'react';
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap';
import { restrictUser } from '@/api/users';
import { getErrorMessage, getFieldErrors } from '@/api/client';
import { COMPLIANCE_OPTIONS, checkReason, fullName } from '../userRules';
import ReasonField from './ReasonField';

const RestrictModal = ({ user, lift, onClose, onDone }) => {
  const [status, setStatus] = useState(''); // '' = let the API choose the default
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const name = fullName(user);
  const defaultStatus = lift ? 'Approved' : 'Blocked';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const reasonError = checkReason(reason);
    setErrors(reasonError ? { reason: reasonError } : {});
    if (reasonError) return;

    const body = { is_active: Boolean(lift), reason: reason.trim() };
    if (status) body.compliance_status = status;

    setLoading(true);
    try {
      const response = await restrictUser(user.uuid, body);
      onDone(
        { ...response.user, is_active: Boolean(lift) },
        lift ? 'Restriction lifted. They can sign in again.' : 'Account restricted. They have been signed out.',
      );
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      setErrors(Object.keys(fieldErrors).length ? { reason: fieldErrors.reason, general: fieldErrors.compliance_status || fieldErrors.is_active } : { general: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show onHide={() => !loading && onClose()} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{lift ? `Lift restriction on ${name}?` : `Restrict ${name}?`}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errors.general && <Alert variant="danger" className="py-2">{errors.general}</Alert>}
          <p className="mb-3">
            {lift
              ? 'They will be able to sign in and use their account again. They are not signed in automatically.'
              : "They'll be signed out of every device straight away and can't use their account until the restriction is lifted."}
          </p>
          <Form.Group controlId="restrict-status" className="mb-3">
            <Form.Label>Compliance status</Form.Label>
            <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{defaultStatus} (default)</option>
              {COMPLIANCE_OPTIONS.filter((o) => o.label !== defaultStatus).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
            {lift && status === 'blocked' && (
              <Form.Text className="text-danger">A blocked customer stays signed out even with access restored.</Form.Text>
            )}
          </Form.Group>
          <ReasonField
            id="restrict-reason"
            value={reason}
            onChange={setReason}
            error={errors.reason}
            placeholder={lift ? 'e.g. Review cleared' : 'e.g. Flagged by compliance review'}
          />
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <Button type="submit" variant={lift ? 'primary' : 'danger'} disabled={loading}>
            {loading ? <Spinner size="sm" /> : lift ? 'Lift restriction' : 'Restrict account'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default RestrictModal;