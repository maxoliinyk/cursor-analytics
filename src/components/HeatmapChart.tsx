import { useMemo } from 'react';
import { SectionCard } from './SectionCard';
import type { UsageEvent } from '../types';

interface HeatmapChartProps {
  events: UsageEvent[];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function HeatmapChart({ events }: HeatmapChartProps) {
  const { grid, maxCount } = useMemo(() => {
    const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (const e of events) {
      const day = (e.date.getDay() + 6) % 7; // Monday = 0
      const hour = e.date.getHours();
      grid[day][hour]++;
    }
    const maxCount = Math.max(1, ...grid.flat());
    return { grid, maxCount };
  }, [events]);

  return (
    <SectionCard title="Activity Heatmap" subtitle="Requests by hour of day and day of week">
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="flex gap-0.5">
            <div className="w-10 shrink-0" />
            {HOURS.map((h) => (
              <div key={h} className="flex-1 text-center text-[10px] text-gray-400 dark:text-gray-500 pb-1">
                {h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`}
              </div>
            ))}
          </div>
          {DAYS.map((day, di) => (
            <div key={day} className="flex gap-0.5 mb-0.5">
              <div className="w-10 shrink-0 text-[10px] text-gray-500 dark:text-gray-400 flex items-center">
                {day}
              </div>
              {HOURS.map((h) => {
                const count = grid[di][h];
                const intensity = count / maxCount;
                return (
                  <div
                    key={h}
                    className="flex-1 aspect-square rounded-sm transition-colors"
                    style={{
                      backgroundColor:
                        count === 0
                          ? 'var(--color-chart-grid)'
                          : `rgba(99, 102, 241, ${0.15 + intensity * 0.85})`,
                    }}
                    title={`${day} ${h}:00 — ${count} request${count !== 1 ? 's' : ''}`}
                  />
                );
              })}
            </div>
          ))}
          <div className="flex items-center justify-end gap-2 mt-2">
            <span className="text-[10px] text-gray-400">Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <div
                key={v}
                className="w-3 h-3 rounded-sm"
                style={{
                  backgroundColor:
                    v === 0 ? 'var(--color-chart-grid)' : `rgba(99, 102, 241, ${0.15 + v * 0.85})`,
                }}
              />
            ))}
            <span className="text-[10px] text-gray-400">More</span>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
