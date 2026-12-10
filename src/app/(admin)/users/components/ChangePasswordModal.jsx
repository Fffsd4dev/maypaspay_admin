/**
 * Set a new password for a customer, with POST /admin/users/:uuid/change-password.
 * This signs them out of every device. The password is never shown again.
 */
import { useState } from 'react';
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap';
import { changeUserPassword } from '@/api/users';
import { getErrorMessage, getFieldErrors } from '@/api/client';
import PasswordInput from '@/components/form/PasswordInput';
import { MIN_PASSWORD_LENGTH, fullName } from '../userRules';

const ChangePasswordModal = ({ user, onClose, onDone }) => {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const tooShort = password !== '' && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirmation !== '' && password !== confirmation;
  const canSubmit = password.length >= MIN_PASSWORD_LENGTH && password === confirmation && !loading;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setErrors({});
    try {
      await changeUserPassword(user.uuid, { password, password_confirmation: confirmation });
      onDone(null, 'Password changed. They have been signed out of every device.');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { general: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show onHide={() => !loading && onClose()} centered>
      <Form onSubmit={handleSubmit} noValidate autoComplete="off">
        <Modal.Header closeButton>
          <Modal.Title as="h5">Change password — {fullName(user)}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errors.general && <Alert variant="danger" className="py-2">{errors.general}</Alert>}
          <Alert variant="warning" className="py-2 fs-13">
            This signs the customer out of every device. Share the new password with them through a secure channel, never by
            plain email or SMS.
          </Alert>
          <Form.Group controlId="user-new-password" className="mb-3">
            <Form.Label>New password</Form.Label>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              autoFocus
              isInvalid={tooShort || Boolean(errors.password)}
              feedback={tooShort ? `Use at least ${MIN_PASSWORD_LENGTH} characters.` : errors.password}
            />
          </Form.Group>
          <Form.Group controlId="user-confirm-password">
            <Form.Label>Confirm new password</Form.Label>
            <PasswordInput
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="new-password"
              isInvalid={mismatch || Boolean(errors.password_confirmation)}
              feedback={mismatch ? 'Passwords do not match.' : errors.password_confirmation}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <Button type="submit" variant="primary" disabled={!canSubmit}>
            {loading ? <Spinner size="sm" /> : 'Change password'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ChangePasswordModal;