import { motion } from 'framer-motion';
import { FileText, Pause, Play, Download, Filter } from 'lucide-react';
import { Log } from '../../lib/supabase';
import { useLogs } from '../../hooks/useLogs';
import { useState } from 'react';

type Props = {
  serviceId?: string;
};

export default function LogsViewer({ serviceId }: Props) {
  const [levelFilter, setLevelFilter] = useState<'info' | 'warn' | 'error' | undefined>();
  const { logs, loading, isPaused, togglePause, exportToCSV } = useLogs(serviceId, levelFilter);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-400 bg-red-500/10';
      case 'warn':
        return 'text-yellow-400 bg-yellow-500/10';
      case 'info':
        return 'text-blue-400 bg-blue-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-cyan-400" />
          Live Logs
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setLevelFilter(undefined)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                !levelFilter ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setLevelFilter('info')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                levelFilter === 'info' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              Info
            </button>
            <button
              onClick={() => setLevelFilter('warn')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                levelFilter === 'warn' ? 'bg-yellow-500/20 text-yellow-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              Warn
            </button>
            <button
              onClick={() => setLevelFilter('error')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                levelFilter === 'error' ? 'bg-red-500/20 text-red-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              Error
            </button>
          </div>
          <button
            onClick={togglePause}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </button>
          <button
            onClick={exportToCSV}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-black/50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
        {loading ? (
          <div className="text-gray-400 text-center py-8">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No logs available</div>
        ) : (
          <div className="space-y-2">
            {logs.map((log, index) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className="flex gap-3 hover:bg-gray-800/50 px-2 py-1 rounded"
              >
                <span className="text-gray-500 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${getLevelColor(log.level)}`}>
                  {log.level}
                </span>
                <span className="text-gray-300 flex-1">{log.message}</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {isPaused && (
        <div className="mt-4 text-center text-yellow-400 text-sm">
          Log streaming paused
        </div>
      )}
    </div>
  );
}