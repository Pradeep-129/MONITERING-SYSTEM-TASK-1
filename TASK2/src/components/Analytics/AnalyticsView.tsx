import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Calendar } from 'lucide-react';
import { useMetrics } from '../../hooks/useMetrics';
import { useServices } from '../../hooks/useServices';
import MetricsChart from '../Dashboard/MetricsChart';

export default function AnalyticsView() {
  const [timeRange, setTimeRange] = useState<'hour' | 'day' | 'week'>('day');
  const { metrics } = useMetrics(undefined, timeRange);
  const { services } = useServices();

  const calculateAverage = (metricType: 'cpu_usage' | 'memory_usage' | 'response_time') => {
    if (metrics.length === 0) return 0;
    const sum = metrics.reduce((acc, m) => acc + m[metricType], 0);
    return (sum / metrics.length).toFixed(2);
  };

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Service ID', 'CPU Usage', 'Memory Usage', 'Response Time'];
    const rows = metrics.map(m => [
      new Date(m.timestamp).toISOString(),
      m.service_id,
      m.cpu_usage,
      m.memory_usage,
      m.response_time,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${timeRange}-${new Date().toISOString()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    const content = `
      ANALYTICS REPORT
      Generated: ${new Date().toLocaleString()}
      Time Range: ${timeRange}

      Summary:
      - Total Services: ${services.length}
      - Average CPU Usage: ${calculateAverage('cpu_usage')}%
      - Average Memory Usage: ${calculateAverage('memory_usage')}%
      - Average Response Time: ${calculateAverage('response_time')}ms

      Services:
      ${services.map(s => `- ${s.name}: ${s.status} (Uptime: ${s.uptime.toFixed(2)}%)`).join('\n')}
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${new Date().toISOString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
          <p className="text-gray-400">Performance insights and trends</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-lg p-1">
            <button
              onClick={() => setTimeRange('hour')}
              className={`px-4 py-2 rounded transition-colors ${
                timeRange === 'hour'
                  ? 'bg-cyan-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Hour
            </button>
            <button
              onClick={() => setTimeRange('day')}
              className={`px-4 py-2 rounded transition-colors ${
                timeRange === 'day'
                  ? 'bg-cyan-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setTimeRange('week')}
              className={`px-4 py-2 rounded transition-colors ${
                timeRange === 'week'
                  ? 'bg-cyan-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Week
            </button>
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 border border-gray-800 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6"
        >
          <h3 className="text-gray-400 text-sm mb-2">Average CPU Usage</h3>
          <p className="text-3xl font-bold text-white">{calculateAverage('cpu_usage')}%</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6"
        >
          <h3 className="text-gray-400 text-sm mb-2">Average Memory Usage</h3>
          <p className="text-3xl font-bold text-white">{calculateAverage('memory_usage')}%</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6"
        >
          <h3 className="text-gray-400 text-sm mb-2">Average Response Time</h3>
          <p className="text-3xl font-bold text-white">{calculateAverage('response_time')}ms</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <MetricsChart
          metrics={metrics}
          metricType="cpu_usage"
          title="CPU Usage Over Time"
          color="#06b6d4"
        />
        <MetricsChart
          metrics={metrics}
          metricType="memory_usage"
          title="Memory Usage Over Time"
          color="#8b5cf6"
        />
        <MetricsChart
          metrics={metrics}
          metricType="response_time"
          title="Response Time Over Time"
          color="#10b981"
        />
      </div>
    </div>
  );
}