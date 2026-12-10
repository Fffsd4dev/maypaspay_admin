/**
 * Sidebar (vertical) and top bar (horizontal) menus.
 * Add `permission: '...'` to hide an item from admins without that permission.
 */
import { CRYPTO_LEDGER_PERMISSION } from '@/app/(admin)/ledger/crypto/ledgerConfig';
import { FIAT_LEDGER_PERMISSION } from '@/app/(admin)/ledger/fiat/ledgerConfig';
import { USERS_PERMISSION } from '@/app/(admin)/users/userRules';

export const MENU_ITEMS = [
  { key: 'navigation', label: 'Navigation', isTitle: true },
  { key: 'dashboard', label: 'Dashboard', icon: 'tabler:dashboard', url: '/dashboard' },
  { key: 'customers', label: 'Customers', isTitle: true, permission: USERS_PERMISSION },
  { key: 'users', label: 'Users', icon: 'tabler:users-group', url: '/users', permission: USERS_PERMISSION },
  { key: 'ledger', label: 'Ledger', isTitle: true, permission: [FIAT_LEDGER_PERMISSION, CRYPTO_LEDGER_PERMISSION] },
  { key: 'fiat-ledger', label: 'Fiat ledger', icon: 'tabler:building-bank', url: '/ledger/fiat', permission: FIAT_LEDGER_PERMISSION },
  { key: 'crypto-ledger', label: 'Crypto ledger', icon: 'tabler:currency-bitcoin', url: '/ledger/crypto', permission: CRYPTO_LEDGER_PERMISSION },

  { key: 'administration', label: 'Administration', isTitle: true, permission: ['settings.admins', 'settings.roles', 'audit.view'] },
  { key: 'admins', label: 'Admins', icon: 'tabler:users', url: '/settings/admins', permission: 'settings.admins' },
  { key: 'roles', label: 'Roles & permissions', icon: 'tabler:shield-lock', url: '/settings/roles', permission: 'settings.roles' },
  { key: 'audit-log', label: 'Audit log', icon: 'tabler:file-search', url: '/audit-log', permission: 'audit.view' },
];

export const HORIZONTAL_MENU_ITEM = [
  { key: 'dashboard', label: 'Dashboard', icon: 'tabler:dashboard', url: '/dashboard' },
  { key: 'users', label: 'Users', icon: 'tabler:users-group', url: '/users', permission: USERS_PERMISSION },
  { key: 'fiat-ledger', label: 'Fiat ledger', icon: 'tabler:building-bank', url: '/ledger/fiat', permission: FIAT_LEDGER_PERMISSION },
  { key: 'crypto-ledger', label: 'Crypto ledger', icon: 'tabler:currency-bitcoin', url: '/ledger/crypto', permission: CRYPTO_LEDGER_PERMISSION },
  { key: 'admins', label: 'Admins', icon: 'tabler:users', url: '/settings/admins', permission: 'settings.admins' },
  { key: 'roles', label: 'Roles', icon: 'tabler:shield-lock', url: '/settings/roles', permission: 'settings.roles' },
  { key: 'audit-log', label: 'Audit log', icon: 'tabler:file-search', url: '/audit-log', permission: 'audit.view' },
];