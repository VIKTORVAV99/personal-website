/**
 * The current UTC year and month, read from a single Date instance.
 * Call it while rendering: a Worker's clock reads 1970 until a request starts.
 */
export const currentDate = (): { year: number; month: number } => {
  const now = new Date();
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
};
