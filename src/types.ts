export interface UsageEvent {
  date: Date;
  kind: string;
  model: string;
  maxMode: boolean;
  inputWithCacheWrite: number;
  inputWithoutCacheWrite: number;
  cacheRead: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
}

export type AggregationLevel = 'day' | 'week' | 'month';

export type ThemePreference = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export interface FilterState {
  dateRange: [Date, Date] | null;
  selectedModels: string[];
  aggregation: AggregationLevel;
}

export interface AggregatedBucket {
  key: string;
  label: string;
  date: Date;
  events: UsageEvent[];
  totalCost: number;
  totalTokens: number;
  totalInput: number;
  totalOutput: number;
  totalCacheRead: number;
  requestCount: number;
}

export interface ModelStats {
  model: string;
  requestCount: number;
  totalCost: number;
  avgCost: number;
  medianCost: number;
  p90Cost: number;
  p99Cost: number;
  totalTokens: number;
  avgTokens: number;
  cacheHitRate: number;
  errorCount: number;
}
