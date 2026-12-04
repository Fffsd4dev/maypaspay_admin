/**
 * Quick date periods for filters ("Last 7 days", "Q1", "First half"...).
 *
 * A period is stored by its key (e.g. ?period=last_7_days), not as fixed dates,
 * so a bookmarked "Last 7 days" always means the last 7 days from today.
 * Dates are YYYY-MM-DD in the admin's local time.
 */

/** Date -> "2026-12-04" (local time, not UTC). */
const toDateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const daysAgo = (today, days) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - days);
const monthRange = (year, firstMonth, monthCount) => ({
  from: new Date(year, firstMonth, 1),
  to: new Date(year, firstMonth + monthCount, 0), // day 0 = last day of the previous month
});

/** Every period: its label, and how to work out its first and last day from today. */
const PERIODS = {
  today: { label: 'Today', range: (t) => ({ from: t, to: t }) },
  yesterday: { label: 'Yesterday', range: (t) => ({ from: daysAgo(t, 1), to: daysAgo(t, 1) }) },
  last_7_days: { label: 'Last 7 days', range: (t) => ({ from: daysAgo(t, 6), to: t }) },
  last_30_days: { label: 'Last 30 days', range: (t) => ({ from: daysAgo(t, 29), to: t }) },
  last_90_days: { label: 'Last 90 days', range: (t) => ({ from: daysAgo(t, 89), to: t }) },
  this_month: { label: 'This month', range: (t) => monthRange(t.getFullYear(), t.getMonth(), 1) },
  last_month: { label: 'Last month', range: (t) => monthRange(t.getFullYear(), t.getMonth() - 1, 1) },
  q1: { label: 'Q1 (Jan–Mar)', range: (t) => monthRange(t.getFullYear(), 0, 3) },
  q2: { label: 'Q2 (Apr–Jun)', range: (t) => monthRange(t.getFullYear(), 3, 3) },
  q3: { label: 'Q3 (Jul–Sep)', range: (t) => monthRange(t.getFullYear(), 6, 3) },
  q4: { label: 'Q4 (Oct–Dec)', range: (t) => monthRange(t.getFullYear(), 9, 3) },
  h1: { label: 'First half (Jan–Jun)', range: (t) => monthRange(t.getFullYear(), 0, 6) },
  h2: { label: 'Second half (Jul–Dec)', range: (t) => monthRange(t.getFullYear(), 6, 6) },
  this_year: { label: 'This year', range: (t) => monthRange(t.getFullYear(), 0, 12) },
  last_year: { label: 'Last year', range: (t) => monthRange(t.getFullYear() - 1, 0, 12) },
};

/** Grouped options for the Period dropdown. Quarters and halves are for the current year. */
export const PERIOD_GROUPS = [
  { label: 'Recent', keys: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'last_90_days'] },
  { label: 'Months', keys: ['this_month', 'last_month'] },
  { label: 'This year', keys: ['q1', 'q2', 'q3', 'q4', 'h1', 'h2', 'this_year'] },
  { label: 'Earlier', keys: ['last_year'] },
].map((group) => ({ ...group, options: group.keys.map((key) => ({ value: key, label: PERIODS[key].label })) }));

/** "last_7_days" -> { from: "2026-11-28", to: "2026-12-04" }, or null for an unknown key. */
export const getPeriodRange = (key, today = new Date()) => {
  const period = PERIODS[key];
  if (!period) return null;
  const { from, to } = period.range(today);
  return { from: toDateString(from), to: toDateString(to) };
};

/**
 * The dates a filter set really means: the chosen period's dates,
 * or the custom From/To when no period is chosen.
 */
export const resolveDateRange = ({ period, from, to }) => getPeriodRange(period) ?? { from: from ?? '', to: to ?? '' };