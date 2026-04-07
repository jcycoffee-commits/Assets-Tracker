export function formatDate(isoDateString: string, options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(isoDateString);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    // hour: '2-digit',
    // minute: '2-digit',
  };
  return date.toLocaleDateString(undefined, options || defaultOptions);
}

export function formatDateTime(isoDateString: string, options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(isoDateString);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  return date.toLocaleDateString(undefined, options || defaultOptions);
}

export function formatDateForCSV(isoDateString: string): string {
  const date = new Date(isoDateString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type PredefinedDateRangeKey = 'ALL_TIME' | 'LAST_MONTH' | 'LAST_90_DAYS' | 'YEAR_TO_DATE' | 'CUSTOM';

interface DateRangeResult {
  startDate?: string; // ISO string
  endDate?: string;   // ISO string
  rangeLabel: string;
}

export function getPredefinedDateRange(rangeKey: PredefinedDateRangeKey): DateRangeResult {
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today

  switch (rangeKey) {
    case 'ALL_TIME':
      return { rangeLabel: 'AllTime' };
    case 'LAST_MONTH': {
      const startOfThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfLastMonth = new Date(startOfThisMonth.getTime() - 1);
      const startOfLastMonth = new Date(endOfLastMonth.getFullYear(), endOfLastMonth.getMonth(), 1);
      return {
        startDate: startOfLastMonth.toISOString(),
        endDate: endOfLastMonth.toISOString(),
        rangeLabel: 'LastMonth',
      };
    }
    case 'LAST_90_DAYS': {
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - 89); // -89 to include today as the 90th day
      startDate.setHours(0, 0, 0, 0);
      return {
        startDate: startDate.toISOString(),
        endDate: today.toISOString(),
        rangeLabel: 'Last90Days',
      };
    }
    case 'YEAR_TO_DATE': {
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      return {
        startDate: startOfYear.toISOString(),
        endDate: today.toISOString(),
        rangeLabel: 'YearToDate',
      };
    }
    default: // CUSTOM or unhandled
      return { rangeLabel: 'Custom' };
  }
}

export function getISODateString(date: Date | null): string | undefined {
  if (!date) return undefined;
  // Ensure the date is interpreted as local timezone and then get YYYY-MM-DD
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}
