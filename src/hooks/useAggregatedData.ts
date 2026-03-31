import { useMemo } from 'react';
import { startOfDay, startOfWeek, startOfMonth, format } from 'date-fns';
import type { UsageEvent, AggregationLevel, AggregatedBucket } from '../types';

function getBucketKey(date: Date, level: AggregationLevel): { key: string; label: string; bucketDate: Date } {
  switch (level) {
    case 'day': {
      const d = startOfDay(date);
      return { key: format(d, 'yyyy-MM-dd'), label: format(d, 'MMM d'), bucketDate: d };
    }
    case 'week': {
      const d = startOfWeek(date, { weekStartsOn: 1 });
      return { key: format(d, 'yyyy-MM-dd'), label: `W ${format(d, 'MMM d')}`, bucketDate: d };
    }
    case 'month': {
      const d = startOfMonth(date);
      return { key: format(d, 'yyyy-MM'), label: format(d, 'MMM yyyy'), bucketDate: d };
    }
  }
}

export function useAggregatedData(events: UsageEvent[], level: AggregationLevel): AggregatedBucket[] {
  return useMemo(() => {
    const map = new Map<string, AggregatedBucket>();

    for (const e of events) {
      const { key, label, bucketDate } = getBucketKey(e.date, level);
      let bucket = map.get(key);
      if (!bucket) {
        bucket = {
          key,
          label,
          date: bucketDate,
          events: [],
          totalCost: 0,
          totalTokens: 0,
          totalInput: 0,
          totalOutput: 0,
          totalCacheRead: 0,
          requestCount: 0,
        };
        map.set(key, bucket);
      }
      bucket.events.push(e);
      bucket.totalCost += e.cost;
      bucket.totalTokens += e.totalTokens;
      bucket.totalInput += e.inputWithCacheWrite + e.inputWithoutCacheWrite;
      bucket.totalOutput += e.outputTokens;
      bucket.totalCacheRead += e.cacheRead;
      bucket.requestCount++;
    }

    return Array.from(map.values()).sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [events, level]);
}
