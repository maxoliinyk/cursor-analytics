import { useCSVParser } from './hooks/useCSVParser';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const { events, fileNames, isLoading, error, parseFiles, clearData } = useCSVParser();

  return (
    <>
      <Dashboard
        events={events}
        fileNames={fileNames}
        eventCount={events.length}
        isLoading={isLoading}
        onFiles={parseFiles}
        onClear={clearData}
      />
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 text-sm px-4 py-2 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </>
  );
}
