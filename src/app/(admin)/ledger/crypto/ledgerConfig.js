/**
 * Settings for the crypto ledger pages, in one place.
 */

// The permission needed to see the crypto ledger. Change it here if the API uses a different name.
export const CRYPTO_LEDGER_PERMISSION = 'ledger.view';

export const BASE_PATH = '/ledger/crypto';
export const userLedgerPath = (userId) => `${BASE_PATH}/users/${userId}`;

export const PER_PAGE = 50;

// Most decimal places to show for an amount (the API sends up to 18).
export const MAX_DECIMALS = 8;

export const DIRECTION_OPTIONS = [
  { value: 'credit', label: 'Credit' },
  { value: 'debit', label: 'Debit' },
];

// Known values, shown as suggestions in the filters (admins can still type any value).
// Add to these lists as the API adds new ones.
export const ASSET_SUGGESTIONS = ['USDT', 'USDC', 'BTC', 'ETH'];
export const NETWORK_SUGGESTIONS = ['trc20', 'erc20', 'bep20'];
export const JOURNAL_TYPE_SUGGESTIONS = ['deposit', 'withdrawal', 'transfer', 'fee', 'reversal'];
export const ACCOUNT_TYPE_SUGGESTIONS = ['user_wallet', 'provider_clearing'];
export const OWNER_TYPE_SUGGESTIONS = ['crypto_account', 'system'];
export const PROVIDER_SUGGESTIONS = ['quidax'];

// Block explorer links for transaction hashes, by network. Add networks as needed.
export const EXPLORERS = {
  trc20: 'https://tronscan.org/#/transaction/',
  erc20: 'https://etherscan.io/tx/',
  bep20: 'https://bscscan.com/tx/',
};