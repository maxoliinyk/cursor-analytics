import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatCost } from '../utils/formatters';
import type { AggregatedBucket } from '../types';

interface CostTimelineProps {
  data: AggregatedBucket[];
}

export function CostTimeline({ data }: CostTimelineProps) {
  return (
    <SectionCard title="Cost Over Time" subtitle="Total cost per period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCost(v)} width={50} />
            <Tooltip
              content={({ active, label, payload }) => (
                <ChartTooltipWrapper active={active} label={label as string}>
                  {payload?.map((p) => (
                    <TooltipRow key={p.dataKey as string} color="#6366f1" label="Cost" value={formatCost(p.value as number)} />
                  ))}
                </ChartTooltipWrapper>
              )}
            />
            <Area type="monotone" dataKey="totalCost" stroke="#6366f1" strokeWidth={2} fill="url(#costGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
