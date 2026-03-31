import { useCallback, useRef, useState } from 'react';
import { Upload, X, FileText, Plus } from 'lucide-react';

interface FileUploadProps {
  onFiles: (files: File[]) => void;
  onClear: () => void;
  fileNames: string[];
  eventCount: number;
  isLoading: boolean;
  hasData: boolean;
}

export function FileUpload({ onFiles, onClear, fileNames, eventCount, isLoading, hasData }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const csvFiles = Array.from(fileList).filter(
        (f) => f.name.endsWith('.csv') || f.type === 'text/csv'
      );
      if (csvFiles.length > 0) onFiles(csvFiles);
    },
    [onFiles]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  if (hasData) {
    return (
      <div className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg">
        <FileText size={16} className="text-gray-400 shrink-0" />
        <span className="text-sm text-gray-600 dark:text-gray-300 truncate">
          {fileNames.join(', ')}
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
          {eventCount.toLocaleString()} events
        </span>
        <div className="flex items-center gap-1 ml-auto shrink-0">
          <button
            onClick={() => inputRef.current?.click()}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Add more files"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={onClear}
            className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            title="Clear data"
          >
            <X size={14} />
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    );
  }

  return (
    <div
      className={`
        flex flex-col items-center justify-center gap-4 p-12 border-2 border-dashed rounded-2xl
        transition-all duration-200 cursor-pointer select-none
        ${
          isDragging
            ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 scale-[1.01]'
            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-gray-50/50 dark:bg-gray-800/30'
        }
      `}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <div
        className={`p-4 rounded-full transition-colors ${
          isDragging
            ? 'bg-indigo-100 dark:bg-indigo-500/20'
            : 'bg-gray-100 dark:bg-gray-800'
        }`}
      >
        <Upload
          size={28}
          className={`transition-colors ${
            isDragging ? 'text-indigo-500' : 'text-gray-400'
          }`}
        />
      </div>
      <div className="text-center">
        <p className="text-base font-medium text-gray-700 dark:text-gray-200">
          {isLoading ? 'Parsing...' : 'Drop your Cursor usage CSV here'}
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          or click to browse &middot; supports multiple files
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
