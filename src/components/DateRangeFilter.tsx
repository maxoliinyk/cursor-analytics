import { useMemo } from 'react';
import { format } from 'date-fns';

interface DateRangeFilterProps {
  minDate: Date;
  maxDate: Date;
  value: [Date, Date] | null;
  onChange: (range: [Date, Date] | null) => void;
}

export function DateRangeFilter({ minDate, maxDate, value, onChange }: DateRangeFilterProps) {
  const minStr = useMemo(() => format(minDate, 'yyyy-MM-dd'), [minDate]);
  const maxStr = useMemo(() => format(maxDate, 'yyyy-MM-dd'), [maxDate]);

  const startStr = value ? format(value[0], 'yyyy-MM-dd') : minStr;
  const endStr = value ? format(value[1], 'yyyy-MM-dd') : maxStr;

  return (
    <div className="flex items-center gap-2">
      <input
        type="date"
        value={startStr}
        min={minStr}
        max={maxStr}
        onChange={(e) => {
          const d = new Date(e.target.value + 'T00:00:00');
          if (!isNaN(d.getTime())) {
            const end = value ? value[1] : maxDate;
            onChange([d, end]);
          }
        }}
        className="px-2 py-1 text-xs rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400"
      />
      <span className="text-xs text-gray-400">–</span>
      <input
        type="date"
        value={endStr}
        min={minStr}
        max={maxStr}
        onChange={(e) => {
          const d = new Date(e.target.value + 'T23:59:59');
          if (!isNaN(d.getTime())) {
            const start = value ? value[0] : minDate;
            onChange([start, d]);
          }
        }}
        className="px-2 py-1 text-xs rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400"
      />
      {value && (
        <button
          onClick={() => onChange(null)}
          className="px-2 py-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          Reset
        </button>
      )}
    </div>
  );
}
