import { useMemo } from 'react';
import type { UsageEvent, ModelStats } from '../types';

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

export function useStats(events: UsageEvent[]): {
  totalCost: number;
  totalRequests: number;
  totalTokens: number;
  avgCostPerRequest: number;
  cacheHitRate: number;
  errorRate: number;
  modelStats: ModelStats[];
} {
  return useMemo(() => {
    const totalCost = events.reduce((s, e) => s + e.cost, 0);
    const totalRequests = events.length;
    const totalTokens = events.reduce((s, e) => s + e.totalTokens, 0);
    const avgCostPerRequest = totalRequests > 0 ? totalCost / totalRequests : 0;

    let totalCacheRead = 0;
    let totalInput = 0;
    for (const e of events) {
      totalCacheRead += e.cacheRead;
      totalInput += e.cacheRead + e.inputWithCacheWrite + e.inputWithoutCacheWrite;
    }
    const cacheHitRate = totalInput > 0 ? totalCacheRead / totalInput : 0;

    const errorCount = events.filter(
      (e) => e.kind.includes('Errored') || e.kind.includes('Aborted')
    ).length;
    const errorRate = totalRequests > 0 ? errorCount / totalRequests : 0;

    const byModel = new Map<string, UsageEvent[]>();
    for (const e of events) {
      const arr = byModel.get(e.model) || [];
      arr.push(e);
      byModel.set(e.model, arr);
    }

    const modelStats: ModelStats[] = Array.from(byModel.entries()).map(([model, evts]) => {
      const costs = evts.map((e) => e.cost).sort((a, b) => a - b);
      const mTotalCost = costs.reduce((s, c) => s + c, 0);
      const mTotalTokens = evts.reduce((s, e) => s + e.totalTokens, 0);

      let mCacheRead = 0;
      let mTotalInput = 0;
      for (const e of evts) {
        mCacheRead += e.cacheRead;
        mTotalInput += e.cacheRead + e.inputWithCacheWrite + e.inputWithoutCacheWrite;
      }

      return {
        model,
        requestCount: evts.length,
        totalCost: mTotalCost,
        avgCost: evts.length > 0 ? mTotalCost / evts.length : 0,
        medianCost: percentile(costs, 50),
        p90Cost: percentile(costs, 90),
        p99Cost: percentile(costs, 99),
        totalTokens: mTotalTokens,
        avgTokens: evts.length > 0 ? mTotalTokens / evts.length : 0,
        cacheHitRate: mTotalInput > 0 ? mCacheRead / mTotalInput : 0,
        errorCount: evts.filter(
          (e) => e.kind.includes('Errored') || e.kind.includes('Aborted')
        ).length,
      };
    });

    modelStats.sort((a, b) => b.totalCost - a.totalCost);

    return { totalCost, totalRequests, totalTokens, avgCostPerRequest, cacheHitRate, errorRate, modelStats };
  }, [events]);
}
