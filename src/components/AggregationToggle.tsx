import type { AggregationLevel } from '../types';

interface AggregationToggleProps {
  value: AggregationLevel;
  onChange: (level: AggregationLevel) => void;
}

const levels: AggregationLevel[] = ['day', 'week', 'month'];

export function AggregationToggle({ value, onChange }: AggregationToggleProps) {
  return (
    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
      {levels.map((level) => (
        <button
          key={level}
          onClick={() => onChange(level)}
          className={`
            px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-all duration-150
            ${
              value === level
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
            }
          `}
        >
          {level}
        </button>
      ))}
    </div>
  );
}
