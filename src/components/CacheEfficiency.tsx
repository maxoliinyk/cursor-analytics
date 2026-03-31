import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatPercent } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { ModelStats } from '../types';

interface CacheEfficiencyProps {
  modelStats: ModelStats[];
}

export function CacheEfficiency({ modelStats }: CacheEfficiencyProps) {
  const data = modelStats
    .filter((m) => m.cacheHitRate > 0)
    .sort((a, b) => b.cacheHitRate - a.cacheHitRate)
    .map((m) => ({ model: m.model, cacheHitRate: m.cacheHitRate }));

  if (data.length === 0) return null;

  return (
    <SectionCard title="Cache Efficiency" subtitle="Cache hit rate by model">
      <div style={{ height: Math.max(180, data.length * 28 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 1]}
              tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatPercent(v)}
            />
            <YAxis type="category" dataKey="model" tick={{ fontSize: 10, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} width={160} />
            <Tooltip
              content={({ active, payload }) => {
                const item = payload?.[0]?.payload;
                if (!active || !item) return null;
                return (
                  <ChartTooltipWrapper active={active} label={item.model}>
                    <TooltipRow color={getModelColor(item.model)} label="Cache Hit Rate" value={formatPercent(item.cacheHitRate)} />
                  </ChartTooltipWrapper>
                );
              }}
            />
            <Bar dataKey="cacheHitRate" radius={[0, 4, 4, 0]} maxBarSize={20}>
              {data.map((entry) => (
                <Cell key={entry.model} fill={getModelColor(entry.model)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
