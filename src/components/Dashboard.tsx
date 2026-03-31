import { useMemo, useState } from 'react';
import { BarChart3, CalendarDays, Database, DollarSign } from 'lucide-react';
import type { AggregationLevel } from '../types';
import { useFilteredData } from '../hooks/useFilteredData';
import { useAggregatedData } from '../hooks/useAggregatedData';
import { useStats } from '../hooks/useStats';
import { useTheme } from '../hooks/useTheme';
import { assignModelColors } from '../utils/colors';
import { FileUpload } from './FileUpload';
import { ThemeToggle } from './ThemeToggle';
import { DateRangeFilter } from './DateRangeFilter';
import { AggregationToggle } from './AggregationToggle';
import { ModelFilter } from './ModelFilter';
import { OverviewCards } from './OverviewCards';
import { CostTimeline } from './CostTimeline';
import { RequestsTimeline } from './RequestsTimeline';
import { TokenTimeline } from './TokenTimeline';
import { ModelBreakdown } from './ModelBreakdown';
import { ModelUsageOverTime } from './ModelUsageOverTime';
import { CacheEfficiency } from './CacheEfficiency';
import { StatsTable } from './StatsTable';
import { CostDistribution } from './CostDistribution';
import { HeatmapChart } from './HeatmapChart';
import { TopExpensiveRequests } from './TopExpensiveRequests';
import { EventsTable } from './EventsTable';
import type { UsageEvent } from '../types';

interface DashboardProps {
  events: UsageEvent[];
  fileNames: string[];
  eventCount: number;
  isLoading: boolean;
  onFiles: (files: File[]) => void;
  onClear: () => void;
}

export function Dashboard({ events, fileNames, eventCount, isLoading, onFiles, onClear }: DashboardProps) {
  const { preference, setPreference } = useTheme();

  const [dateRange, setDateRange] = useState<[Date, Date] | null>(null);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [aggregation, setAggregation] = useState<AggregationLevel>('week');

  const allModels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of events) counts.set(e.model, (counts.get(e.model) || 0) + 1);
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([m]) => m);
    assignModelColors(sorted);
    return sorted;
  }, [events]);

  const dateExtent = useMemo(() => {
    if (events.length === 0) return null;
    let min = events[0].date;
    let max = events[0].date;
    for (const e of events) {
      if (e.date < min) min = e.date;
      if (e.date > max) max = e.date;
    }
    return [min, max] as [Date, Date];
  }, [events]);

  const filtered = useFilteredData(events, dateRange, selectedModels);
  const aggregated = useAggregatedData(filtered, aggregation);
  const stats = useStats(filtered);
  const hasData = events.length > 0;
  const featureCards = [
    {
      title: 'Cost Tracking',
      description: 'Total spend, average request cost, and cost distribution over time.',
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      title: 'Model Breakdown',
      description: 'Per-model usage, cost percentiles, and trends by model.',
      icon: BarChart3,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-500/10',
    },
    {
      title: 'Token Analytics',
      description: 'Input, output, and cache token patterns in one timeline.',
      icon: Database,
      color: 'text-violet-600 dark:text-violet-400',
      bgColor: 'bg-violet-50 dark:bg-violet-500/10',
    },
    {
      title: 'Activity Patterns',
      description: 'Heatmaps and request timelines to spot busy periods quickly.',
      icon: CalendarDays,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">
              Cursor Analytics
            </h1>
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
              {hasData && dateExtent && (
                <>
                  <div className="hidden md:flex items-center">
                    <DateRangeFilter
                      minDate={dateExtent[0]}
                      maxDate={dateExtent[1]}
                      value={dateRange}
                      onChange={setDateRange}
                    />
                  </div>
                  <div className="hidden md:block w-px h-5 bg-gray-200 dark:bg-gray-700" />
                  <AggregationToggle value={aggregation} onChange={setAggregation} />
                  <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 shrink-0" />
                  <ModelFilter
                    models={allModels}
                    selected={selectedModels}
                    onChange={setSelectedModels}
                  />
                  <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 shrink-0" />
                </>
              )}
              <ThemeToggle preference={preference} onChange={setPreference} />
            </div>
          </div>
          {hasData && dateExtent && (
            <div className="flex md:hidden items-center pb-2 -mt-1">
              <DateRangeFilter
                minDate={dateExtent[0]}
                maxDate={dateExtent[1]}
                value={dateRange}
                onChange={setDateRange}
              />
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {!hasData && (
          <div className="max-w-4xl mx-auto py-8 md:py-12 space-y-8">
            <section className="text-center animate-fade-in">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                Understand your Cursor AI usage
              </h2>
              <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Upload your usage CSV to explore costs, tokens, models, and activity trends. Everything runs locally
                in your browser.
              </p>
            </section>

            <section className="animate-fade-in" style={{ animationDelay: '80ms' }}>
              <FileUpload
                onFiles={onFiles}
                onClear={onClear}
                fileNames={fileNames}
                eventCount={eventCount}
                isLoading={isLoading}
                hasData={hasData}
              />
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in" style={{ animationDelay: '140ms' }}>
              {featureCards.map((feature) => (
                <div
                  key={feature.title}
                  className="bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-lg ${feature.bgColor}`}>
                      <feature.icon size={14} className={feature.color} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">{feature.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
                </div>
              ))}
            </section>

            <p className="text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 animate-fade-in" style={{ animationDelay: '180ms' }}>
              Export your usage CSV from{' '}
              <a
                className="text-indigo-600 dark:text-indigo-400 hover:underline"
                href="https://www.cursor.com/settings"
                target="_blank"
                rel="noreferrer"
              >
                cursor.com/settings
              </a>{' '}
              in the Usage section.
            </p>
          </div>
        )}

        {hasData && (
          <div className="space-y-6">
            <div className="mb-6">
              <FileUpload
                onFiles={onFiles}
                onClear={onClear}
                fileNames={fileNames}
                eventCount={eventCount}
                isLoading={isLoading}
                hasData={hasData}
              />
            </div>

            {/* Section 1: KPI Cards */}
            <OverviewCards
              totalCost={stats.totalCost}
              totalRequests={stats.totalRequests}
              totalTokens={stats.totalTokens}
              avgCostPerRequest={stats.avgCostPerRequest}
              cacheHitRate={stats.cacheHitRate}
              errorRate={stats.errorRate}
            />

            {/* Section 2: Timeline Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CostTimeline data={aggregated} />
              <RequestsTimeline data={aggregated} />
            </div>
            <TokenTimeline data={aggregated} />

            {/* Section 3: Model Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ModelBreakdown modelStats={stats.modelStats} />
              <ModelUsageOverTime data={aggregated} models={allModels} />
            </div>
            <CacheEfficiency modelStats={stats.modelStats} />

            {/* Section 4: Deep Stats */}
            <StatsTable modelStats={stats.modelStats} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CostDistribution events={filtered} />
              <HeatmapChart events={filtered} />
            </div>
            <TopExpensiveRequests events={filtered} />

            {/* Section 5: Raw Data */}
            <EventsTable events={filtered} />
          </div>
        )}
      </main>
    </div>
  );
}
