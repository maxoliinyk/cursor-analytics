import type { ReactNode } from 'react';

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  children?: ReactNode;
}

export function ChartTooltipWrapper({ active, label, children }: ChartTooltipProps) {
  if (!active) return null;
  return (
    <div className="bg-[var(--color-chart-tooltip-bg)] border border-[var(--color-chart-tooltip-border)] rounded-lg shadow-lg px-3 py-2 text-xs">
      {label && (
        <div className="text-[var(--color-chart-text)] font-medium mb-1.5">{label}</div>
      )}
      {children}
    </div>
  );
}

interface TooltipRowProps {
  color?: string;
  label: string;
  value: string;
}

export function TooltipRow({ color, label, value }: TooltipRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-0.5">
      <div className="flex items-center gap-1.5">
        {color && <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />}
        <span className="text-[var(--color-chart-text)]">{label}</span>
      </div>
      <span className="font-medium text-[var(--color-chart-tooltip-text)] tabular-nums">{value}</span>
    </div>
  );
}
