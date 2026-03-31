import { useRef, useState, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { getModelColor } from '../utils/colors';

interface ModelFilterProps {
  models: string[];
  selected: string[];
  onChange: (models: string[]) => void;
}

export function ModelFilter({ models, selected, onChange }: ModelFilterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const allSelected = selected.length === 0;

  const toggle = (model: string) => {
    if (selected.includes(model)) {
      onChange(selected.filter((m) => m !== model));
    } else {
      onChange([...selected, model]);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
      >
        <span>
          {allSelected ? 'All models' : `${selected.length} model${selected.length !== 1 ? 's' : ''}`}
        </span>
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 z-50 w-64 max-h-72 overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1">
          <button
            onClick={() => onChange([])}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="w-3.5 h-3.5 flex items-center justify-center">
              {allSelected && <Check size={12} className="text-indigo-500" />}
            </div>
            <span className={`${allSelected ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-600 dark:text-gray-300'}`}>
              All models
            </span>
          </button>
          <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
          {models.map((model) => {
            const isSelected = selected.includes(model);
            return (
              <button
                key={model}
                onClick={() => toggle(model)}
                className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="w-3.5 h-3.5 flex items-center justify-center">
                  {isSelected && <Check size={12} className="text-indigo-500" />}
                </div>
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: getModelColor(model) }}
                />
                <span className={`truncate ${isSelected ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-600 dark:text-gray-300'}`}>
                  {model}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
