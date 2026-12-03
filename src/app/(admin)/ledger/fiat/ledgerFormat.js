/**
 * Small display helpers shared by the fiat ledger pages.
 */
import { humanize } from '@/utils/format';

/** Journal status -> status-pill colour. */
export const JOURNAL_STATUS_STYLE = {
  posted: 'success',
  pending: 'warning',
  failed: 'danger',
  reversed: 'neutral',
};

/** The currency of a posting (it's on the posting, or on its journal). */
export const postingCurrency = (posting) => posting.currency_code ?? posting.journal?.currency_code ?? 'NGN';

/** "User wallet · #501", or "Account #501" when the account type isn't known. */
export const describeLedgerAccount = (account, id) =>
  account?.account_type ? `${humanize(account.account_type)} · #${account.id ?? id}` : `Account #${id}`;

/** A date picked in the filters (YYYY-MM-DD, local time) -> the ISO timestamp the API expects. */
export const toApiStartOfDay = (date) => (date ? new Date(`${date}T00:00:00`).toISOString() : '');
export const toApiEndOfDay = (date) => (date ? new Date(`${date}T23:59:59`).toISOString() : '');

/**
 * Checks a journal's postings add up: total debits must equal total credits.
 * Returns { debit, credit, balanced }.
 */
export const checkBalance = (postings = []) => {
  const total = (direction) =>
    postings.filter((p) => p.direction === direction).reduce((sum, p) => sum + Number(p.amount_minor ?? 0), 0);
  const debit = total('debit');
  const credit = total('credit');
  return { debit, credit, balanced: debit === credit };
};