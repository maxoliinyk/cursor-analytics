import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatTokens } from '../utils/formatters';
import type { AggregatedBucket } from '../types';

interface TokenTimelineProps {
  data: AggregatedBucket[];
}

export function TokenTimeline({ data }: TokenTimelineProps) {
  return (
    <SectionCard title="Tokens Over Time" subtitle="Input, output, and cache tokens per period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="inputGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outputGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="cacheGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatTokens(v)} width={50} />
            <Tooltip
              content={({ active, label, payload }) => (
                <ChartTooltipWrapper active={active} label={label as string}>
                  {payload?.map((p) => {
                    const colors: Record<string, string> = { totalInput: '#f59e0b', totalOutput: '#10b981', totalCacheRead: '#8b5cf6' };
                    const labels: Record<string, string> = { totalInput: 'Input', totalOutput: 'Output', totalCacheRead: 'Cache Read' };
                    const key = p.dataKey as string;
                    return (
                      <TooltipRow key={key} color={colors[key]} label={labels[key] || key} value={formatTokens(p.value as number)} />
                    );
                  })}
                </ChartTooltipWrapper>
              )}
            />
            <Area type="monotone" dataKey="totalCacheRead" stackId="1" stroke="#8b5cf6" strokeWidth={1.5} fill="url(#cacheGrad)" />
            <Area type="monotone" dataKey="totalInput" stackId="1" stroke="#f59e0b" strokeWidth={1.5} fill="url(#inputGrad)" />
            <Area type="monotone" dataKey="totalOutput" stackId="1" stroke="#10b981" strokeWidth={1.5} fill="url(#outputGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
