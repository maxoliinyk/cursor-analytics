import { useCallback, useEffect, useState } from 'react';
import Papa from 'papaparse';
import type { UsageEvent } from '../types';
const STORAGE_KEY = 'cursor-analytics-data-v1';

function parseRow(row: Record<string, string>): UsageEvent | null {
  const dateStr = row['Date'];
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return null;

  const costStr = row['Cost'];
  const cost = costStr === '-' || costStr === '' ? 0 : parseFloat(costStr) || 0;

  return {
    date,
    kind: row['Kind'] || '',
    model: row['Model'] || '',
    maxMode: row['Max Mode'] === 'Yes',
    inputWithCacheWrite: parseFloat(row['Input (w/ Cache Write)']) || 0,
    inputWithoutCacheWrite: parseFloat(row['Input (w/o Cache Write)']) || 0,
    cacheRead: parseFloat(row['Cache Read']) || 0,
    outputTokens: parseFloat(row['Output Tokens']) || 0,
    totalTokens: parseFloat(row['Total Tokens']) || 0,
    cost,
  };
}

function deduplicateEvents(events: UsageEvent[]): UsageEvent[] {
  const seen = new Set<string>();
  return events.filter((e) => {
    const key = `${e.date.toISOString()}|${e.model}|${e.kind}|${e.totalTokens}|${e.cost}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export interface CSVParserState {
  events: UsageEvent[];
  fileNames: string[];
  isLoading: boolean;
  error: string | null;
}

interface StoredUsageEvent extends Omit<UsageEvent, 'date'> {
  date: string;
}

interface StoredCSVParserState {
  events: StoredUsageEvent[];
  fileNames: string[];
}

function getInitialState(): CSVParserState {
  if (typeof window === 'undefined') {
    return { events: [], fileNames: [], isLoading: false, error: null };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { events: [], fileNames: [], isLoading: false, error: null };

    const parsed = JSON.parse(raw) as StoredCSVParserState;
    const events = (parsed.events || [])
      .map((event) => {
        const date = new Date(event.date);
        if (isNaN(date.getTime())) return null;
        return { ...event, date };
      })
      .filter((event): event is UsageEvent => event !== null);

    return {
      events,
      fileNames: parsed.fileNames || [],
      isLoading: false,
      error: null,
    };
  } catch (error) {
    void error;
    return { events: [], fileNames: [], isLoading: false, error: null };
  }
}

export function useCSVParser() {
  const [state, setState] = useState<CSVParserState>(getInitialState);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storable: StoredCSVParserState = {
        events: state.events.map((event) => ({
          ...event,
          date: event.date.toISOString(),
        })),
        fileNames: state.fileNames,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storable));
    } catch (error) {
      void error;
    }
  }, [state.events, state.fileNames]);

  const parseFiles = useCallback((files: File[]) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const promises = files.map(
      (file) =>
        new Promise<{ name: string; events: UsageEvent[] }>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete(results) {
              const events: UsageEvent[] = [];
              for (const row of results.data as Record<string, string>[]) {
                const event = parseRow(row);
                if (event) events.push(event);
              }
              resolve({ name: file.name, events });
            },
            error(err: Error) {
              reject(err);
            },
          });
        })
    );

    Promise.all(promises)
      .then((results) => {
        setState((prev) => {
          const allEvents = [...prev.events];
          const allNames = [...prev.fileNames];
          for (const r of results) {
            allEvents.push(...r.events);
            if (!allNames.includes(r.name)) allNames.push(r.name);
          }
          const deduped = deduplicateEvents(allEvents);
          deduped.sort((a, b) => a.date.getTime() - b.date.getTime());
          return { events: deduped, fileNames: allNames, isLoading: false, error: null };
        });
      })
      .catch((err) => {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : 'Failed to parse CSV',
        }));
      });
  }, []);

  const clearData = useCallback(() => {
    setState({ events: [], fileNames: [], isLoading: false, error: null });
  }, []);

  return { ...state, parseFiles, clearData };
}
