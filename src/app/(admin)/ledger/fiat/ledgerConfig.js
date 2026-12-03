/**
 * Settings for the fiat ledger pages, in one place.
 */

// The permission needed to see the fiat ledger. Change it here if the API uses a different name.
export const FIAT_LEDGER_PERMISSION = 'ledger.view';

export const BASE_PATH = '/ledger/fiat';
export const userLedgerPath = (userId) => `${BASE_PATH}/users/${userId}`;

export const PER_PAGE = 50;

export const DIRECTION_OPTIONS = [
  { value: 'credit', label: 'Credit' },
  { value: 'debit', label: 'Debit' },
];

// Known values, shown as suggestions in the filters (admins can still type any value).
// Add to these lists as the API adds new types.
export const JOURNAL_TYPE_SUGGESTIONS = ['wallet_funding', 'withdrawal', 'transfer', 'fee', 'reversal'];
export const ACCOUNT_TYPE_SUGGESTIONS = ['user_wallet'];
export const OWNER_TYPE_SUGGESTIONS = ['fiat_account'];
export const PROVIDER_SUGGESTIONS = ['fincra'];