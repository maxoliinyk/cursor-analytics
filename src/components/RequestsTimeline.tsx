import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionCard } from './SectionCard';
import { ChartTooltipWrapper, TooltipRow } from './ChartTooltip';
import { formatNumber } from '../utils/formatters';
import type { AggregatedBucket } from '../types';

interface RequestsTimelineProps {
  data: AggregatedBucket[];
}

export function RequestsTimeline({ data }: RequestsTimelineProps) {
  return (
    <SectionCard title="Requests Over Time" subtitle="Number of requests per period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-text)' }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              content={({ active, label, payload }) => (
                <ChartTooltipWrapper active={active} label={label as string}>
                  {payload?.map((p) => (
                    <TooltipRow key={p.dataKey as string} color="#3b82f6" label="Requests" value={formatNumber(p.value as number)} />
                  ))}
                </ChartTooltipWrapper>
              )}
            />
            <Bar dataKey="requestCount" fill="#3b82f6" radius={[3, 3, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
