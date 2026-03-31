import { useMemo } from 'react';
import { SectionCard } from './SectionCard';
import { formatCostExact, formatTokens, formatDate } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { UsageEvent } from '../types';

interface TopExpensiveRequestsProps {
  events: UsageEvent[];
}

export function TopExpensiveRequests({ events }: TopExpensiveRequestsProps) {
  const top10 = useMemo(
    () => [...events].sort((a, b) => b.cost - a.cost).slice(0, 10),
    [events]
  );

  if (top10.length === 0 || top10[0].cost === 0) return null;

  return (
    <SectionCard title="Top 10 Most Expensive Requests">
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <th className="text-left px-5 py-2 font-medium text-gray-500 dark:text-gray-400">#</th>
              <th className="text-left px-3 py-2 font-medium text-gray-500 dark:text-gray-400">Date</th>
              <th className="text-left px-3 py-2 font-medium text-gray-500 dark:text-gray-400">Model</th>
              <th className="text-right px-3 py-2 font-medium text-gray-500 dark:text-gray-400">Cost</th>
              <th className="text-right px-3 py-2 font-medium text-gray-500 dark:text-gray-400">Total Tokens</th>
              <th className="text-right px-5 py-2 font-medium text-gray-500 dark:text-gray-400">Kind</th>
            </tr>
          </thead>
          <tbody>
            {top10.map((e, i) => (
              <tr
                key={`${e.date.toISOString()}-${i}`}
                className="border-b border-gray-50 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors"
              >
                <td className="px-5 py-2 text-gray-400">{i + 1}</td>
                <td className="px-3 py-2 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  {formatDate(e.date)}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getModelColor(e.model) }} />
                    <span className="text-gray-800 dark:text-gray-200">{e.model}</span>
                  </div>
                </td>
                <td className="text-right px-3 py-2 tabular-nums font-medium text-gray-900 dark:text-gray-100">
                  {formatCostExact(e.cost)}
                </td>
                <td className="text-right px-3 py-2 tabular-nums text-gray-600 dark:text-gray-300">
                  {formatTokens(e.totalTokens)}
                </td>
                <td className="text-right px-5 py-2 text-gray-500 dark:text-gray-400">{e.kind}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
