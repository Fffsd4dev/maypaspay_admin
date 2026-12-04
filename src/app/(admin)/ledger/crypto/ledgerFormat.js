/**
 * Display helpers for the crypto ledger.
 *
 * Crypto amounts arrive as decimal strings with 18 decimal places ("25.000000000000000000").
 * They are never turned into JavaScript numbers, which would lose precision;
 * formatting and adding up work on the text / BigInt instead.
 */
import { humanize } from '@/utils/format';
import { EXPLORERS, MAX_DECIMALS } from './ledgerConfig';

const DECIMALS = 18;

/**
 * "1234.500000000000000000" + "USDT" -> "1,234.50 USDT".
 * Shows at least 2 and at most MAX_DECIMALS decimal places (extra places are cut, not rounded up).
 */
export const formatCryptoAmount = (value, asset = '') => {
  const text = String(value ?? '0').trim();
  const negative = text.startsWith('-');
  const [whole = '0', fraction = ''] = text.replace(/^[-+]/, '').split('.');

  const grouped = (whole.replace(/^0+(?=\d)/, '') || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const shownFraction = fraction.slice(0, MAX_DECIMALS).replace(/0+$/, '').padEnd(2, '0');

  return `${negative ? '-' : ''}${grouped}.${shownFraction}${asset ? ` ${asset}` : ''}`;
};

/** "25.5" -> 25500000000000000000n (exact, in the smallest unit), for adding amounts safely. */
const toUnits = (value) => {
  const text = String(value ?? '0').trim();
  const negative = text.startsWith('-');
  const [whole = '0', fraction = ''] = text.replace(/^[-+]/, '').split('.');
  const units = BigInt((whole || '0') + fraction.slice(0, DECIMALS).padEnd(DECIMALS, '0'));
  return negative ? -units : units;
};

/** 25500000000000000000n -> "25.500000000000000000" */
const fromUnits = (units) => {
  const negative = units < 0n;
  const digits = (negative ? -units : units).toString().padStart(DECIMALS + 1, '0');
  return `${negative ? '-' : ''}${digits.slice(0, -DECIMALS)}.${digits.slice(-DECIMALS)}`;
};

/**
 * Checks a journal's postings add up: total debits must equal total credits.
 * Returns { debit, credit, balanced } with the totals as decimal strings.
 */
export const checkBalance = (postings = []) => {
  const total = (direction) =>
    postings.filter((p) => p.direction === direction).reduce((sum, p) => sum + toUnits(p.amount), 0n);
  const debit = total('debit');
  const credit = total('credit');
  return { debit: fromUnits(debit), credit: fromUnits(credit), balanced: debit === credit };
};

/** "trc20" -> "TRC20" */
export const formatNetwork = (network) => (network ? String(network).toUpperCase() : '');

/** "USDT · TRC20" */
export const describeAsset = (asset, network) => [asset, formatNetwork(network)].filter(Boolean).join(' · ');

/** "User wallet · #81", or "Account #81" when the account type isn't known. */
export const describeLedgerAccount = (account, id) =>
  account?.account_type ? `${humanize(account.account_type)} · #${account.id ?? id}` : `Account #${id}`;

/** Block explorer link for a transaction, or null when the network isn't known. */
export const explorerUrl = (network, txHash) => {
  const base = EXPLORERS[String(network ?? '').toLowerCase()];
  return base && txHash ? `${base}${encodeURIComponent(txHash)}` : null;
};