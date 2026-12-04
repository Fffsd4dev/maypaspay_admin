/**
 * Crypto ledger endpoints (read-only).
 * Lists come back in Laravel's paginator shape; use fromLaravelPage() in utils/pagination.js.
 * Amounts are decimal strings with up to 18 decimal places, e.g. "25.000000000000000000".
 */
import { api } from './client';

/**
 * Ledger accounts. params: user_id, provider_name, provider_user_id, owner_type, asset_code,
 * network, account_type, per_page, page
 */
export async function listCryptoAccounts(params) {
  const { data } = await api.get('/admin/crypto/accounts', { params });
  return data.data; // the paginator
}

/** One user's postings. params: asset_code, network, account_type, provider_name, direction, per_page, page */
export async function getCryptoUserLedger(userId, params) {
  const { data } = await api.get(`/admin/crypto/users/${encodeURIComponent(userId)}/ledger`, { params });
  return data.data; // { user_id, user, postings: paginator }
}

/**
 * Every posting over time. params: from, to (ISO), user_id, provider_name, ledger_account_id, asset_code,
 * network, direction, journal_type, reference, tx_hash, order, per_page, page
 */
export async function getCryptoTimeline(params) {
  const { data } = await api.get('/admin/crypto/timeline', { params });
  return data.data; // the paginator
}

/** One journal with its postings. */
export async function getCryptoJournal(reference) {
  const { data } = await api.get(`/admin/crypto/journals/${encodeURIComponent(reference)}`);
  return data.data;
}