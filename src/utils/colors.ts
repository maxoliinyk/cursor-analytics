const PALETTE = [
  '#6366f1', // indigo
  '#f59e0b', // amber
  '#10b981', // emerald
  '#ef4444', // red
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#e11d48', // rose
  '#a855f7', // purple
  '#0ea5e9', // sky
  '#d946ef', // fuchsia
  '#22c55e', // green
  '#eab308', // yellow
  '#64748b', // slate
];

const modelColorMap = new Map<string, string>();

export function getModelColor(model: string): string {
  if (modelColorMap.has(model)) return modelColorMap.get(model)!;
  const idx = modelColorMap.size % PALETTE.length;
  const color = PALETTE[idx];
  modelColorMap.set(model, color);
  return color;
}

export function resetModelColors(): void {
  modelColorMap.clear();
}

export function assignModelColors(models: string[]): void {
  modelColorMap.clear();
  models.forEach((m, i) => modelColorMap.set(m, PALETTE[i % PALETTE.length]));
}
