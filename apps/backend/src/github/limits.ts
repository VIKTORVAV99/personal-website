// Constants the frontend reads too, exported as `portfolio-backend/limits`.
// Keep this module free of imports: anything imported here lands in the
// frontend's client bundle.

/** How many log entries /github/activity returns — the `-n` the page's prompt shows. */
export const LOG_LIMIT = 15;
