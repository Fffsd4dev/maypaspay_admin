/**
 * Edit a customer's profile. Saves the whole profile with PUT /admin/users/:uuid.
 * Compliance status and access have their own actions, so they aren't changed here.
 */
import { useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { updateUser } from '@/api/users';
import { getErrorMessage, getFieldErrors } from '@/api/client';
import { checkReason, fullName } from '../userRules';
import ReasonField from './ReasonField';

const FIELDS = ['first_name', 'middle_name', 'last_name', 'email', 'main_phone', 'alternative_phone', 'nationality', 'date_of_birth'];
const OPTIONAL = ['middle_name', 'alternative_phone']; // can be left empty

const today = () => new Date().toISOString().slice(0, 10);

/** Checks the form before sending. Returns { field: message } for anything wrong. */
const validate = (values, reason) => {
  const errors = {};
  ['first_name', 'last_name', 'email', 'main_phone', 'nationality', 'date_of_birth'].forEach((field) => {
    if (!values[field].trim()) errors[field] = 'This is required.';
  });
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  ['main_phone', 'alternative_phone'].forEach((field) => {
    if (values[field].trim().length > 20) errors[field] = 'Use 20 characters or fewer.';
  });
  if (values.nationality && !/^[A-Za-z]{2}$/.test(values.nationality.trim())) errors.nationality = 'Use a 2-letter country code, e.g. NG.';
  if (values.date_of_birth && values.date_of_birth > today()) errors.date_of_birth = 'Date of birth cannot be in the future.';
  const reasonError = checkReason(reason);
  if (reasonError) errors.reason = reasonError;
  return errors;
};

const EditProfileModal = ({ user, onClose, onDone }) => {
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((field) => [field, user[field] ?? ''])));
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Typing in a field clears its error.
  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };
  const changed = FIELDS.some((field) => (values[field] ?? '') !== (user[field] ?? ''));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problems = validate(values, reason);
    setErrors(problems);
    if (Object.keys(problems).length) return;

    // Trim everything; empty optional fields are sent as null so they're cleared.
    const body = Object.fromEntries(
      FIELDS.map((field) => {
        const value = values[field].trim();
        return [field, value === '' && OPTIONAL.includes(field) ? null : value];
      }),
    );
    body.nationality = body.nationality.toUpperCase();
    body.reason = reason.trim();

    setLoading(true);
    try {
      const response = await updateUser(user.uuid, body);
      onDone(response.user, 'Profile updated.');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { general: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, props = {}) => (
    <Form.Group controlId={`edit-${name}`}>
      <Form.Label>
        {label} {OPTIONAL.includes(name) && <span className="text-muted">(optional)</span>}
      </Form.Label>
      <Form.Control value={values[name]} onChange={set(name)} isInvalid={Boolean(errors[name])} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Modal show onHide={() => !loading && onClose()} centered size="lg">
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Edit profile — {fullName(user)}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errors.general && <Alert variant="danger" className="py-2">{errors.general}</Alert>}
          <Row className="g-3">
            <Col md={4}>{field('first_name', 'First name', { autoFocus: true })}</Col>
            <Col md={4}>{field('middle_name', 'Middle name')}</Col>
            <Col md={4}>{field('last_name', 'Last name')}</Col>
            <Col md={6}>{field('email', 'Email', { type: 'email', autoComplete: 'off' })}</Col>
            <Col md={6}>{field('nationality', 'Nationality', { maxLength: 2, placeholder: 'NG', style: { textTransform: 'uppercase' } })}</Col>
            <Col md={6}>{field('main_phone', 'Main phone', { type: 'tel', maxLength: 20 })}</Col>
            <Col md={6}>{field('alternative_phone', 'Alternative phone', { type: 'tel', maxLength: 20 })}</Col>
            <Col md={6}>{field('date_of_birth', 'Date of birth', { type: 'date', max: today() })}</Col>
            <Col xs={12}>
              <ReasonField id="edit-reason" value={reason} onChange={setReason} error={errors.reason} placeholder="e.g. Name corrected after ID check" />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <Button type="submit" variant="primary" disabled={loading || !changed}>
            {loading ? <Spinner size="sm" /> : 'Save changes'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditProfileModal;