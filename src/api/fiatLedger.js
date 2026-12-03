/**
 * Fiat ledger endpoints (read-only).
 * Lists come back in Laravel's paginator shape; use fromLaravelPage() in utils/pagination.js.
 * All money values are in minor units (kobo for NGN).
 */
import { api } from './client';

/** Ledger accounts. params: user_id, wallet_id, owner_type, currency_code, account_type, per_page, page */
export async function listFiatAccounts(params) {
  const { data } = await api.get('/admin/fiat/admin-accounts', { params });
  return data.data; // the paginator
}

/** One user's postings. params: currency_code, wallet_id, account_type, direction, per_page, page */
export async function getFiatUserLedger(userId, params) {
  const { data } = await api.get(`/admin/fiat/users/${encodeURIComponent(userId)}/ledger`, { params });
  return data.data; // { user_id, user, postings: paginator }
}

/**
 * Every posting over time. params: from, to (ISO), user_id, wallet_id, currency_code, direction,
 * journal_type, reference, provider_code, provider_reference, order, per_page, page
 */
export async function getFiatTimeline(params) {
  const { data } = await api.get('/admin/fiat/timeline', { params });
  return { page: data.data, summary: data.meta?.summary ?? null };
}

/** One journal with its postings. */
export async function getFiatJournal(reference) {
  const { data } = await api.get(`/admin/fiat/journals/${encodeURIComponent(reference)}`, { params: { include: 'postings' } });
  return data.data;
}