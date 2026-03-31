import { useMemo, useState } from 'react';
import { ArrowUpDown, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionCard } from './SectionCard';
import { formatCostExact, formatTokens, formatNumber } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { UsageEvent } from '../types';

interface EventsTableProps {
  events: UsageEvent[];
}

type SortKey = 'date' | 'model' | 'kind' | 'cost' | 'totalTokens' | 'outputTokens' | 'cacheRead';

const PAGE_SIZE = 25;

export function EventsTable({ events }: EventsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    if (!search.trim()) return events;
    const q = search.toLowerCase();
    return events.filter(
      (e) =>
        e.model.toLowerCase().includes(q) ||
        e.kind.toLowerCase().includes(q)
    );
  }, [events, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'date':
          cmp = a.date.getTime() - b.date.getTime();
          break;
        case 'model':
          cmp = a.model.localeCompare(b.model);
          break;
        case 'kind':
          cmp = a.kind.localeCompare(b.kind);
          break;
        case 'cost':
          cmp = a.cost - b.cost;
          break;
        case 'totalTokens':
          cmp = a.totalTokens - b.totalTokens;
          break;
        case 'outputTokens':
          cmp = a.outputTokens - b.outputTokens;
          break;
        case 'cacheRead':
          cmp = a.cacheRead - b.cacheRead;
          break;
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortAsc]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const safePageIndex = Math.min(page, totalPages - 1);
  const pageData = sorted.slice(safePageIndex * PAGE_SIZE, (safePageIndex + 1) * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const cols: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
    { key: 'date', label: 'Date', align: 'left' },
    { key: 'model', label: 'Model', align: 'left' },
    { key: 'kind', label: 'Kind', align: 'left' },
    { key: 'cost', label: 'Cost', align: 'right' },
    { key: 'totalTokens', label: 'Total Tokens', align: 'right' },
    { key: 'outputTokens', label: 'Output', align: 'right' },
    { key: 'cacheRead', label: 'Cache Read', align: 'right' },
  ];

  return (
    <SectionCard title="All Events" subtitle={`${formatNumber(filtered.length)} events`}>
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search models or kind..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
          />
        </div>
      </div>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              {cols.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={`${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  } px-4 py-2 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 transition-colors whitespace-nowrap select-none first:pl-5 last:pr-5`}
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
            {pageData.map((e, i) => (
              <tr
                key={`${e.date.toISOString()}-${i}`}
                className="border-b border-gray-50 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors"
              >
                <td className="px-4 py-2 text-gray-600 dark:text-gray-300 whitespace-nowrap pl-5">
                  {e.date.toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getModelColor(e.model) }} />
                    <span className="text-gray-800 dark:text-gray-200">{e.model}</span>
                  </div>
                </td>
                <td className="px-4 py-2 text-gray-500 dark:text-gray-400">{e.kind}</td>
                <td className="text-right px-4 py-2 tabular-nums font-medium text-gray-900 dark:text-gray-100">
                  {formatCostExact(e.cost)}
                </td>
                <td className="text-right px-4 py-2 tabular-nums text-gray-600 dark:text-gray-300">
                  {formatTokens(e.totalTokens)}
                </td>
                <td className="text-right px-4 py-2 tabular-nums text-gray-600 dark:text-gray-300">
                  {formatTokens(e.outputTokens)}
                </td>
                <td className="text-right px-4 py-2 tabular-nums text-gray-600 dark:text-gray-300 pr-5">
                  {formatTokens(e.cacheRead)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 px-1">
          <span className="text-xs text-gray-400">
            Page {safePageIndex + 1} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(0, safePageIndex - 1))}
              disabled={safePageIndex === 0}
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages - 1, safePageIndex + 1))}
              disabled={safePageIndex >= totalPages - 1}
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
