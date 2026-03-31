import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatCost, formatNumber, formatTokens } from '../utils/formatters';
import { getModelColor } from '../utils/colors';
import type { ModelStats } from '../types';
import { useState } from 'react';

interface ModelBreakdownProps {
  modelStats: ModelStats[];
}

type Metric = 'cost' | 'requests' | 'tokens';

export function ModelBreakdown({ modelStats }: ModelBreakdownProps) {
  const [metric, setMetric] = useState<Metric>('cost');

  const data = modelStats.map((m) => ({
    model: m.model,
    cost: m.totalCost,
    requests: m.requestCount,
    tokens: m.totalTokens,
  }));

  const sorted = [...data].sort((a, b) => b[metric] - a[metric]);

  const formatter = metric === 'cost' ? formatCost : metric === 'tokens' ? formatTokens : formatNumber;
  const dataKey = metric;
  const label = metric === 'cost' ? 'Cost' : metric === 'requests' ? 'Requests' : 'Tokens';

  return (
    <SectionCard title="By Model" subtitle="Breakdown across all models">
      <div className="flex gap-1 mb-3">
        {(['cost', 'requests', 'tokens'] as Metric[]).map((m) => (
          <button
            key={m}
            onClick={() => setMetric(m)}
            className={`px-2 py-0.5 text-xs rounded-md capitalize transition-colors ${
              metric === m
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-medium'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      <div style={{ height: Math.max(200, sorted.length * 28 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatter(v)} />
            <YAxis type="category" dataKey="model" tick={{ fontSize: 10, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} width={160} />
            <Tooltip
              content={({ active, payload }) => {
                const item = payload?.[0]?.payload;
                if (!active || !item) return null;
                return (
                  <ChartTooltipWrapper active={active} label={item.model}>
                    <TooltipRow color={getModelColor(item.model)} label={label} value={formatter(item[dataKey])} />
                  </ChartTooltipWrapper>
                );
              }}
            />
            <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} maxBarSize={20}>
              {sorted.map((entry) => (
                <Cell key={entry.model} fill={getModelColor(entry.model)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
