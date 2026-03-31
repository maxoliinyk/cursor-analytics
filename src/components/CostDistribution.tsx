import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatNumber } from '../utils/formatters';
import type { UsageEvent } from '../types';

interface CostDistributionProps {
  events: UsageEvent[];
}

export function CostDistribution({ events }: CostDistributionProps) {
  const data = useMemo(() => {
    const costs = events.map((e) => e.cost).filter((c) => c > 0);
    if (costs.length === 0) return [];

    const max = Math.max(...costs);
    const bucketCount = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(costs.length))));
    const bucketSize = max / bucketCount;

    const buckets = Array.from({ length: bucketCount }, (_, i) => ({
      label: `$${(i * bucketSize).toFixed(2)}`,
      rangeLabel: `$${(i * bucketSize).toFixed(2)} – $${((i + 1) * bucketSize).toFixed(2)}`,
      count: 0,
    }));

    for (const c of costs) {
      const idx = Math.min(Math.floor(c / bucketSize), bucketCount - 1);
      buckets[idx].count++;
    }

    return buckets;
  }, [events]);

  if (data.length === 0) return null;

  return (
    <SectionCard title="Cost Distribution" subtitle="Histogram of per-request costs">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} interval={1} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} width={35} />
            <Tooltip
              content={({ active, payload }) => {
                const item = payload?.[0]?.payload;
                if (!active || !item) return null;
                return (
                  <ChartTooltipWrapper active={active} label={item.rangeLabel}>
                    <TooltipRow color="#8b5cf6" label="Requests" value={formatNumber(item.count)} />
                  </ChartTooltipWrapper>
                );
              }}
            />
            <Bar dataKey="count" fill="#8b5cf6" fillOpacity={0.7} radius={[3, 3, 0, 0]} maxBarSize={30} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
