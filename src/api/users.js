/**
 * Customer (app user) endpoints. All need the `settings.admin.users` permission,
 * and every change is written to the audit log by the backend.
 * `uuid` is the customer's uuid. These are customers, not staff (staff are in api/admins.js).
 */
import { api } from './client';

/** params: { search, is_active, compliance_status, per_page, page }. Returns { data, meta }. */
export async function listUsers(params) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

/** Saves the whole profile (PUT). Returns { message, user }. */
export async function updateUser(uuid, body) {
  const { data } = await api.put(`/admin/users/${encodeURIComponent(uuid)}`, body);
  return data;
}

/** Saves only the fields sent (PATCH), e.g. { compliance_status, reason }. Returns { message, user }. */
export async function patchUser(uuid, body) {
  const { data } = await api.patch(`/admin/users/${encodeURIComponent(uuid)}`, body);
  return data;
}

/**
 * Restricts ({ is_active: false }) or lifts the restriction ({ is_active: true }).
 * Optional: compliance_status (defaults to blocked / approved), reason.
 */
export async function restrictUser(uuid, body) {
  const { data } = await api.post(`/admin/users/${encodeURIComponent(uuid)}/restrict`, body);
  return data;
}

/** { password, password_confirmation }. Signs the customer out of every device. */
export async function changeUserPassword(uuid, body) {
  const { data } = await api.post(`/admin/users/${encodeURIComponent(uuid)}/change-password`, body);
  return data;
}