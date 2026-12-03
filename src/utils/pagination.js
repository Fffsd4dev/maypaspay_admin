/**
 * Our TablePagination expects meta: { page, per_page, total, last_page }.
 * Some endpoints return Laravel's paginator instead ({ current_page, per_page, total, last_page, data }).
 * This turns one into the other.
 */
export const fromLaravelPage = (paginator) =>
  paginator
    ? {
        page: Number(paginator.current_page ?? 1),
        per_page: Number(paginator.per_page ?? 0),
        total: Number(paginator.total ?? 0),
        last_page: Number(paginator.last_page ?? 1),
      }
    : null;