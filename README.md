# cursor-analytics

Analytics dashboard for Cursor AI usage data. Drop your CSV export, get charts and stats.

No backend. Everything runs in the browser.

## What it does

- Parses Cursor usage CSV exports client-side
- Shows cost, tokens, and request counts over time
- Breaks down usage by model with per-model stats (avg, median, p90, p99)
- Activity heatmap, cache efficiency, cost distribution
- Sortable/filterable table of all raw events
- Group by day/week/month, filter by date range and model
- Auto/light/dark theme that follows your OS preference

## Run it

```
npm install
npm run dev
```

## Build

```
npm run build
npm run preview
```

## Usage

1. Go to [cursor.com/settings](https://www.cursor.com/settings)
2. Scroll to "Usage" section, export your usage CSV
3. Drop the file into the app
4. That's it

Supports multiple files — they get merged and deduped automatically.

## Stack

React, Vite, TypeScript, Tailwind CSS, Recharts, PapaParse
