import { DollarSign, Zap, Database, TrendingUp, Layers, AlertTriangle } from 'lucide-react';
import { formatCost, formatTokens, formatNumber, formatPercent } from '../utils/formatters';

interface OverviewCardsProps {
  totalCost: number;
  totalRequests: number;
  totalTokens: number;
  avgCostPerRequest: number;
  cacheHitRate: number;
  errorRate: number;
}

interface CardData {
  label: string;
  value: string;
  icon: typeof DollarSign;
  color: string;
  bgColor: string;
}

export function OverviewCards(props: OverviewCardsProps) {
  const cards: CardData[] = [
    {
      label: 'Total Cost',
      value: formatCost(props.totalCost),
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      label: 'Requests',
      value: formatNumber(props.totalRequests),
      icon: Zap,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-500/10',
    },
    {
      label: 'Total Tokens',
      value: formatTokens(props.totalTokens),
      icon: Database,
      color: 'text-violet-600 dark:text-violet-400',
      bgColor: 'bg-violet-50 dark:bg-violet-500/10',
    },
    {
      label: 'Avg Cost / Req',
      value: formatCost(props.avgCostPerRequest),
      icon: TrendingUp,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
    },
    {
      label: 'Cache Hit Rate',
      value: formatPercent(props.cacheHitRate),
      icon: Layers,
      color: 'text-cyan-600 dark:text-cyan-400',
      bgColor: 'bg-cyan-50 dark:bg-cyan-500/10',
    },
    {
      label: 'Error Rate',
      value: formatPercent(props.errorRate),
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className="bg-white dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/50 rounded-xl p-4 animate-fade-in"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className={`p-1.5 rounded-lg ${card.bgColor}`}>
              <card.icon size={14} className={card.color} />
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{card.label}</span>
          </div>
          <div className="text-xl font-semibold text-gray-900 dark:text-gray-100 tabular-nums animate-count-up">
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}
