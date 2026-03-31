import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatNumber } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { AggregatedBucket } from '../types';

interface ModelUsageOverTimeProps {
  data: AggregatedBucket[];
  models: string[];
}

export function ModelUsageOverTime({ data, models }: ModelUsageOverTimeProps) {
  const chartData = useMemo(() => {
    return data.map((bucket) => {
      const row: Record<string, string | number> = { label: bucket.label };
      const counts = new Map<string, number>();
      for (const e of bucket.events) {
        counts.set(e.model, (counts.get(e.model) || 0) + 1);
      }
      for (const m of models) {
        row[m] = counts.get(m) || 0;
      }
      return row;
    });
  }, [data, models]);

  const topModels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const bucket of data) {
      for (const e of bucket.events) {
        counts.set(e.model, (counts.get(e.model) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([m]) => m);
  }, [data]);

  return (
    <SectionCard title="Model Usage Over Time" subtitle="Request count by model per period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              content={({ active, label, payload }) => (
                <ChartTooltipWrapper active={active} label={label as string}>
                  {payload
                    ?.filter((p) => (p.value as number) > 0)
                    .sort((a, b) => (b.value as number) - (a.value as number))
                    .map((p) => (
                      <TooltipRow
                        key={p.dataKey as string}
                        color={getModelColor(p.dataKey as string)}
                        label={p.dataKey as string}
                        value={formatNumber(p.value as number)}
                      />
                    ))}
                </ChartTooltipWrapper>
              )}
            />
            {topModels.map((model) => (
              <Area
                key={model}
                type="monotone"
                dataKey={model}
                stackId="1"
                stroke={getModelColor(model)}
                fill={getModelColor(model)}
                fillOpacity={0.6}
                strokeWidth={1}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
