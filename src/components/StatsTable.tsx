import { useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { SectionCard } from './SectionCard';
import { formatCost, formatTokens, formatPercent, formatNumber } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { ModelStats } from '../types';

interface StatsTableProps {
  modelStats: ModelStats[];
}

type SortKey = keyof ModelStats;

export function StatsTable({ modelStats }: StatsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('totalCost');
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = [...modelStats].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === 'number' && typeof bv === 'number') {
      return sortAsc ? av - bv : bv - av;
    }
    return sortAsc
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av));
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const cols: { key: SortKey; label: string; format: (v: number) => string }[] = [
    { key: 'requestCount', label: 'Requests', format: formatNumber },
    { key: 'totalCost', label: 'Total Cost', format: formatCost },
    { key: 'avgCost', label: 'Avg Cost', format: formatCost },
    { key: 'medianCost', label: 'Median', format: formatCost },
    { key: 'p90Cost', label: 'P90', format: formatCost },
    { key: 'p99Cost', label: 'P99', format: formatCost },
    { key: 'totalTokens', label: 'Total Tokens', format: formatTokens },
    { key: 'avgTokens', label: 'Avg Tokens', format: formatTokens },
    { key: 'cacheHitRate', label: 'Cache %', format: formatPercent },
    { key: 'errorCount', label: 'Errors', format: formatNumber },
  ];

  return (
    <SectionCard title="Model Statistics" subtitle="Detailed per-model performance metrics">
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <th className="text-left px-5 py-2 font-medium text-gray-500 dark:text-gray-400 sticky left-0 bg-white dark:bg-gray-800/60">
                Model
              </th>
              {cols.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="text-right px-3 py-2 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 transition-colors whitespace-nowrap select-none"
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <ArrowUpDown size={10} className={sortKey === col.key ? 'text-indigo-500' : 'opacity-30'} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr
                key={row.model}
                className="border-b border-gray-50 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors"
              >
                <td className="px-5 py-2 sticky left-0 bg-white dark:bg-gray-800/60">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getModelColor(row.model) }} />
                    <span className="text-gray-800 dark:text-gray-200 font-medium truncate max-w-[160px]">{row.model}</span>
                  </div>
                </td>
                {cols.map((col) => (
                  <td key={col.key} className="text-right px-3 py-2 tabular-nums text-gray-600 dark:text-gray-300 whitespace-nowrap">
                    {col.format(row[col.key] as number)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
