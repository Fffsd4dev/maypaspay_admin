import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Keeps a list page's filters and page number in the address bar (?direction=credit&page=2),
 * so a filtered view survives a refresh and can be bookmarked or shared.
 *
 * `defaults` lists every filter key with its empty value, e.g. { direction: '', wallet_id: '' }.
 */
export default function useUrlFilters(defaults) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => Object.fromEntries(Object.keys(defaults).map((key) => [key, searchParams.get(key) ?? defaults[key]])),
    [searchParams], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const write = (values) => {
    const next = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== '' && value != null) next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  return {
    filters,
    page,
    /** Change some filters; goes back to page 1. */
    setFilters: (changes) => write({ ...filters, ...changes }),
    setPage: (nextPage) => write({ ...filters, page: nextPage > 1 ? nextPage : '' }),
    resetFilters: () => write({}),
  };
}