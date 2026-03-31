import { useMemo } from 'react';
import type { UsageEvent } from '../types';

export function useFilteredData(
  events: UsageEvent[],
  dateRange: [Date, Date] | null,
  selectedModels: string[]
): UsageEvent[] {
  return useMemo(() => {
    let filtered = events;
    if (dateRange) {
      const [start, end] = dateRange;
      filtered = filtered.filter((e) => e.date >= start && e.date <= end);
    }
    if (selectedModels.length > 0) {
      const set = new Set(selectedModels);
      filtered = filtered.filter((e) => set.has(e.model));
    }
    return filtered;
  }, [events, dateRange, selectedModels]);
}
