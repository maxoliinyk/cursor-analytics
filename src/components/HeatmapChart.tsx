import { useMemo, useState } from 'react';
import { SectionCard } from './SectionCard';
import type { UsageEvent } from '../types';

interface HeatmapChartProps {
  events: UsageEvent[];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface HoveredCell {
  dayIndex: number;
  hour: number;
}

export function HeatmapChart({ events }: HeatmapChartProps) {
  const [hoveredCell, setHoveredCell] = useState<HoveredCell | null>(null);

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

  const hoveredCount = hoveredCell ? grid[hoveredCell.dayIndex][hoveredCell.hour] : null;
  const busiestSlot = useMemo(() => {
    let bestDay = 0;
    let bestHour = 0;
    let bestCount = 0;

    for (let day = 0; day < grid.length; day++) {
      for (let hour = 0; hour < grid[day].length; hour++) {
        if (grid[day][hour] > bestCount) {
          bestDay = day;
          bestHour = hour;
          bestCount = grid[day][hour];
        }
      }
    }

    return { day: DAYS[bestDay], hour: bestHour, count: bestCount };
  }, [grid]);

  const formatHour = (hour: number) => {
    if (hour === 0) return '12am';
    if (hour < 12) return `${hour}am`;
    if (hour === 12) return '12pm';
    return `${hour - 12}pm`;
  };

  return (
    <SectionCard title="Activity Heatmap" subtitle="Requests by hour of day and day of week">
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <div className="text-gray-600 dark:text-gray-300 min-h-5">
              {hoveredCell && hoveredCount !== null ? (
                <span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {DAYS[hoveredCell.dayIndex]} {formatHour(hoveredCell.hour)}
                  </span>{' '}
                  - {hoveredCount} request{hoveredCount !== 1 ? 's' : ''}
                </span>
              ) : (
                <span className="text-gray-500 dark:text-gray-400">Hover a cell to inspect activity</span>
              )}
            </div>
            <div className="hidden sm:block text-[11px] text-gray-500 dark:text-gray-400">
              Peak: {busiestSlot.day} {formatHour(busiestSlot.hour)} ({busiestSlot.count})
            </div>
          </div>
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
                const isHovered = hoveredCell?.dayIndex === di && hoveredCell.hour === h;
                return (
                  <div
                    key={h}
                    className={`flex-1 aspect-square rounded-sm transition-all duration-150 ${
                      isHovered
                        ? 'ring-2 ring-indigo-400/80 dark:ring-indigo-300/80 scale-105 z-10 relative'
                        : 'hover:scale-105 hover:ring-1 hover:ring-indigo-300/70 dark:hover:ring-indigo-300/60'
                    }`}
                    style={{
                      backgroundColor:
                        count === 0
                          ? 'var(--color-chart-grid)'
                          : `rgba(99, 102, 241, ${0.15 + intensity * 0.85})`,
                    }}
                    onMouseEnter={() => setHoveredCell({ dayIndex: di, hour: h })}
                    onMouseLeave={() => setHoveredCell((prev) => (prev?.dayIndex === di && prev.hour === h ? null : prev))}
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
